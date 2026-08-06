import { randomUUID } from "node:crypto";
import { roundUsd } from "@inferock/measure/pricing";
import type { BenchConfig } from "../config.js";
import type { ProviderFetch } from "../proxy.js";
import type { EventStore } from "../storage.js";
import type { ProviderName } from "../provider.js";
import {
  AgentProvisioningFailureError,
  planAgentProvisioning,
  provisionAgent,
  type AgentProvisioningPlan,
  type ProvisionAgentResult,
} from "../agent-mode/provisioner.js";
import {
  estimateCoverageSuite,
  type CoverageEstimate,
  type CoverageSelectedModel,
} from "./estimate.js";
import type { LoadedCoverageTokenBaseline } from "./baseline.js";
import type { LoadedCoverageSuiteManifest } from "./manifest.js";
import {
  runAgentCoverageSuite,
  type AgentProcessRunner,
} from "./agent-runner.js";
import {
  runBuiltInCoverageSuite,
  type BuiltInCoverageSuiteRunResult,
  type CoverageSuiteProgressEvent,
  type SpeedTestReceiptBundle,
} from "./runner.js";
import { createCombinedSpeedTestReceiptBundle } from "./provider-scope.js";

export interface ProviderParallelRunInput {
  readonly runId?: string;
  readonly suite: LoadedCoverageSuiteManifest;
  readonly baseline: LoadedCoverageTokenBaseline;
  readonly estimate: CoverageEstimate;
  readonly config: BenchConfig;
  readonly env?: NodeJS.ProcessEnv;
  readonly store: EventStore;
  readonly providerFetch?: ProviderFetch;
  readonly benchHome: string;
  readonly agentCommand?: string;
  readonly agentInstallConsentHash?: string;
  readonly agentProvisioner?: (plan: AgentProvisioningPlan) => Promise<ProvisionAgentResult>;
  readonly agentProcessRunner?: AgentProcessRunner;
  readonly log?: (line: string) => void;
  readonly startedAt?: string;
  readonly consentedAt?: string;
  readonly abortSignal?: AbortSignal;
  readonly onProgress?: (event: CoverageSuiteProgressEvent & { readonly provider?: ProviderName }) => void | Promise<void>;
  readonly providerRunner?: (input: {
    readonly provider: ProviderName;
    readonly providerRunId: string;
    readonly providerEstimate: CoverageEstimate;
    readonly abortSignal: AbortSignal;
  }) => Promise<BuiltInCoverageSuiteRunResult>;
}

export interface ProviderParallelRunFailure {
  readonly provider: ProviderName;
  readonly reason: string;
}

export interface ProviderParallelRunResult {
  readonly runId: string;
  readonly providerResults: readonly BuiltInCoverageSuiteRunResult[];
  readonly providerFailures: readonly ProviderParallelRunFailure[];
  readonly receipt: SpeedTestReceiptBundle;
}

export async function runProviderParallelCoverageSuite(
  input: ProviderParallelRunInput,
): Promise<ProviderParallelRunResult> {
  const runId = input.runId ?? `speedtest_${randomUUID()}`;
  const startedAt = input.startedAt ?? new Date().toISOString();
  const consentedAt = input.consentedAt ?? startedAt;
  const providers = uniqueProviders(input.estimate.selectedModels.map((model) => model.provider));
  const enclosingParallelProviderCount = providers.length;
  const siblingAbortController = new AbortController();
  const abortSignal = input.abortSignal
    ? AbortSignal.any([input.abortSignal, siblingAbortController.signal])
    : siblingAbortController.signal;
  const agentExecutable = input.estimate.generator === "agent"
    ? await resolveAgentExecutable(input)
    : undefined;
  const jobs = providers.map(async (provider) => {
    const providerRunId = providers.length === 1 ? runId : `${runId}/${provider}`;
    const providerEstimate = estimateForProvider(input, provider);
    if (input.providerRunner) {
      const result = await input.providerRunner({
        provider,
        providerRunId,
        providerEstimate,
        abortSignal,
      });
      return withProviderScope(result, provider, enclosingParallelProviderCount);
    }
    if (agentExecutable) {
      const result = await runAgentCoverageSuite({
        runId: providerRunId,
        provider,
        suite: input.suite,
        baseline: input.baseline,
        estimate: providerEstimate,
        config: input.config,
        env: input.env,
        store: input.store,
        providerFetch: input.providerFetch,
        benchHome: input.benchHome,
        executablePath: agentExecutable.executablePath,
        agentSource: agentExecutable.source,
        agentVersion: agentExecutable.version,
        ...(input.agentInstallConsentHash ? { acceptedAgentInstallHash: input.agentInstallConsentHash } : {}),
        agentProcessRunner: input.agentProcessRunner,
        log: input.log,
        startedAt,
        consentedAt,
        abortSignal,
        onProgress: input.onProgress
          ? async (event) => input.onProgress?.({ ...event, provider })
          : undefined,
      });
      return withProviderScope(result, provider, enclosingParallelProviderCount);
    }
    const result = await runBuiltInCoverageSuite({
      runId: providerRunId,
      suite: input.suite,
      baseline: input.baseline,
      estimate: providerEstimate,
      config: input.config,
      env: input.env,
      store: input.store,
      providerFetch: input.providerFetch,
      log: input.log,
      startedAt,
      consentedAt,
      abortSignal,
      onProgress: input.onProgress
        ? async (event) => input.onProgress?.({ ...event, provider })
        : undefined,
    });
    return withProviderScope(result, provider, enclosingParallelProviderCount);
  });
  const settled = await Promise.allSettled(jobs.map(async (job) => {
    try {
      return await job;
    } catch (error) {
      siblingAbortController.abort(error);
      throw error;
    }
  }));
  const providerResults = settled.flatMap((result) => result.status === "fulfilled" ? [result.value] : []);
  const providerFailures = settled.flatMap((result, index): ProviderParallelRunFailure[] => result.status === "rejected"
    ? [{ provider: providers[index]!, reason: errorMessage(result.reason) }]
    : []);
  if (providerResults.length === 0) {
    const rejectedReasons = settled.flatMap((result) => result.status === "rejected" ? [result.reason] : []);
    if (rejectedReasons.length === 1) throw rejectedReasons[0];
    throw new AggregateError(
      rejectedReasons,
      providerFailureReason(providerFailures),
    );
  }
  let receipt = providers.length === 1
    ? providerResults[0]!.receipt
    : createCombinedSpeedTestReceiptBundle({
        runId,
        startedAt,
        endedAt: new Date().toISOString(),
        providerReceipts: providerResults.map((result) => result.receipt),
        parallelProviderCount: providers.length,
        acceptedEstimate: input.estimate,
      });
  if (providerFailures.length > 0) {
    receipt = {
      ...receipt,
      run: {
        ...receipt.run,
        status: "failed",
        statusReason: providerFailureReason(providerFailures),
      },
      providerScope: {
        ...receipt.providerScope,
        selectedProviders: providers,
        parallelProviderCount: providers.length,
        localContentionPossible: providers.length > 1,
      },
    };
  }
  return {
    runId,
    providerResults,
    providerFailures,
    receipt,
  };
}

function providerFailureReason(failures: readonly ProviderParallelRunFailure[]): string {
  return `provider run failed: ${failures.map((failure) => `${failure.provider} (${failure.reason})`).join(", ")}`;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function withProviderScope(
  result: BuiltInCoverageSuiteRunResult,
  provider: ProviderName,
  enclosingParallelProviderCount: number,
): BuiltInCoverageSuiteRunResult {
  return {
    ...result,
    receipt: {
      ...result.receipt,
      run: {
        ...result.receipt.run,
        providerId: provider,
      },
      providerScope: {
        provider,
        selectedProviders: [provider],
        parallelProviderCount: enclosingParallelProviderCount,
        localContentionPossible: enclosingParallelProviderCount > 1,
      },
    },
  };
}

function estimateForProvider(input: ProviderParallelRunInput, provider: ProviderName): CoverageEstimate {
  const selectedModels = input.estimate.selectedModels.filter((model) => model.provider === provider);
  const estimatedUsd = input.estimate.estimatedUsdByModel
    .filter((model) => model.provider === provider)
    .reduce((total, model) => total + model.estimatedUsd, 0);
  const ratio = input.estimate.estimatedUsd > 0 ? estimatedUsd / input.estimate.estimatedUsd : 1;
  const spendCapUsd = Math.max(0.000001, roundUsd(input.estimate.spendCapUsd * ratio));
  return estimateCoverageSuite({
    selectedModels,
    suite: input.suite,
    baseline: input.baseline,
    generator: input.estimate.generator,
    spendCapUsd,
    eventTime: new Date().toISOString(),
  });
}

async function resolveAgentExecutable(input: ProviderParallelRunInput): Promise<{
  readonly executablePath: string;
  readonly source: "auto-provisioned" | "user-supplied";
  readonly version?: string;
}> {
  if (input.agentCommand) {
    return {
      executablePath: input.agentCommand,
      source: "user-supplied",
    };
  }
  const plan = planAgentProvisioning({ benchHome: input.benchHome });
  if (!input.agentInstallConsentHash) {
    throw new Error(`Agent install consent hash is required. Expected ${plan.consentHash}.`);
  }
  if (input.agentInstallConsentHash !== plan.consentHash) {
    throw new Error(`Accepted agent install hash does not match the current install plan. Expected ${plan.consentHash}.`);
  }
  let installed: ProvisionAgentResult;
  try {
    installed = await (input.agentProvisioner ?? ((nextPlan) => provisionAgent({ plan: nextPlan })))(plan);
  } catch (error) {
    if (error instanceof AgentProvisioningFailureError) throw error;
    const packageSpec = plan.packages[0]!;
    throw new AgentProvisioningFailureError({
      agentName: plan.agent.name,
      agentVersion: plan.agent.version,
      packageName: packageSpec.name,
      packageVersion: packageSpec.version,
      tarballUrl: packageSpec.tarballUrl,
      platform: `${plan.platform}-${plan.arch}${plan.libc ? `-${plan.libc}` : ""}`,
      reason: error instanceof Error ? error.message : String(error),
    });
  }
  return {
    executablePath: installed.executablePath,
    source: "auto-provisioned",
    version: plan.agent.version,
  };
}

function uniqueProviders(providers: readonly CoverageSelectedModel["provider"][]): ProviderName[] {
  return [...new Set(providers)] as ProviderName[];
}
