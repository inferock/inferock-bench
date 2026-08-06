import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { Hono } from "hono";
import type { Context } from "hono";
import { getCookie, setCookie } from "hono/cookie";
import {
  isCanonicalOperationId,
} from "@inferock/measure/canonical-event";
import { openAiResponsesAdapter } from "@inferock/measure/provider-adapters/openai-responses";
import { anthropicAdapter, ANTHROPIC_VERSION } from "./adapters/anthropic.js";
import { geminiAdapter } from "./adapters/gemini.js";
import {
  geminiSchemaSanitizationEvidence,
  sanitizeGeminiGenerateContentPayload,
} from "./adapters/gemini-schema.js";
import { openAiAdapter } from "./adapters/openai.js";
import { captureMonotonicTimestamp } from "./adapters/canonical-v2.js";
import {
  openRouterAdapter,
  openRouterEndpointEvidenceForRequest,
} from "./adapters/openrouter.js";
import type {
  AdapterCanonicalInput,
  AdapterCanonicalResult,
  AdapterStreamInput,
  ClientConsumptionTiming,
  ErrorOrigin,
  ProviderAdapter,
  ProviderFetchRequest,
} from "./adapters/types.js";
import {
  acceptedBenchKeysFromConfig,
  applyProviderKeyUpdate,
  ensureReliabilityIndexAsked,
  type BenchConfig,
  type BenchPaths,
  type ProviderKeyUpdate,
  providerApiKey,
  providerBaseUrl,
} from "./config.js";
import {
  receiptPayload,
  recentCallsFromRecords,
  renderDashboardHtml,
  renderUnauthorizedDashboardShell,
  revealBenchKeyPayload,
  summaryPayload,
} from "./dashboard.js";
import {
  createCoverageTestController,
  type CoverageTestRuntimeOverrides,
} from "./coverage-test-dashboard.js";
import type { ProviderParallelRunInput } from "./coverage-suite/provider-parallel-runner.js";
import type { AgentProcessRunner } from "./coverage-suite/agent-runner.js";
import type { ProviderName } from "./provider.js";
import { isProviderName } from "./provider.js";
import { isOpenRouterPinningError } from "./openrouter-pins.js";
import {
  isRecord,
  joinUrl,
  numberValue,
  parseJsonRecord,
  stringValue,
  type JsonRecord,
} from "./record.js";
import {
  createStoredBenchEvent,
  latestStoredBenchRunId,
  type EventStore,
  type StoredBenchEvent,
  type StoredBenchEventScope,
} from "./storage.js";
import {
  renderLiveCounter,
  repriceLatencyRow,
  summarizeBenchEvents,
  type ReportRow,
} from "./summary.js";
import type {
  BenchRequestAnnotation,
  BenchRequestAnnotationSource,
} from "./coverage-suite/runner-annotations.js";

export type ProviderFetch = (url: string, init: RequestInit) => Promise<Response>;

export interface BenchKeyCallBudget {
  readonly maxCalls: number;
  readonly concurrencyLimit: number;
  startedCalls: number;
  completedCalls: number;
  reservedCalls: number;
  rejectedAttempts: number;
  inFlight: number;
  inFlightAtBound: number;
}

export interface AdditionalBenchKeyGrant {
  readonly key: string;
  readonly annotation: BenchRequestAnnotation;
  readonly provider?: ProviderName;
  readonly models?: readonly string[];
  readonly expiresAt?: string;
  revokedAt?: string;
  callBudget?: BenchKeyCallBudget;
}

export interface BenchProxyOptions {
  readonly config: BenchConfig;
  readonly paths?: BenchPaths;
  readonly store: EventStore;
  readonly env?: NodeJS.ProcessEnv;
  readonly providerFetch?: ProviderFetch;
  readonly log?: (line: string) => void;
  readonly reliabilityIndexPrompt?: ReliabilityPromptOptions;
  readonly onFirstSuccessfulCallMeasured?: () => void | Promise<void>;
  readonly requestAnnotations?: BenchRequestAnnotationSource;
  readonly additionalBenchKeys?: readonly AdditionalBenchKeyGrant[];
  readonly coverageTest?: CoverageTestRuntimeOverrides;
  readonly agentProvisioner?: ProviderParallelRunInput["agentProvisioner"];
  readonly agentProcessRunner?: AgentProcessRunner;
  readonly allowExternalManagementHost?: boolean;
  readonly managementAccessToken?: string;
}

interface ProxyState {
  firstSuccessfulCallMeasured: boolean;
}

interface ReliabilityPromptOptions {
  readonly paths: BenchPaths;
  readonly stdinIsTty?: boolean;
  readonly stdoutIsTty?: boolean;
}

interface ProviderRoute {
  readonly provider: ProviderName;
  readonly adapter: ProviderAdapter;
  readonly canonicalRoute:
    | "openai_chat_completions"
    | "openrouter_chat_completions"
    | "anthropic_messages"
    | "openai.responses"
    | "gemini_generate_content";
}

interface ClientAbortAttribution {
  readonly origin: "client" | "local_harness";
  readonly reason: string;
}

export function createBenchKeyCallBudget(input: {
  readonly maxCalls: number;
  readonly concurrencyLimit: number;
}): BenchKeyCallBudget {
  if (!Number.isInteger(input.maxCalls) || input.maxCalls < 0) {
    throw new Error("Agent call budget maxCalls must be a non-negative integer.");
  }
  if (!Number.isInteger(input.concurrencyLimit) || input.concurrencyLimit < 1) {
    throw new Error("Agent call budget concurrencyLimit must be a positive integer.");
  }
  return {
    maxCalls: input.maxCalls,
    concurrencyLimit: input.concurrencyLimit,
    startedCalls: 0,
    completedCalls: 0,
    reservedCalls: 0,
    rejectedAttempts: 0,
    inFlight: 0,
    inFlightAtBound: 0,
  };
}

export function createBenchApp(options: BenchProxyOptions): Hono {
  const app = new Hono();
  const state: ProxyState = { firstSuccessfulCallMeasured: false };
  let activeConfig = options.config;
  const managementAccessToken = options.managementAccessToken ?? randomBytes(32).toString("base64url");
  const coverageTest = createCoverageTestController({
    config: () => activeConfig,
    env: options.env,
    store: options.store,
    providerFetch: options.providerFetch,
    log: options.log,
    coverageTest: options.coverageTest,
    paths: options.paths,
    agentProvisioner: options.agentProvisioner,
    agentProcessRunner: options.agentProcessRunner,
  });
  const afterFirstSuccessfulCallMeasured = async (): Promise<void> => {
    await options.onFirstSuccessfulCallMeasured?.();
    if (!options.reliabilityIndexPrompt) return;
    activeConfig = await ensureReliabilityIndexAsked({
      paths: options.reliabilityIndexPrompt.paths,
      config: activeConfig,
      env: options.env,
      stdinIsTty: options.reliabilityIndexPrompt.stdinIsTty,
      stdoutIsTty: options.reliabilityIndexPrompt.stdoutIsTty,
      log: options.log,
    });
  };
  const managementInput = () => ({
    config: activeConfig,
    env: options.env,
    managementAccessToken,
    allowExternalHost: options.allowExternalManagementHost ?? false,
  });
  const readInput = () => ({
    allowExternalHost: options.allowExternalManagementHost ?? false,
  });

  app.get("/", (c) => {
    const queryToken = c.req.query("token");
    const cookieToken = getCookie(c, MANAGEMENT_SESSION_COOKIE);
    const providedToken = queryToken ?? cookieToken;
    const authorized = typeof providedToken === "string" && secretEqual(providedToken, managementAccessToken);
    if (!authorized) {
      return new Response(renderUnauthorizedDashboardShell(), {
        status: 401,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
    if (queryToken !== undefined && queryToken !== cookieToken) {
      setCookie(c, MANAGEMENT_SESSION_COOKIE, managementAccessToken, {
        httpOnly: true,
        sameSite: "Strict",
        path: "/",
      });
    }
    return new Response(renderDashboardHtml({ managementAccessToken }), {
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  });
  app.get("/health", (c) => c.json({ ok: true, service: "inferock-bench" }));
  app.get("/api/summary", async (c) => {
    const read = validLocalReadRequest(c, readInput());
    if (!read.ok) return localJsonError(read.status, read.code, read.message);
    const records = await options.store.readAll();
    const scope = storedEventScopeFromRequest(c, records);
    return c.json(summaryPayload({
      records,
      config: activeConfig,
      env: options.env,
      paths: options.paths,
      scope,
    }));
  });
  app.get("/api/rows", async (c) => {
    const read = validLocalReadRequest(c, readInput());
    if (!read.ok) return localJsonError(read.status, read.code, read.message);
    const records = await options.store.readAll();
    const summary = summarizeBenchEvents(records, storedEventScopeFromRequest(c, records), { config: activeConfig });
    return c.json({ rows: summary.rows });
  });
  app.post("/api/reprice-latency-row", async (c) => {
    const management = validManagementRequest(c, {
      config: activeConfig,
      env: options.env,
      managementAccessToken,
      allowExternalHost: options.allowExternalManagementHost ?? false,
    });
    if (!management.ok) return localJsonError(management.status, management.code, management.message);
    const body = parseJsonRecord(await c.req.text());
    if (!body || !isRecord(body.row)) {
      return localJsonError(400, "invalid_json", "Request body must include a row object.");
    }
    const thresholdRecord = isRecord(body.threshold) ? body.threshold : undefined;
    const rateUsdPerHour = numberValue(body.rateUsdPerHour);
    const threshold = thresholdRecord
      ? {
          acceptableStartMs: numberValue(thresholdRecord.acceptableStartMs),
          acceptableMsPerOutputToken: numberValue(thresholdRecord.acceptableMsPerOutputToken),
        }
      : undefined;
    if (
      thresholdRecord &&
      (threshold?.acceptableStartMs === undefined ||
        threshold.acceptableMsPerOutputToken === undefined)
    ) {
      return localJsonError(400, "invalid_threshold", "Latency threshold edit requires numeric threshold fields.");
    }
    return c.json({
      row: repriceLatencyRow(body.row as unknown as ReportRow, {
        ...(threshold ? { threshold: threshold as { acceptableStartMs: number; acceptableMsPerOutputToken: number } } : {}),
        ...(rateUsdPerHour !== undefined ? { rateUsdPerHour } : {}),
      }),
    });
  });
  app.get("/api/calls", async (c) => {
    const read = validLocalReadRequest(c, readInput());
    if (!read.ok) return localJsonError(read.status, read.code, read.message);
    const limit = callLimit(c.req.query("limit"));
    const records = await options.store.readAll();
    return c.json({
      limit,
      calls: recentCallsFromRecords(records, limit, storedEventScopeFromRequest(c, records)),
    });
  });
  app.get("/api/key", (c) => {
    const management = validManagementRequest(c, managementInput());
    if (!management.ok) return localJsonError(management.status, management.code, management.message);
    return new Response(`${JSON.stringify(revealBenchKeyPayload({
      config: activeConfig,
      env: options.env,
    }))}\n`, {
      headers: {
        "cache-control": "no-store",
        "content-type": "application/json; charset=utf-8",
      },
    });
  });
  app.get("/api/receipt", async (c) => {
    const read = validLocalReadRequest(c, readInput());
    if (!read.ok) return localJsonError(read.status, read.code, read.message);
    const records = await options.store.readAll();
    return c.json(receiptPayload({
      records,
      config: activeConfig,
      scope: storedEventScopeFromRequest(c, records),
    }));
  });
  app.get("/api/coverage-test/options", (c) => {
    const read = validLocalReadRequest(c, readInput());
    if (!read.ok) return localJsonError(read.status, read.code, read.message);
    return coverageTest.optionsResponse();
  });
  app.post("/api/coverage-test/estimate", (c) => {
    const management = validManagementRequest(c, managementInput());
    if (!management.ok) return localJsonError(management.status, management.code, management.message);
    return coverageTest.estimateResponse(c.req.raw);
  });
  app.post("/api/coverage-test/start", (c) => {
    const management = validManagementRequest(c, managementInput());
    if (!management.ok) return localJsonError(management.status, management.code, management.message);
    return coverageTest.startResponse(c.req.raw);
  });
  app.get("/api/coverage-test/runs", (c) => {
    const read = validLocalReadRequest(c, readInput());
    if (!read.ok) return localJsonError(read.status, read.code, read.message);
    return coverageTest.runsResponse();
  });
  app.get("/api/coverage-test/runs/:runId/events", (c) => {
    const read = validLocalReadRequest(c, readInput());
    if (!read.ok) return localJsonError(read.status, read.code, read.message);
    return coverageTest.eventsResponse(c.req.param("runId"));
  });
  app.get("/api/coverage-test/runs/:runId", (c) => {
    const read = validLocalReadRequest(c, readInput());
    if (!read.ok) return localJsonError(read.status, read.code, read.message);
    return coverageTest.runResponse(c.req.param("runId"));
  });
  app.post("/api/coverage-test/runs/:runId/abort", (c) => {
    const management = validManagementRequest(c, managementInput());
    if (!management.ok) return localJsonError(management.status, management.code, management.message);
    return coverageTest.abortResponse(c.req.param("runId"));
  });
  app.get("/api/coverage-test/runs/:runId/receipt", (c) => {
    const read = validLocalReadRequest(c, readInput());
    if (!read.ok) return localJsonError(read.status, read.code, read.message);
    return coverageTest.receiptResponse(c.req.param("runId"));
  });
  app.post("/api/setup", async (c) => {
    const management = validManagementRequest(c, {
      config: activeConfig,
      env: options.env,
      managementAccessToken,
      allowExternalHost: options.allowExternalManagementHost ?? false,
    });
    if (!management.ok) return localJsonError(management.status, management.code, management.message);
    if (!options.paths) {
      return localJsonError(503, "setup_unavailable", "Local setup persistence is unavailable.");
    }

    const body = parseJsonRecord(await c.req.text());
    if (!body) {
      return localJsonError(400, "invalid_json", "Request body must be a JSON object.");
    }

    const update = providerKeyUpdateFromBody(body);
    if (!update) {
      return localJsonError(
        400,
        "invalid_setup_payload",
        "Provider keys must be strings, null, or omitted.",
      );
    }

    activeConfig = await applyProviderKeyUpdate({
      paths: options.paths,
      config: activeConfig,
      update,
    });
    const records = await options.store.readAll();
    return c.json(summaryPayload({
      records,
      config: activeConfig,
      env: options.env,
      paths: options.paths,
      scope: storedEventScopeFromRequest(c, records),
    }));
  });

  app.post("/v1/chat/completions", (c) =>
    handleProviderRoute(c, {
      provider: "openai",
      adapter: openAiAdapter,
      canonicalRoute: "openai_chat_completions",
    }, { ...options, config: activeConfig, onFirstSuccessfulCallMeasured: afterFirstSuccessfulCallMeasured }, state));

  app.post("/v1/responses", (c) =>
    handleProviderRoute(c, {
      provider: "openai",
      adapter: openAiResponsesAdapter as ProviderAdapter,
      canonicalRoute: "openai.responses",
    }, { ...options, config: activeConfig, onFirstSuccessfulCallMeasured: afterFirstSuccessfulCallMeasured }, state));

  app.post("/v1/messages", (c) =>
    handleProviderRoute(c, {
      provider: "anthropic",
      adapter: anthropicAdapter,
      canonicalRoute: "anthropic_messages",
    }, { ...options, config: activeConfig, onFirstSuccessfulCallMeasured: afterFirstSuccessfulCallMeasured }, state));

  app.post("/openrouter/v1/chat/completions", (c) =>
    handleProviderRoute(c, {
      provider: "openrouter",
      adapter: openRouterAdapter,
      canonicalRoute: "openrouter_chat_completions",
    }, { ...options, config: activeConfig, onFirstSuccessfulCallMeasured: afterFirstSuccessfulCallMeasured }, state));

  app.post("/v1beta/models/:modelAndMethod", (c) =>
    handleProviderRoute(c, {
      provider: "gemini",
      adapter: geminiAdapter,
      canonicalRoute: "gemini_generate_content",
    }, { ...options, config: activeConfig, onFirstSuccessfulCallMeasured: afterFirstSuccessfulCallMeasured }, state));

  return app;
}

async function handleProviderRoute(
  c: Context,
  route: ProviderRoute,
  options: BenchProxyOptions,
  state: ProxyState,
): Promise<Response> {
  const env = options.env ?? process.env;
  const log = options.log ?? console.log;
  if (!isProviderName(route.provider)) {
    return localJsonError(500, "invalid_provider", "Invalid local provider route.");
  }
  const acceptedBenchKey = validLocalBenchKey(
    c.req.raw.headers,
    acceptedBenchKeysFromConfig(options.config, env),
    options.additionalBenchKeys ?? [],
    route.provider,
    options.paths?.configFile,
  );
  if (!acceptedBenchKey.ok) {
    return localJsonError(acceptedBenchKey.status, acceptedBenchKey.code, acceptedBenchKey.message);
  }

  const providerKey = providerApiKey(route.provider, options.config, env);
  if (!providerKey) {
    return localJsonError(
      503,
      "missing_provider_key",
      missingProviderKeyMessage(route.provider),
    );
  }

  const bodyText = await c.req.text();
  const parsedBody = parseJsonRecord(bodyText);
  if (!parsedBody) {
    return localJsonError(400, "invalid_json", "Request body must be a JSON object.");
  }
  const body = requestBodyWithRouteModel(parsedBody, route, c);
  const requestModel = stringValue(body.model) ?? "unknown_model";
  const scopedModelError = scopedBenchKeyModelError(acceptedBenchKey.grant, requestModel);
  if (scopedModelError) {
    return localJsonError(scopedModelError.status, scopedModelError.code, scopedModelError.message);
  }

  const startedAt = captureMonotonicTimestamp();
  const requestIdentity = requestIdentityFromHeaders(c.req.raw.headers);
  const requestId = requestIdentity.localRequestId;
  const operationId = operationIdFromHeaders(c.req.raw.headers, requestIdentity.clientOperationId);
  if (!operationId.ok) {
    return localJsonError(400, "invalid_operation_id", "Operation ID must be printable ASCII and at most 512 characters.");
  }
  const factualityAnnotation = factualityContractAnnotationFromHeaders(c.req.raw.headers);
  if (!factualityAnnotation.ok) {
    return localJsonError(400, "invalid_factuality_contract", "x-inferock-factuality-contract must be a JSON object.");
  }
  const registeredAnnotation = requestIdentity.annotationLookupId
    ? options.requestAnnotations?.annotationForRequest(requestIdentity.annotationLookupId)
    : undefined;
  const keyAnnotation = acceptedBenchKey.grant?.annotation;
  const annotation = mergeRequestAnnotations(
    mergeRequestAnnotations(keyAnnotation, registeredAnnotation),
    factualityAnnotation.annotation,
  );
  const baseUrl = providerBaseUrl(route.provider, options.config, env);
  const apiKeyHash = providerApiKeyHash(providerKey);
  const providerFetch = options.providerFetch ?? fetch;
  let providerRequest: ProviderFetchRequest;
  try {
    providerRequest = providerFetchRequest(route, {
      body,
      bodyText,
      providerKey,
      baseUrl,
      incomingHeaders: c.req.raw.headers,
    });
  } catch (error) {
    if (route.provider === "openrouter" && isOpenRouterPinningError(error)) {
      return localJsonError(400, error.code, error.message);
    }
    throw error;
  }
  const measuredRequestBody = providerVisibleRequestBody(providerRequest, body);
  const requestGenerationEvidence = providerRequestGenerationEvidence(route.provider, body);
  const canonicalRequestEvidence = requestGenerationEvidence ? { requestGenerationEvidence } : {};
  const budgetLease = acquireBenchKeyCallBudget(acceptedBenchKey.grant);
  if (!budgetLease.ok) {
    const endedAt = captureMonotonicTimestamp();
    const responseBody = localJsonErrorBody(budgetLease.code, budgetLease.message);
    const result = route.adapter.toCanonicalEvent({
      tenantId: "local",
      requestId,
      requestModel,
      requestBody: measuredRequestBody,
      ...canonicalRequestEvidence,
      apiKeyHash,
      expectCompletion: true,
      ...canonicalAnnotationFields(annotation, operationId.value),
      route: route.canonicalRoute,
      statusCode: 429,
      requestHeaders: c.req.raw.headers,
      headers: new Headers({ "content-type": "application/json" }),
      responseBody,
      baseUrl,
      startedAt: startedAt.wallTime,
      endedAt: endedAt.wallTime,
      startedAtMonotonicNs: startedAt.monotonicNs,
      endedAtMonotonicNs: endedAt.monotonicNs,
      monotonicClockSource: startedAt.monotonicClockSource,
      errorOrigin: "local",
      attemptIndex: 0,
    });
    await captureMeasuredCall(resultWithErrorOrigin(result, "local"), options, state, false, log, annotation);
    return localJsonError(429, budgetLease.code, budgetLease.message);
  }

  const providerEvidence = route.provider === "openrouter"
    ? await openRouterEndpointEvidenceForRequest({
        baseUrl,
        apiKey: providerKey,
        requestBody: measuredRequestBody,
        providerFetch,
      })
    : undefined;

  let response: Response;
  const providerRequestStartedAt = captureMonotonicTimestamp();
  try {
    response = await providerFetch(providerRequest.url, providerRequest.init);
  } catch {
    budgetLease.release();
    const endedAt = captureMonotonicTimestamp();
    const result = route.adapter.toCanonicalEvent({
      tenantId: "local",
      requestId,
      requestModel,
      requestBody: measuredRequestBody,
      ...canonicalRequestEvidence,
      apiKeyHash,
      expectCompletion: true,
      ...canonicalAnnotationFields(annotation, operationId.value),
      route: route.canonicalRoute,
      statusCode: 502,
      requestHeaders: c.req.raw.headers,
      headers: new Headers(),
      responseBody: providerTransportErrorBody(route.provider),
      baseUrl,
      startedAt: startedAt.wallTime,
      endedAt: endedAt.wallTime,
      startedAtMonotonicNs: startedAt.monotonicNs,
      endedAtMonotonicNs: endedAt.monotonicNs,
      monotonicClockSource: startedAt.monotonicClockSource,
      providerRequestStartedAt: providerRequestStartedAt.wallTime,
      providerRequestStartedAtMonotonicNs: providerRequestStartedAt.monotonicNs,
      errorOrigin: "local",
      attemptIndex: 0,
      ...(providerEvidence ? { providerEvidence } : {}),
    });
    await captureMeasuredCall(resultWithErrorOrigin(result, "local"), options, state, false, log, annotation);
    return localJsonError(502, "provider_transport_error", "Provider request failed before a response was received.");
  }

  const responseHeaders = passThroughHeaders(response.headers);
  if (shouldPassThroughStream(body, response)) {
    if (!response.body) {
      budgetLease.release();
      return localJsonError(502, "provider_stream_missing", "Provider stream response had no body.");
    }

    const clientConsumptionTiming: ClientConsumptionTiming = {};
    const providerStreamClient = providerStreamClientDrain(
      clientConsumptionTiming,
      log,
      clientAbortAttributionForRequest(annotation, c.req.raw.headers),
    );
    const streamInput: AdapterStreamInput = {
      tenantId: "local",
      requestId,
      requestModel,
      requestBody: measuredRequestBody,
      ...canonicalRequestEvidence,
      apiKeyHash,
      expectCompletion: true,
      ...canonicalAnnotationFields(annotation, operationId.value),
      route: route.canonicalRoute,
      statusCode: response.status,
      requestHeaders: c.req.raw.headers,
      headers: response.headers,
      body: response.body,
      baseUrl,
      startedAt: startedAt.wallTime,
      startedAtMonotonicNs: startedAt.monotonicNs,
      monotonicClockSource: startedAt.monotonicClockSource,
      providerRequestStartedAt: providerRequestStartedAt.wallTime,
      providerRequestStartedAtMonotonicNs: providerRequestStartedAt.monotonicNs,
      ...(response.status >= 400 ? { errorOrigin: "provider" as const } : {}),
      attemptIndex: 0,
      ...(providerEvidence ? { providerEvidence } : {}),
      clientConsumptionTiming,
      onTerminal: (result) => {
        budgetLease.release();
        void captureMeasuredStreamAfterClientConsumption({
          result: resultWithInferredErrorOrigin(result),
          clientConsumptionTiming,
          clientDone: providerStreamClient.clientDone,
          responseSuccessful: response.status < 400,
          options,
          state,
          log,
          annotation,
        });
      },
    };
    return new Response(providerStreamClient.stream(route.adapter.observeStream(streamInput)), {
      status: response.status,
      headers: responseHeaders,
    });
  }

  let responseBody: string;
  try {
    responseBody = await response.text();
  } catch {
    const endedAt = captureMonotonicTimestamp();
    budgetLease.release();
    const result = route.adapter.toCanonicalEvent({
      tenantId: "local",
      requestId,
      requestModel,
      requestBody: measuredRequestBody,
      ...canonicalRequestEvidence,
      apiKeyHash,
      expectCompletion: true,
      ...canonicalAnnotationFields(annotation, operationId.value),
      route: route.canonicalRoute,
      statusCode: 502,
      requestHeaders: c.req.raw.headers,
      headers: response.headers,
      responseBody: providerTransportErrorBody(route.provider),
      baseUrl,
      startedAt: startedAt.wallTime,
      endedAt: endedAt.wallTime,
      startedAtMonotonicNs: startedAt.monotonicNs,
      endedAtMonotonicNs: endedAt.monotonicNs,
      monotonicClockSource: startedAt.monotonicClockSource,
      providerRequestStartedAt: providerRequestStartedAt.wallTime,
      providerRequestStartedAtMonotonicNs: providerRequestStartedAt.monotonicNs,
      providerResponseEndedAt: endedAt.wallTime,
      providerResponseEndedAtMonotonicNs: endedAt.monotonicNs,
      errorOrigin: "local",
      attemptIndex: 0,
      ...(providerEvidence ? { providerEvidence } : {}),
    });
    await captureMeasuredCall(resultWithErrorOrigin(result, "local"), options, state, false, log, annotation);
    return localJsonError(502, "provider_body_read_error", "Provider response body could not be read.");
  }
  const endedAt = captureMonotonicTimestamp();
  const canonicalInput: AdapterCanonicalInput = {
    tenantId: "local",
    requestId,
    requestModel,
    requestBody: measuredRequestBody,
    ...canonicalRequestEvidence,
    apiKeyHash,
    expectCompletion: true,
    ...canonicalAnnotationFields(annotation, operationId.value),
    route: route.canonicalRoute,
    statusCode: response.status,
    requestHeaders: c.req.raw.headers,
    headers: response.headers,
    responseBody,
    baseUrl,
    startedAt: startedAt.wallTime,
    endedAt: endedAt.wallTime,
    startedAtMonotonicNs: startedAt.monotonicNs,
    endedAtMonotonicNs: endedAt.monotonicNs,
    monotonicClockSource: startedAt.monotonicClockSource,
    providerRequestStartedAt: providerRequestStartedAt.wallTime,
    providerRequestStartedAtMonotonicNs: providerRequestStartedAt.monotonicNs,
    providerResponseEndedAt: endedAt.wallTime,
    providerResponseEndedAtMonotonicNs: endedAt.monotonicNs,
    ...(response.status >= 400 ? { errorOrigin: "provider" as const } : {}),
    attemptIndex: 0,
    ...(providerEvidence ? { providerEvidence } : {}),
  };
  const result = resultWithInferredErrorOrigin(route.adapter.toCanonicalEvent(canonicalInput));
  try {
    await captureMeasuredCall(result, options, state, response.status < 400, log, annotation);
  } finally {
    budgetLease.release();
  }
  return new Response(responseBody, {
    status: response.status,
    headers: responseHeaders,
  });
}

function providerStreamClientDrain(
  clientConsumptionTiming: ClientConsumptionTiming,
  log: (line: string) => void,
  clientAbortAttribution: ClientAbortAttribution,
): {
  readonly clientDone: Promise<void>;
  readonly stream: (providerObservedStream: ReadableStream<Uint8Array>) => ReadableStream<Uint8Array>;
} {
  let resolveClientDone: () => void = () => undefined;
  const clientDone = new Promise<void>((resolve) => {
    resolveClientDone = resolve;
  });
  const markClientDone = (): void => {
    if (clientConsumptionTiming.endedAt) return;
    const endedAt = captureMonotonicTimestamp();
    clientConsumptionTiming.endedAt = endedAt.wallTime;
    clientConsumptionTiming.endedAtMonotonicNs = endedAt.monotonicNs;
    resolveClientDone();
  };

  return {
    clientDone,
    stream(providerObservedStream: ReadableStream<Uint8Array>): ReadableStream<Uint8Array> {
      const pending: Uint8Array[] = [];
      let controller: ReadableStreamDefaultController<Uint8Array> | undefined;
      let providerDone = false;
      let providerError: unknown;
      let clientDoneOrCancelled = false;

      const deliver = (): void => {
        if (!controller || clientDoneOrCancelled) return;
        while (pending.length > 0 && (controller.desiredSize ?? 1) > 0) {
          const chunk = pending.shift();
          if (chunk) controller.enqueue(chunk);
        }
        if (pending.length > 0) return;
        if (providerError !== undefined) {
          clientDoneOrCancelled = true;
          markClientDone();
          controller.error(providerError);
          controller = undefined;
          return;
        }
        if (providerDone) {
          clientDoneOrCancelled = true;
          markClientDone();
          controller.close();
          controller = undefined;
        }
      };

      const pump = async (): Promise<void> => {
        const reader = providerObservedStream.getReader();
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (!clientDoneOrCancelled) {
              pending.push(value);
              deliver();
            }
          }
          providerDone = true;
          deliver();
        } catch (error) {
          providerError = error;
          deliver();
        }
      };

      void pump().catch((error: unknown) => log(captureErrorMessage(error)));

      return new ReadableStream<Uint8Array>({
        start(nextController): void {
          controller = nextController;
          deliver();
        },
        pull(): void {
          deliver();
        },
        cancel(): void {
          pending.length = 0;
          clientDoneOrCancelled = true;
          controller = undefined;
          clientConsumptionTiming.abortOrigin = clientAbortAttribution.origin;
          clientConsumptionTiming.abortReason = clientAbortAttribution.reason;
          markClientDone();
        },
      });
    },
  };
}

async function captureMeasuredStreamAfterClientConsumption(input: {
  readonly result: AdapterCanonicalResult;
  readonly clientConsumptionTiming: ClientConsumptionTiming;
  readonly clientDone: Promise<void>;
  readonly responseSuccessful: boolean;
  readonly options: BenchProxyOptions;
  readonly state: ProxyState;
  readonly log: (line: string) => void;
  readonly annotation?: BenchRequestAnnotation;
}): Promise<void> {
  try {
    await input.clientDone;
    await captureMeasuredCall(
      resultWithClientConsumptionTiming(input.result, input.clientConsumptionTiming),
      input.options,
      input.state,
      input.responseSuccessful,
      input.log,
      input.annotation,
    );
  } catch (error) {
    input.log(captureErrorMessage(error));
  }
}

function resultWithClientConsumptionTiming(
  result: AdapterCanonicalResult,
  clientConsumptionTiming: ClientConsumptionTiming,
): AdapterCanonicalResult {
  if (!clientConsumptionTiming.endedAt) return result;
  const clientConsumptionEndedAt = clientConsumptionTiming.endedAt.toISOString();
  const responseRecord = result.event.response as Record<string, unknown>;
  const responseStopDetails = stopDetailsWithClientAbort(responseRecord.stopDetails, clientConsumptionTiming);
  const resultWithTiming = {
    ...result,
    event: {
      ...result.event,
      response: {
        ...result.event.response,
        ...(responseStopDetails ? { stopDetails: responseStopDetails } : {}),
      },
      timing: {
        ...result.event.timing,
        clientConsumptionEndedAt,
      },
      attempts: result.event.attempts.map((attempt) =>
        attempt.finalSelected
          ? {
              ...attempt,
              timing: {
                ...attempt.timing,
                clientConsumptionEndedAt,
              },
            }
          : attempt
      ),
    },
  } as AdapterCanonicalResult;
  return resultWithTiming;
}

function stopDetailsWithClientAbort(
  existingStopDetails: unknown,
  clientConsumptionTiming: ClientConsumptionTiming,
): Record<string, unknown> | undefined {
  if (!clientConsumptionTiming.abortOrigin) return undefined;
  const stopDetails = isRecord(existingStopDetails) ? { ...existingStopDetails } : {};
  return {
    ...stopDetails,
    clientAbort: {
      origin: clientConsumptionTiming.abortOrigin,
      reason: clientConsumptionTiming.abortReason ?? "downstream_client_cancel",
      ...(clientConsumptionTiming.endedAt
        ? { clientConsumptionEndedAt: clientConsumptionTiming.endedAt.toISOString() }
        : {}),
    },
  };
}

function clientAbortAttributionForRequest(
  annotation: BenchRequestAnnotation | undefined,
  headers: Headers,
): ClientAbortAttribution {
  const requestOrigin = optionalHeader(headers.get("x-inferock-request-origin"));
  if (annotation?.workloadClass === "coding_agent") {
    return {
      origin: "local_harness",
      reason: requestOrigin === "sdk_retry_probe" ? "sdk_retry_probe_cancelled" : "coding_agent_request_cancelled",
    };
  }
  if (requestOrigin === "sdk_retry_probe") {
    return {
      origin: "local_harness",
      reason: "sdk_retry_probe_cancelled",
    };
  }
  return {
    origin: "client",
    reason: "downstream_client_cancel",
  };
}

function resultWithInferredErrorOrigin(result: AdapterCanonicalResult): AdapterCanonicalResult {
  const finalAttempt = result.event.attempts.find((attempt) => attempt.finalSelected);
  const responseRecord = result.event.response as Record<string, unknown>;
  const attemptRecord = finalAttempt as Record<string, unknown> | undefined;
  const responseOrigin = isRecord(result.event.response)
    ? errorOriginValue(responseRecord.errorOrigin)
    : undefined;
  const attemptOrigin = isRecord(finalAttempt)
    ? errorOriginValue(attemptRecord?.errorOrigin)
    : undefined;
  const existingOrigin = responseOrigin ?? attemptOrigin;
  if (existingOrigin) return resultWithErrorOrigin(result, existingOrigin);

  if (
    result.event.response.statusCode >= 400 ||
    result.event.response.errorClass ||
    finalAttempt?.status === "error" ||
    finalAttempt?.status === "transport_error"
  ) {
    return resultWithErrorOrigin(result, "provider");
  }

  return result;
}

function resultWithErrorOrigin(
  result: AdapterCanonicalResult,
  errorOrigin: ErrorOrigin,
): AdapterCanonicalResult {
  return {
    ...result,
    event: {
      ...result.event,
      response: {
        ...result.event.response,
        errorOrigin,
      },
      attempts: result.event.attempts.map((attempt) =>
        attempt.finalSelected
          ? { ...attempt, errorOrigin }
          : attempt
      ),
    },
  } as AdapterCanonicalResult;
}

function errorOriginValue(value: unknown): ErrorOrigin | undefined {
  return value === "local" || value === "provider" ? value : undefined;
}

function providerApiKeyHash(apiKey: string): `sha256:${string}` {
  return `sha256:${createHash("sha256").update(apiKey, "utf8").digest("hex")}`;
}

function requestBodyWithRouteModel(body: JsonRecord, route: ProviderRoute, c: Context): JsonRecord {
  if (route.provider !== "gemini" || stringValue(body.model)) return body;
  const routeModel = geminiModelFromRoute(c.req.param("modelAndMethod"));
  return routeModel ? { ...body, model: routeModel } : body;
}

function geminiModelFromRoute(value: string | undefined): string | undefined {
  const trimmed = value?.trim();
  if (!trimmed) return undefined;
  const [model] = trimmed.split(":");
  return model ? `models/${model.replace(/^models\//, "")}` : undefined;
}

function providerFetchRequest(input: ProviderRoute, request: {
  readonly body: JsonRecord;
  readonly bodyText: string;
  readonly providerKey: string;
  readonly baseUrl: string;
  readonly incomingHeaders: Headers;
}): ProviderFetchRequest {
  if (input.provider === "openai" || input.provider === "gemini" || input.provider === "openrouter") {
    const adapterRequest = input.adapter.buildRequest({
      body: request.body,
      apiKey: request.providerKey,
      baseUrl: request.baseUrl,
    });
    const headers = new Headers(adapterRequest.init.headers);
    if (input.provider === "openai") {
      copyOptionalHeader(request.incomingHeaders, headers, "openai-organization");
      copyOptionalHeader(request.incomingHeaders, headers, "openai-project");
    }
    return {
      url: adapterRequest.url,
      init: {
        ...adapterRequest.init,
        headers,
        body: providerRequestBodyText(request.body, request.bodyText, adapterRequest.init.body),
      },
      ...(input.provider === "openrouter" && adapterRequest.canonicalRequestBody
        ? { canonicalRequestBody: adapterRequest.canonicalRequestBody }
        : {}),
    };
  }

  const bodyText = providerRequestBodyText(
    request.body,
    request.bodyText,
    JSON.stringify(withAnthropicMessagesProviderCompatibility(request.body)),
  );
  const headers = new Headers({
    "anthropic-version": request.incomingHeaders.get("anthropic-version") ?? ANTHROPIC_VERSION,
    "content-type": "application/json",
    "x-api-key": request.providerKey,
  });
  copyOptionalHeader(request.incomingHeaders, headers, "anthropic-beta");
  return {
    url: joinUrl(request.baseUrl, "/messages"),
    init: {
      method: "POST",
      headers,
      body: bodyText,
    },
  };
}

function providerRequestBodyText(
  parsedBody: JsonRecord,
  rawBodyText: string,
  candidateBody: RequestInit["body"],
): string {
  if (typeof candidateBody !== "string") return rawBodyText;
  return candidateBody === JSON.stringify(parsedBody) ? rawBodyText : candidateBody;
}

function providerVisibleRequestBody(
  request: ProviderFetchRequest,
  fallback: JsonRecord,
): JsonRecord {
  if (request.canonicalRequestBody) return request.canonicalRequestBody;
  if (typeof request.init.body !== "string") return fallback;
  return parseJsonRecord(request.init.body) ?? fallback;
}

function providerRequestGenerationEvidence(
  provider: ProviderName,
  originalBody: JsonRecord,
): JsonRecord | undefined {
  if (provider !== "gemini") return undefined;
  const evidence = geminiSchemaSanitizationEvidence(
    sanitizeGeminiGenerateContentPayload(originalBody).changes,
  );
  return evidence ? { geminiSchemaSanitization: evidence } : undefined;
}

function withAnthropicMessagesProviderCompatibility(body: JsonRecord): JsonRecord {
  const output = { ...body };
  delete output.response_format;
  delete output.metadata;
  // Anthropic documents unsupported temperature on Claude 4.7+/5-compatible Messages models.
  // https://docs.anthropic.com/en/api/prompt-validation
  if (isAnthropicTemperatureUnsupportedModel(stringValue(output.model))) delete output.temperature;
  return output;
}

function isAnthropicTemperatureUnsupportedModel(model: string | undefined): boolean {
  if (!model) return false;
  return /^claude-[a-z]+-5(?:-|$)/.test(model) ||
    /^claude-[a-z]+-4-(?:[7-9]|\d{2,})(?:-|$)/.test(model);
}

async function captureMeasuredCall(
  result: AdapterCanonicalResult,
  options: BenchProxyOptions,
  state: ProxyState,
  successful: boolean,
  log: (line: string) => void,
  annotation: BenchRequestAnnotation | undefined,
): Promise<void> {
  await options.store.append(createStoredBenchEvent(result.event, storedEventMetadata(annotation)));
  if (successful && !state.firstSuccessfulCallMeasured) {
    state.firstSuccessfulCallMeasured = true;
    log("first call measured ✓");
    void Promise.resolve(options.onFirstSuccessfulCallMeasured?.())
      .catch((error: unknown) => log(captureErrorMessage(error)));
  }
  const summary = summarizeBenchEvents(
    await options.store.readAll(),
    annotation?.runId ? { runId: annotation.runId } : {},
    { config: options.config },
  );
  log(renderLiveCounter(summary));
}

type LocalBenchKeyValidation =
  | { readonly ok: true; readonly key: string; readonly grant?: AdditionalBenchKeyGrant }
  | { readonly ok: false; readonly status: 401 | 403; readonly code: string; readonly message: string };

type ManagementValidation =
  | { readonly ok: true }
  | { readonly ok: false; readonly status: 401 | 403; readonly code: string; readonly message: string };

const MANAGEMENT_ACCESS_HEADER = "x-inferock-bench-management";
const MANAGEMENT_SESSION_COOKIE = "inferock_bench_session";

function validManagementRequest(
  c: Context,
  input: {
    readonly config: BenchConfig;
    readonly env?: NodeJS.ProcessEnv;
    readonly managementAccessToken: string;
    readonly allowExternalHost: boolean;
  },
): ManagementValidation {
  if (!managementHostAndOriginAllowed(c, input.allowExternalHost)) {
    return {
      ok: false,
      status: 403,
      code: "invalid_management_origin",
      message: "Local management API requests must use the same origin as the dashboard.",
    };
  }

  const accessToken = optionalHeader(c.req.raw.headers.get(MANAGEMENT_ACCESS_HEADER));
  if (accessToken && secretEqual(accessToken, input.managementAccessToken)) return { ok: true };

  const cookieToken = getCookie(c, MANAGEMENT_SESSION_COOKIE);
  if (cookieToken && secretEqual(cookieToken, input.managementAccessToken)) return { ok: true };

  const key = localBenchKeyFromHeaders(c.req.raw.headers);
  if (key && acceptedBenchKeysFromConfig(input.config, input.env ?? process.env).some((accepted) => secretEqual(key, accepted))) {
    return { ok: true };
  }

  return {
    ok: false,
    status: 401,
    code: "invalid_management_auth",
    message: "Local management API requests require dashboard authorization or the local bench key.",
  };
}

function validLocalReadRequest(
  c: Context,
  input: {
    readonly allowExternalHost: boolean;
  },
): ManagementValidation {
  if (!managementHostAndOriginAllowed(c, input.allowExternalHost)) {
    return {
      ok: false,
      status: 403,
      code: "invalid_local_api_origin",
      message: "Local API requests must use the same origin as the dashboard.",
    };
  }
  return { ok: true };
}

function managementHostAndOriginAllowed(c: Context, allowExternalHost: boolean): boolean {
  const requestUrl = new URL(c.req.url);
  if (!managementHostnameAllowed(requestUrl.hostname, allowExternalHost)) return false;

  const hostHeader = optionalHeader(c.req.raw.headers.get("host"));
  if (hostHeader) {
    const hostHeaderName = hostnameFromHostHeader(hostHeader);
    if (!hostHeaderName || !managementHostnameAllowed(hostHeaderName, allowExternalHost)) return false;
  }

  const origin = optionalHeader(c.req.raw.headers.get("origin"));
  if (origin && !sameOrigin(origin, requestUrl)) return false;

  const referer = optionalHeader(c.req.raw.headers.get("referer"));
  if (!origin && referer && !sameOrigin(referer, requestUrl)) return false;

  return true;
}

function managementHostnameAllowed(hostname: string, allowExternalHost: boolean): boolean {
  return allowExternalHost || loopbackHostname(hostname);
}

function loopbackHostname(hostname: string): boolean {
  const normalized = normalizeHostname(hostname);
  if (normalized === "localhost" || normalized === "::1" || normalized === "0:0:0:0:0:0:0:1") return true;
  const parts = normalized.split(".");
  if (parts.length !== 4 || parts[0] !== "127") return false;
  return parts.every((part) => {
    const value = Number(part);
    return Number.isInteger(value) && value >= 0 && value <= 255 && String(value) === part;
  });
}

function hostnameFromHostHeader(hostHeader: string): string | undefined {
  try {
    return new URL(`http://${hostHeader}`).hostname;
  } catch {
    return undefined;
  }
}

function normalizeHostname(hostname: string): string {
  const lower = hostname.trim().toLowerCase();
  const unbracketed = lower.startsWith("[") && lower.endsWith("]") ? lower.slice(1, -1) : lower;
  return unbracketed.endsWith(".") ? unbracketed.slice(0, -1) : unbracketed;
}

function sameOrigin(candidate: string, requestUrl: URL): boolean {
  try {
    return new URL(candidate).origin === requestUrl.origin;
  } catch {
    return false;
  }
}

function localBenchKeyFromHeaders(headers: Headers): string | undefined {
  const authorization = headers.get("authorization");
  const bearer = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  return optionalHeader(bearer) ?? optionalHeader(headers.get("x-api-key"));
}

function secretEqual(left: string, right: string): boolean {
  const leftBytes = Buffer.from(left);
  const rightBytes = Buffer.from(right);
  return leftBytes.length === rightBytes.length && timingSafeEqual(leftBytes, rightBytes);
}

function validLocalBenchKey(
  headers: Headers,
  configuredKeys: readonly string[],
  additionalKeys: readonly AdditionalBenchKeyGrant[],
  routeProvider: ProviderName,
  configFile: string | undefined,
): LocalBenchKeyValidation {
  const authorization = headers.get("authorization");
  const bearer = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  const key = bearer ?? headers.get("x-api-key");
  if (!key) {
    return {
      ok: false,
      status: 401,
      code: "invalid_local_bench_key",
      message: invalidLocalBenchKeyMessage(configFile),
    };
  }

  const grant = additionalKeys.find((entry) => secretEqual(entry.key, key));
  if (grant) {
    if (grant.revokedAt) {
      return {
        ok: false,
        status: 401,
        code: "agent_bench_key_revoked",
        message: "Agent bench key was revoked for this run.",
      };
    }
    const expiresAtMs = grant.expiresAt ? Date.parse(grant.expiresAt) : undefined;
    if (expiresAtMs !== undefined && (!Number.isFinite(expiresAtMs) || expiresAtMs <= Date.now())) {
      return {
        ok: false,
        status: 401,
        code: "agent_bench_key_expired",
        message: "Agent bench key expired for this run.",
      };
    }
    if (grant.provider && grant.provider !== routeProvider) {
      return {
        ok: false,
        status: 403,
        code: "agent_bench_key_provider_scope",
        message: `Agent bench key is scoped to ${grant.provider}, not ${routeProvider}.`,
      };
    }
    return { ok: true, key, grant };
  }

  if (configuredKeys.some((configuredKey) => secretEqual(configuredKey, key))) return { ok: true, key };

  return {
    ok: false,
    status: 401,
    code: "invalid_local_bench_key",
    message: invalidLocalBenchKeyMessage(configFile),
  };
}

function scopedBenchKeyModelError(
  grant: AdditionalBenchKeyGrant | undefined,
  requestModel: string,
): { readonly status: 403; readonly code: string; readonly message: string } | undefined {
  if (!grant?.models || grant.models.length === 0) return undefined;
  if (grant.models.includes(requestModel)) return undefined;
  return {
    status: 403,
    code: "agent_bench_key_model_scope",
    message: `Agent bench key is scoped to model(s): ${grant.models.join(", ")}.`,
  };
}

type BenchKeyCallBudgetLease =
  | { readonly ok: true; release(): void }
  | { readonly ok: false; readonly code: string; readonly message: string };

function acquireBenchKeyCallBudget(grant: AdditionalBenchKeyGrant | undefined): BenchKeyCallBudgetLease {
  const budget = grant?.callBudget;
  if (!budget && grant?.annotation.workloadClass === "coding_agent") {
    return {
      ok: false,
      code: "agent_no_active_task_budget",
      message: "Agent bench key has no active task budget; provider dispatch rejected.",
    };
  }
  if (!budget) {
    return { ok: true, release: () => undefined };
  }
  const reservedAndCompleted = budget.completedCalls + budget.reservedCalls;
  if (reservedAndCompleted >= budget.maxCalls) {
    budget.inFlightAtBound = Math.max(budget.inFlightAtBound, budget.inFlight);
    budget.rejectedAttempts += 1;
    return {
      ok: false,
      code: "agent_call_budget_exhausted",
      message: `Agent call budget exhausted before provider dispatch (${reservedAndCompleted}/${budget.maxCalls} reserved or completed).`,
    };
  }
  if (budget.inFlight >= budget.concurrencyLimit) {
    budget.rejectedAttempts += 1;
    return {
      ok: false,
      code: "agent_call_concurrency_limit",
      message: `Agent call concurrency limit reached before provider dispatch (${budget.inFlight}/${budget.concurrencyLimit} in flight).`,
    };
  }

  budget.startedCalls += 1;
  budget.inFlight += 1;
  budget.reservedCalls += 1;
  let released = false;
  return {
    ok: true,
    release: () => {
      if (released) return;
      released = true;
      budget.reservedCalls = Math.max(0, budget.reservedCalls - 1);
      budget.completedCalls += 1;
      budget.inFlight = Math.max(0, budget.inFlight - 1);
    },
  };
}

function storedEventScopeFromRequest(
  c: Context,
  records: readonly StoredBenchEvent[],
): StoredBenchEventScope {
  if (c.req.query("scope")?.trim().toLowerCase() === "all") return {};
  const runId = optionalHeader(c.req.query("runId"));
  if (runId) return { runId };
  const latestRunId = latestStoredBenchRunId(records);
  return latestRunId ? { runId: latestRunId } : {};
}

function callLimit(value: string | undefined): number {
  if (!value) return 12;
  const parsed = Number(value);
  if (!Number.isInteger(parsed)) return 12;
  return Math.min(100, Math.max(1, parsed));
}

function providerKeyUpdateFromBody(body: JsonRecord): ProviderKeyUpdate | undefined {
  const update: {
    openaiApiKey?: string | null;
    anthropicApiKey?: string | null;
    geminiApiKey?: string | null;
    openrouterApiKey?: string | null;
  } = {};

  if ("openaiApiKey" in body) {
    if (!validProviderKeyUpdate(body.openaiApiKey)) return undefined;
    update.openaiApiKey = body.openaiApiKey;
  }

  if ("anthropicApiKey" in body) {
    if (!validProviderKeyUpdate(body.anthropicApiKey)) return undefined;
    update.anthropicApiKey = body.anthropicApiKey;
  }

  if ("geminiApiKey" in body) {
    if (!validProviderKeyUpdate(body.geminiApiKey)) return undefined;
    update.geminiApiKey = body.geminiApiKey;
  }

  if ("openrouterApiKey" in body) {
    if (!validProviderKeyUpdate(body.openrouterApiKey)) return undefined;
    update.openrouterApiKey = body.openrouterApiKey;
  }

  return update;
}

function validProviderKeyUpdate(value: unknown): value is string | null {
  return typeof value === "string" || value === null;
}

function invalidLocalBenchKeyMessage(configFile: string | undefined): string {
  return configFile
    ? `Invalid local inferock-bench key. Open the dashboard or find the key in ${configFile}.`
    : "Invalid local inferock-bench key. Open the dashboard or check ~/.inferock-bench/config for the key.";
}

interface RequestIdentity {
  readonly localRequestId: string;
  readonly annotationLookupId?: string;
  readonly clientOperationId?: string;
}

function requestIdentityFromHeaders(headers: Headers): RequestIdentity {
  const extensionRequestId = optionalHeader(headers.get("x-inferock-request-id"));
  const callerRequestId = optionalHeader(headers.get("x-request-id"));
  const clientOperationId = extensionRequestId ?? callerRequestId;
  return {
    localRequestId: randomUUID(),
    ...(extensionRequestId ? { annotationLookupId: extensionRequestId } : {}),
    ...(clientOperationId ? { clientOperationId } : {}),
  };
}

function operationIdFromHeaders(headers: Headers, fallbackOperationId: string | undefined):
  | { readonly ok: true; readonly value?: string }
  | { readonly ok: false } {
  const value = optionalHeader(headers.get("x-inferock-operation-id")) ??
    optionalHeader(headers.get("idempotency-key")) ??
    fallbackOperationId;
  if (!value) return { ok: true };
  return isCanonicalOperationId(value)
    ? { ok: true, value }
    : { ok: false };
}

function optionalHeader(value: string | null | undefined): string | undefined {
  const trimmed = value?.trim();
  return trimmed ? trimmed : undefined;
}

function factualityContractAnnotationFromHeaders(headers: Headers):
  | { readonly ok: true; readonly annotation?: BenchRequestAnnotation }
  | { readonly ok: false } {
  const value = optionalHeader(headers.get("x-inferock-factuality-contract"));
  if (!value) return { ok: true };
  const factualityContract = parseJsonRecord(value);
  return factualityContract
    ? { ok: true, annotation: { factualityContract } }
    : { ok: false };
}

function mergeRequestAnnotations(
  registeredAnnotation: BenchRequestAnnotation | undefined,
  headerAnnotation: BenchRequestAnnotation | undefined,
): BenchRequestAnnotation | undefined {
  if (!registeredAnnotation) return headerAnnotation;
  if (!headerAnnotation) return registeredAnnotation;
  return {
    ...registeredAnnotation,
    ...headerAnnotation,
    factualityContract: headerAnnotation.factualityContract ?? registeredAnnotation.factualityContract,
  };
}

function canonicalAnnotationFields(
  annotation: BenchRequestAnnotation | undefined,
  operationId: string | undefined,
): Partial<AdapterCanonicalInput> {
  return {
    ...(operationId ? { operationId } : {}),
    ...(annotation?.workloadClass ? { workloadClass: annotation.workloadClass } : {}),
    ...(annotation?.outputSchemaVersion ? { outputSchemaVersion: annotation.outputSchemaVersion } : {}),
    ...(annotation?.factualityContract ? { factualityContract: annotation.factualityContract } : {}),
  };
}

function storedEventMetadata(
  annotation: BenchRequestAnnotation | undefined,
): { readonly runId?: string; readonly suiteTaskId?: string; readonly driftCanaryProtocolVersion?: string } {
  return {
    ...(annotation?.runId ? { runId: annotation.runId } : {}),
    ...(annotation?.suiteTaskId ? { suiteTaskId: annotation.suiteTaskId } : {}),
    ...(annotation?.driftCanaryProtocolVersion
      ? { driftCanaryProtocolVersion: annotation.driftCanaryProtocolVersion }
      : {}),
  };
}

function shouldPassThroughStream(body: JsonRecord, response: Response): boolean {
  return body.stream === true &&
    response.body !== null &&
    (response.headers.get("content-type") ?? "").toLowerCase().includes("text/event-stream");
}

function localJsonError(status: number, code: string, message: string): Response {
  return new Response(localJsonErrorBody(code, message), {
    status,
    headers: { "content-type": "application/json" },
  });
}

function localJsonErrorBody(code: string, message: string): string {
  return JSON.stringify({ error: { type: code, message } });
}

function missingProviderKeyMessage(provider: ProviderName): string {
  switch (provider) {
    case "openai":
      return "Missing OpenAI provider key. Set INFEROCK_BENCH_OPENAI_API_KEY or OPENAI_API_KEY locally.";
    case "anthropic":
      return "Missing Anthropic provider key. Set INFEROCK_BENCH_ANTHROPIC_API_KEY or ANTHROPIC_API_KEY locally.";
    case "gemini":
      return "Missing Gemini provider key. Set INFEROCK_BENCH_GEMINI_API_KEY, GEMINI_API_KEY, or GOOGLE_API_KEY locally.";
    case "openrouter":
      return "Missing OpenRouter provider key. Set INFEROCK_BENCH_OPENROUTER_API_KEY or OPENROUTER_API_KEY locally.";
    default:
      return unreachableProvider(provider);
  }
}

function providerTransportErrorBody(provider: ProviderName): string {
  if (provider === "openai" || provider === "openrouter") {
    return JSON.stringify({
      error: {
        type: "transport_error",
        message: "Provider request failed before a response was received.",
      },
    });
  }
  return JSON.stringify({
    type: "error",
    error: {
      type: "transport_error",
      message: "Provider request failed before a response was received.",
    },
  });
}

function unreachableProvider(provider: never): never {
  throw new Error(`Unsupported provider ${String(provider)}.`);
}

function passThroughHeaders(headers: Headers): Headers {
  const output = new Headers();
  for (const [name, value] of headers.entries()) {
    if (isHopByHopHeader(name)) continue;
    output.set(name, value);
  }
  return output;
}

function isHopByHopHeader(name: string): boolean {
  const normalized = name.toLowerCase();
  return normalized === "connection" ||
    normalized === "content-encoding" ||
    normalized === "content-length" ||
    normalized === "keep-alive" ||
    normalized === "set-cookie" ||
    normalized === "transfer-encoding" ||
    normalized === "upgrade";
}

function copyOptionalHeader(from: Headers, to: Headers, name: string): void {
  const value = from.get(name);
  if (value) to.set(name, value);
}

function captureErrorMessage(error: unknown): string {
  return error instanceof Error
    ? `inferock-bench capture error: ${error.message}`
    : "inferock-bench capture error";
}
