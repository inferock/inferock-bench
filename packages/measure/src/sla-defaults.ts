import type { CanonicalEventV1, CanonicalEventV2 } from "./canonical-event.js";
import { ANTHROPIC_TOKEN_CROSSCHECK_CAVEAT } from "./anthropic-token-crosscheck.js";

export type LatencyInteractionClass = "interactive_streaming" | "batch";
export type LatencyReasoningClass = "reasoning" | "non_reasoning";
export type LatencyDefaultTimingAttribution = "provider_elapsed" | "gateway_total_elapsed";
export type LatencySegmentId =
  | "interactive_streaming_non_reasoning"
  | "interactive_streaming_reasoning"
  | "batch_non_reasoning"
  | "batch_reasoning";
export type LatencyMetricGrade = "good" | "degraded" | "loss" | "not_exercised";

export interface LatencySegmentSelection {
  readonly segmentId: LatencySegmentId;
  readonly interactionClass: LatencyInteractionClass;
  readonly reasoningClass: LatencyReasoningClass;
  readonly label: string;
  readonly selectionReason: string;
}

export interface LatencyDefaultThresholds {
  readonly goodStartMs: number;
  readonly acceptableStartMs: number;
  readonly goodOutputTokensPerSecond: number;
  readonly acceptableOutputTokensPerSecond: number;
  readonly goodMsPerOutputToken: number;
  readonly acceptableMsPerOutputToken: number;
}

export interface LatencyDefaultEvaluation {
  readonly exercised: boolean;
  readonly segment: LatencySegmentSelection;
  readonly thresholds: LatencyDefaultThresholds;
  readonly observed: {
    readonly totalMs: number;
    readonly timingAttribution: LatencyDefaultTimingAttribution;
    readonly clockLabel: "provider-clock" | "gateway-clock";
    readonly gatewayTotalMs: number;
    readonly providerElapsedMs: number | null;
    readonly gatewayOverheadMs: number | null;
    readonly openRouterEvidenceFetchMs: number | null;
    readonly nonProviderDiagnosticSegments: readonly LatencyDiagnosticSegment[];
    readonly firstResultMs: number | null;
    readonly outputTokens: number;
    readonly outputTokensPerSecond: number | null;
  };
  readonly acceptableTotalMs: number;
  readonly goodTotalMs: number;
  readonly excessMs: number;
  readonly standardLossUsd: number;
  readonly metricGrades: {
    readonly firstResult: LatencyMetricGrade;
    readonly outputThroughput: LatencyMetricGrade;
    readonly total: LatencyMetricGrade;
  };
  readonly notExercisedLabel?: string;
}

export interface LatencyDiagnosticSegment {
  readonly segmentId: "gateway_overhead" | "openrouter_endpoint_evidence_fetch";
  readonly elapsedMs: number;
  readonly providerAttributed: false;
}

interface LatencyDefaultObservedTiming {
  readonly totalMs: number;
  readonly timingAttribution: LatencyDefaultTimingAttribution;
  readonly clockLabel: "provider-clock" | "gateway-clock";
  readonly gatewayTotalMs: number;
  readonly providerElapsedMs: number | null;
  readonly gatewayOverheadMs: number | null;
  readonly openRouterEvidenceFetchMs: number | null;
  readonly nonProviderDiagnosticSegments: readonly LatencyDiagnosticSegment[];
}

type EventWithGeneration = CanonicalEventV1 & {
  readonly request: CanonicalEventV1["request"] & {
    readonly generation?: Record<string, unknown>;
  };
};

type EventWithTiming = CanonicalEventV1 & {
  readonly timing: CanonicalEventV1["timing"] & Partial<CanonicalEventV2["timing"]>;
};

const MILLISECONDS_PER_HOUR = 3_600_000;

export const SLA_DEFAULTS = {
  standardVersion: "sla-defaults-2026-07-20-maintainer-signed",
  signoff: {
    signedOffBy: "Inferock maintainers",
    signedOffAt: "2026-07-20",
    numbersShipAs: "maintainer-signed provisional default",
  },
  evidenceGrades: {
    unrecognizedStandardLoss:
      "standard-defined loss, not provider-confirmed (owed by Inferock Standard; not yet credited by a provider)",
  },
  timeValueRate: {
    usdPerHour: 92,
    currency: "USD",
    unit: "hour",
    label:
      "Inferock DEFAULT ASSUMPTION - not customer-confirmed, not provider-confirmed loss (default — override)",
    oneLineWhy:
      "BLS median software developer wage, loaded by BLS private-industry benefit share.",
    sourceIds: ["BLS-OOH", "BLS-OEWS-2080", "BLS-ECEC"],
    sourceNote:
      "This default is the Inferock proposed time-value assumption, computed from BLS software-developer wage data and BLS private-industry benefit share (`BLS-OOH`, `BLS-OEWS-2080`, `BLS-ECEC`). It is not customer-confirmed and not provider-confirmed. Receipts must preserve the override key `time_value_usd_per_hour` so customers can replace it with their own loaded rate or set it to zero.",
    signoffRequired: false,
    overrideKey: "time_value_usd_per_hour",
    excessOnly: true,
  },
  latencySegments: {
    interactive_streaming_non_reasoning: {
      label: "interactive streaming / non-reasoning (default — override)",
      interactionClass: "interactive_streaming",
      reasoningClass: "non_reasoning",
      thresholds: {
        goodStartMs: 1_000,
        acceptableStartMs: 10_000,
        goodOutputTokensPerSecond: 50,
        acceptableOutputTokensPerSecond: 44,
        goodMsPerOutputToken: 20,
        acceptableMsPerOutputToken: 23,
      },
      oneLineWhy:
        "Nielsen 1s/10s response-time limits plus OpenAI/Azure/Bedrock published TPS anchors.",
      sourceIds: ["UX-NIELSEN", "OPENAI-SCALE", "AZURE-PRIORITY", "BEDROCK-OTPS"],
      overrideKey: "latency.interactive_streaming.non_reasoning",
    },
    interactive_streaming_reasoning: {
      label: "interactive streaming / reasoning (default — override)",
      interactionClass: "interactive_streaming",
      reasoningClass: "reasoning",
      thresholds: {
        goodStartMs: 10_000,
        acceptableStartMs: 500_000,
        goodOutputTokensPerSecond: 50,
        acceptableOutputTokensPerSecond: 44,
        goodMsPerOutputToken: 20,
        acceptableMsPerOutputToken: 23,
      },
      oneLineWhy:
        "Reasoning allowance from OpenAI 25,000-token experimentation reserve divided by the 50 TPS anchor.",
      sourceIds: [
        "UX-NIELSEN",
        "OPENAI-REASONING",
        "OPENAI-REASONING-BEST",
        "ANTHROPIC-THINKING",
        "ANTHROPIC-CONTEXT",
        "OPENAI-SCALE",
        "AZURE-PRIORITY",
      ],
      overrideKey: "latency.interactive_streaming.reasoning",
    },
    batch_non_reasoning: {
      label: "batch / non-reasoning (default — override)",
      interactionClass: "batch",
      reasoningClass: "non_reasoning",
      thresholds: {
        goodStartMs: 30_000,
        acceptableStartMs: 3_600_000,
        goodOutputTokensPerSecond: 50,
        acceptableOutputTokensPerSecond: 44,
        goodMsPerOutputToken: 20,
        acceptableMsPerOutputToken: 23,
      },
      oneLineWhy:
        "Current local 30s non-interactive good boundary plus Anthropic batch typical-completion boundary.",
      sourceIds: ["LOCAL-LATENCY", "ANTHROPIC-BATCH", "OPENAI-SCALE", "AZURE-PRIORITY"],
      overrideKey: "latency.batch.non_reasoning",
    },
    batch_reasoning: {
      label: "batch / reasoning (default — override)",
      interactionClass: "batch",
      reasoningClass: "reasoning",
      thresholds: {
        goodStartMs: 500_000,
        acceptableStartMs: 3_600_000,
        goodOutputTokensPerSecond: 50,
        acceptableOutputTokensPerSecond: 44,
        goodMsPerOutputToken: 20,
        acceptableMsPerOutputToken: 23,
      },
      oneLineWhy:
        "Reasoning reserve good boundary plus Anthropic batch typical-completion acceptable boundary.",
      sourceIds: ["OPENAI-REASONING", "ANTHROPIC-BATCH", "OPENAI-SCALE", "AZURE-PRIORITY"],
      overrideKey: "latency.batch.reasoning",
    },
  },
  renderCopy: {
    latencyTimingMissing: "not exercised by this traffic: no latency timing captured",
    noJsonSchemaContract: "not exercised by this traffic: no JSON/schema output contract",
    openAiRecountNotEligible:
      "not exercised by this traffic: not eligible for OpenAI visible-output recount",
    anthropicCrosscheckNotEligible:
      "not exercised by this traffic: no Anthropic output-token traffic for recount cross-check",
    duplicateEvidenceAbsent: "not exercised by this traffic: no duplicate request-ID evidence",
    cacheChargeObservationMissing:
      "not exercised by this traffic: no provider charge observation for cache reconciliation",
    driftBaselineMissing: "not exercised by this traffic: no approved drift baseline or replay contract",
    toolTrafficMissing: "not exercised by this traffic: no tool-call traffic",
    securityEvidenceMissing: "not exercised by this traffic: no security evidence source captured",
    factualityContractMissing:
      "not exercised by this traffic: no factuality contract captured",
    contentFilterMissing: "not exercised by this traffic: no provider content-filter event",
    notStreaming: "not exercised by this traffic: not a streaming request",
    streamTerminalEvidenceMissing:
      "not exercised by this traffic: stream request without terminal evidence",
    retryEvidenceMissing: "not exercised by this traffic: no retry evidence captured",
    servedModelEvidenceMissing:
      "not exercised by this traffic: no provider-response served-model evidence",
  },
  measureDefaultPolicies: {
    brokenOutputJsonMode: "JSON mode defaults to must be parseable JSON.",
    anthropicTokenCrosscheck:
      `Anthropic output token cross-check uses the calibrated count_tokens recount when verified, otherwise the conservative gross-bound fallback. ${ANTHROPIC_TOKEN_CROSSCHECK_CAVEAT}`,
    duplicateRequestId:
      "Bench groups events by tenant/provider/request ID for duplicate evidence.",
    latency:
      "Bench applies the segmented Inferock default latency standard to every timed call.",
    securityGovernance:
      "Bench surfaces provider safety and exact secret evidence as evidence-only overlays.",
    contentFilter:
      "Bench surfaces provider content-filter evidence as an evidence-only overlay.",
    streamTermination:
      "Bench surfaces stream terminal-state anomalies as evidence-only overlays.",
    retryAmplification:
      "Bench surfaces captured retry evidence as an evidence-only overlay.",
    servedModelMismatch:
      "Identity-only served-model mismatch on a priced call receives the Inferock-standard whole-call floor as unrecognized money loss; provider-recognized recovery remains $0 unless billing evidence proves an overcharge delta.",
  },
  sourceRegister: {
    "UX-NIELSEN": "Nielsen Norman Group response-time limits: 0.1s, 1s, 10s.",
    "OPENAI-SCALE": "OpenAI Scale Tier published TPS latency anchors.",
    "OPENAI-PRIORITY": "OpenAI Priority Processing enterprise SLA guidance.",
    "OPENAI-REASONING": "OpenAI reasoning-token guidance and 25,000 generated-token reserve.",
    "OPENAI-REASONING-BEST": "OpenAI reasoning best-practice speed/cost positioning.",
    "AZURE-PRIORITY": "Azure OpenAI priority processing TPS targets.",
    "AZURE-LATENCY": "Azure OpenAI latency metric formula.",
    "AZURE-METRICS": "Azure OpenAI TTFT/TBT/TTLB/TPS metrics.",
    "BEDROCK-METRICS": "Amazon Bedrock runtime latency and token metrics.",
    "BEDROCK-OTPS": "Amazon Bedrock OTPS p50 and 80% alarm-threshold example.",
    "ANTHROPIC-THINKING": "Anthropic extended-thinking behavior.",
    "ANTHROPIC-CONTEXT": "Anthropic thinking tokens and context accounting.",
    "ANTHROPIC-BATCH": "Anthropic batch completion and expiry windows.",
    "LOCAL-LATENCY": "Inferock provisional default (pending external calibration).",
    "BLS-OOH": "BLS May 2024 software developer median annual wage.",
    "BLS-OEWS-2080": "BLS 2,080-hour annual wage conversion.",
    "BLS-ECEC": "BLS private-industry wage and benefit share.",
  },
} as const;

export const SLA_STANDARD_VERSION = SLA_DEFAULTS.standardVersion;
export const DEFAULT_TIME_VALUE_USD_PER_HOUR = SLA_DEFAULTS.timeValueRate.usdPerHour;
export const UNRECOGNIZED_STANDARD_LOSS_EVIDENCE_GRADE = "unrecognized_standard_loss";

export function selectDefaultLatencySegment(event: CanonicalEventV1): LatencySegmentSelection {
  const interactionClass = latencyInteractionClass(event);
  const reasoningClass = latencyReasoningClass(event);
  const segmentId = `${interactionClass}_${reasoningClass}` as LatencySegmentId;
  const segment = SLA_DEFAULTS.latencySegments[segmentId];
  return {
    segmentId,
    interactionClass,
    reasoningClass,
    label: segment.label,
    selectionReason: latencySelectionReason(event, interactionClass, reasoningClass),
  };
}

export function evaluateDefaultLatency(event: CanonicalEventV1): LatencyDefaultEvaluation {
  const segment = selectDefaultLatencySegment(event);
  const thresholds = SLA_DEFAULTS.latencySegments[segment.segmentId].thresholds;
  const outputTokens = event.usage.output;
  const observedLatency = observedDefaultLatency(event);
  const observedTotalMs = observedLatency.totalMs;
  const firstResultMs = firstResultMsForEvent(event);
  const outputTokensPerSecond = outputTokens > 0 && observedTotalMs > 0
    ? outputTokens / (observedTotalMs / 1000)
    : null;
  const acceptableTotalMs = thresholds.acceptableStartMs +
    outputTokens * thresholds.acceptableMsPerOutputToken;
  const goodTotalMs = thresholds.goodStartMs + outputTokens * thresholds.goodMsPerOutputToken;
  const excessMs = Math.max(0, observedTotalMs - acceptableTotalMs);
  const standardLossUsd = roundUsd(
    excessMs / MILLISECONDS_PER_HOUR * SLA_DEFAULTS.timeValueRate.usdPerHour,
  );

  return {
    exercised: Number.isFinite(observedTotalMs) && observedTotalMs > 0,
    segment,
    thresholds,
    observed: {
      ...observedLatency,
      firstResultMs,
      outputTokens,
      outputTokensPerSecond,
    },
    acceptableTotalMs,
    goodTotalMs,
    excessMs,
    standardLossUsd,
    metricGrades: {
      firstResult: firstResultMs === null
        ? "not_exercised"
        : latencyDurationGrade(firstResultMs, thresholds.goodStartMs, thresholds.acceptableStartMs),
      outputThroughput: outputTokensPerSecond === null
        ? "not_exercised"
        : latencyThroughputGrade(
          outputTokensPerSecond,
          thresholds.goodOutputTokensPerSecond,
          thresholds.acceptableOutputTokensPerSecond,
        ),
      total: latencyDurationGrade(observedTotalMs, goodTotalMs, acceptableTotalMs),
    },
    ...(Number.isFinite(observedTotalMs) && observedTotalMs > 0
      ? {}
      : { notExercisedLabel: SLA_DEFAULTS.renderCopy.latencyTimingMissing }),
  };
}

function observedDefaultLatency(event: CanonicalEventV1): LatencyDefaultObservedTiming {
  const timing = (event as EventWithTiming).timing;
  const gatewayTotalMs = finiteNonNegative(timing.monotonicElapsedMs) ??
    finiteNonNegative(event.timing.latencyMs) ??
    event.timing.latencyMs;
  const providerElapsedMs = finiteNonNegative(timing.providerMonotonicElapsedMs) ??
    finiteNonNegative(timing.providerElapsedMs) ??
    null;
  const gatewayOverheadMs = finiteNonNegative(timing.gatewayOverheadMs);
  const openRouterEvidenceFetchMs = openRouterEvidenceFetchMsForEvent(event);
  const nonProviderDiagnosticSegments: LatencyDiagnosticSegment[] = [
    ...(gatewayOverheadMs !== undefined
      ? [{ segmentId: "gateway_overhead" as const, elapsedMs: gatewayOverheadMs, providerAttributed: false as const }]
      : []),
    ...(openRouterEvidenceFetchMs !== null
      ? [{
          segmentId: "openrouter_endpoint_evidence_fetch" as const,
          elapsedMs: openRouterEvidenceFetchMs,
          providerAttributed: false as const,
        }]
      : []),
  ];
  const timingAttribution: LatencyDefaultTimingAttribution =
    providerElapsedMs !== null ? "provider_elapsed" : "gateway_total_elapsed";

  return {
    totalMs: providerElapsedMs ?? gatewayTotalMs,
    timingAttribution,
    clockLabel: timingAttribution === "provider_elapsed" ? "provider-clock" : "gateway-clock",
    gatewayTotalMs,
    providerElapsedMs,
    gatewayOverheadMs: gatewayOverheadMs ?? null,
    openRouterEvidenceFetchMs,
    nonProviderDiagnosticSegments,
  };
}

function finiteNonNegative(value: unknown): number | undefined {
  return typeof value === "number" && Number.isFinite(value) && value >= 0 ? value : undefined;
}

function openRouterEvidenceFetchMsForEvent(event: CanonicalEventV1): number | null {
  const withStopDetails = event as CanonicalEventV1 & {
    readonly response: CanonicalEventV1["response"] & {
      readonly stopDetails?: Record<string, unknown>;
    };
  };
  const stopDetails = withStopDetails.response.stopDetails;
  const openRouter = isRecord(stopDetails?.openRouter) ? stopDetails.openRouter : undefined;
  return finiteNonNegative(openRouter?.endpointEvidenceFetchMs) ?? null;
}

function latencyInteractionClass(event: CanonicalEventV1): LatencyInteractionClass {
  const generation = (event as EventWithGeneration).request.generation;
  if (generation?.stream === true || hasPositiveStreamTimingEvidence(event)) {
    return "interactive_streaming";
  }
  return event.request.workloadClass === "batch" ? "batch" : "interactive_streaming";
}

function latencyReasoningClass(event: CanonicalEventV1): LatencyReasoningClass {
  if (usageCategoriesShowReasoning(event)) return "reasoning";

  const generation = (event as EventWithGeneration).request.generation;
  if (isRecord(generation?.reasoning) || isRecord(generation?.thinking)) return "reasoning";
  if (typeof generation?.reasoningEffort === "string") return "reasoning";
  if (typeof generation?.reasoning_effort === "string") return "reasoning";
  const model = event.request.model.toLowerCase();
  if (model.startsWith("o") && /^o\d(?:-|$)/.test(model)) {
    return "reasoning";
  }
  if (model.includes("reasoning")) return "reasoning";
  return "non_reasoning";
}

function latencySelectionReason(
  event: CanonicalEventV1,
  interactionClass: LatencyInteractionClass,
  reasoningClass: LatencyReasoningClass,
): string {
  const interactionReason = interactionClass === "batch"
    ? "batch selected from request workloadClass=batch"
    : hasPositiveStreamTimingEvidence(event)
      ? "interactive streaming selected from captured stream timing"
      : "interactive streaming inferred from default live bench traffic";
  const reasoningReason = reasoningClass === "reasoning"
    ? "reasoning selected from reasoning/thinking evidence"
    : "non-reasoning selected because no reasoning/thinking evidence was captured";
  return `${interactionReason}; ${reasoningReason}`;
}

function firstResultMsForEvent(event: CanonicalEventV1): number | null {
  const timing = (event as EventWithTiming).timing;
  return firstFiniteNumber(
    timing.timeToFirstContentDeltaMs,
    timing.timeToFirstTokenMs,
    timing.timeToFirstByteMs,
    timing.timeToFirstEventMs,
  );
}

function hasPositiveStreamTimingEvidence(event: CanonicalEventV1): boolean {
  const timing = (event as EventWithTiming).timing;
  return Boolean(
    (typeof timing.chunkCount === "number" && timing.chunkCount > 0) ||
      timing.firstEventAt ||
      timing.firstContentDeltaAt ||
      timing.lastChunkAt,
  );
}

function usageCategoriesShowReasoning(event: CanonicalEventV1): boolean {
  const categories = (event.usage as Record<string, unknown>).categories;
  if (!Array.isArray(categories)) return false;

  return categories.some((category) => {
    if (!category || typeof category !== "object") return false;
    const record = category as Record<string, unknown>;
    const tokens = typeof record.tokens === "number" ? record.tokens : 0;
    const categoryName = typeof record.category === "string" ? record.category : "";
    const sourceField = typeof record.sourceField === "string" ? record.sourceField : "";
    return tokens > 0 && (isReasoningCategory(categoryName) || isReasoningCategory(sourceField));
  });
}

function isReasoningCategory(value: string): boolean {
  const normalized = value.toLowerCase();
  return normalized.includes("reasoning") ||
    normalized.includes("thinking") ||
    normalized.includes("hidden_output") ||
    normalized.includes("output_hidden");
}

function latencyDurationGrade(
  observedMs: number,
  goodMs: number,
  acceptableMs: number,
): LatencyMetricGrade {
  if (observedMs <= goodMs) return "good";
  if (observedMs <= acceptableMs) return "degraded";
  return "loss";
}

function latencyThroughputGrade(
  observedTokensPerSecond: number,
  goodTokensPerSecond: number,
  acceptableTokensPerSecond: number,
): LatencyMetricGrade {
  if (observedTokensPerSecond >= goodTokensPerSecond) return "good";
  if (observedTokensPerSecond >= acceptableTokensPerSecond) return "degraded";
  return "loss";
}

function firstFiniteNumber(...values: readonly unknown[]): number | null {
  for (const value of values) {
    if (typeof value === "number" && Number.isFinite(value) && value >= 0) return value;
  }
  return null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function roundUsd(value: number): number {
  return Math.round(value * 1_000_000) / 1_000_000;
}
