# Projection Basis

This page documents the illustrative scenario shown in the hero receipt. It is not a customer account measurement, guarantee, or bill audit.

## Forward Chain

- Fixed user-chosen input premise: $124,863.47/mo example spend.
- Scenario call count chosen before aggregation: 2,743 total example calls = 156 billing-error calls + 97 latency calls + 61 cache-read exposure calls + 2,429 normal traffic calls.
- The billing-error, latency, and cache-read exposure calls are generated first from fixed formulas. Their money loss, time loss, and invoice-check exposure outputs are then accepted as pipeline aggregates.
- Normal traffic calls are the only balancing class. They consume the remaining spend so the receipt title matches the fixed spend premise; they do not carry loss or exposure signals.
- No parameter is adjusted toward a loss, time, or exposure output after the real bench pipeline aggregates the scenario.

## Scenario Output

- Title-line spend scale: $124,863.47/mo.
- Example calls: 2,743. Real customer calls measured by this scenario: 0.
- Money loss: $5,708.25 aggregated from 156 cache charge-observation example calls.
- Estimated recoverable money: $4,564.14; money recognition gap: $1,144.11.
- Time loss: 27m40s (~27.7 min) aggregated from 97 latency example calls.
- Invoice-check exposure: $3,404.91 aggregated from 61 cache-read example calls.
- Surfaces watched: 4/12; this is the bench coverage summary for this example event set.
- Approx at your rate: $42.43 from 27m40s at the local default `$92/hr` time-value assumption.

## Money-Loss Calibration

- External audit anchor: public reports cite roughly $1,700,000.00 in overcharges across $34,000,000.00 of reviewed AI spend.
- Derived class-of-spend incidence: $1,700,000.00 / $34,000,000.00 = 5.0%.
- Forward scenario class: 156 cache-creation invoice rows use cache-write token counts `12,400,000 + ((i * 317,111) mod 4,700,000) + ((i mod 6) * 53,219)` and overcharge multipliers `44.5% + (((i * 17) mod 9) * 1.1pp) + ((i mod 4) * 0.27pp)`, plus a small invoice-line surcharge.
- Pipeline result: $5,708.25 / $124,863.47 = 4.572%, inside the external-audit 5% class.
- Estimated recoverable calibration: the cited audit reports roughly 80% credited when customers disputed; 156 x 80% = 124.8, rounded to 125 provider-recognized billing-error rows.
- Estimated recoverable shape: those 125 rows set `dashboardEligible: true` on their observed invoice charge inputs, so the pipeline books their own overcharge deltas as estimated recoverable. The remaining 31 billing-error rows stay `dashboardEligible: false`, so their deltas remain in the recognition gap.
- Display split rule: the receipt rounds the total first, then allocates residual cents to split components by largest fractional remainder, so $4,564.14 + $1,144.11 = $5,708.25. Raw stored values remain exact: provider-recognized 4564.141255; raw recognition gap 1144.107142.
- Pipeline path: synthetic cache-creation calls plus durable charge observations are fed to `summarizeBenchEvents`; the `CACHE_RATE_ANOMALY` row aggregates overcharge deltas. The total is not computed as spend times a rate in the renderer.

## Time-Loss Calibration

- No public AI billing audit rate for latency incidence was found. The scenario therefore states its own latency mix instead of claiming an external incidence rate.
- Anchor: public provider materials describe latency/throughput service targets, for example 99% above token-per-second floors and 5-minute interval latency calculations. The local bench default for interactive streaming non-reasoning calls is `10s + outputTokens * 23ms`.
- Forward scenario class: 97 successful latency calls use output tokens `110 + ((i * 37) mod 280)` and excess latency `7,900ms + ((i * 2,653) mod 17,200ms) + ((i mod 6) * 417ms)` above the local default.
- Pipeline path: 97 successful example calls exceed that local default by a total of 1,660,348ms. The receipt reports duration loss only; estimated recoverable time stays 0 because no first-party credit basis is configured.
- Time-value translation visible in the receipt: 1,660,348ms / 3,600,000ms per hour x $92/hr = $42.43.
- The $92/hr default comes from `SLA_DEFAULTS.timeValueRate`, whose source note references BLS software-developer wage data and BLS private-industry benefit share. It remains editable in the product.

## Invoice-Check Exposure Calibration

- Exposure is separate from money loss. It is the cache-discount / billing-interpretation class that says what to verify against an invoice, not what to add to standard-loss dollars.
- Forward scenario class: 61 cache-read calls use token counts `8,900,000 + ((i * 811,009) mod 6,700,000) + ((i mod 5) * 133,337)`.
- Cache-read token total: 756,646,910.
- Pricing basis from the code-backed registry: gpt-5.5 full input $5.00/M tokens and cache read $0.50/M tokens, delta $4.50/M.
- Pipeline path: 756,646,910 x $4.50/M = $3,404.91 via the native `CACHE_DISCOUNT_AT_RISK` exposure path.

## Honesty Guards

- Synthetic scenario calls are labeled as example calls/findings in the receipt render.
- Real customer calls measured by this scenario: 0.
- The required banner and receipt title carry the visible illustrative disclosure; downstream fields retain explicit Example labels.
- Competitor/provider names are omitted from the image; source names live here on the basis page.
- Renderer-mode contract: a shippable illustrative export must carry an explicit illustrative marker in the data payload, not only a UI relabel, so exported JSON cannot masquerade as measured data.

## Unsourced / Escalation Flags

- Latency incidence has no public audit-rate source. This is an explicit scenario assumption anchored to public throughput/SLA thresholds and Inferock's local SLA-default method, not an externally measured incidence claim.
- No customer-specific invoice evidence is present. Charge observations in this scenario are synthetic inputs used only to exercise the real bench aggregation path.

## Citations

- Business Wire, June 30, 2026: https://www.businesswire.com/news/home/20260630108235/en/Vaudit-Launches-TokenAudit-to-Recover-Millions-in-Enterprise-Token-Spend-Billing-Errors-From-Anthropic-OpenAI-and-AI-Providers
- TechStartups / The Information re-report, June 25, 2026: https://techstartups.com/2026/06/25/anthropic-and-openai-customers-overcharged-by-1-7m-in-billing-errors-startup-audit-finds/
- OpenAI Scale Tier: https://openai.com/api-scale-tier/
- Azure OpenAI Priority processing latency target: https://learn.microsoft.com/en-us/azure/ai-foundry/openai/concepts/priority-processing
- Google Gemini Online Inference SLA: https://cloud.google.com/vertex-ai/generative-ai/sla
- Amazon Bedrock service tiers: https://docs.aws.amazon.com/bedrock/latest/userguide/inference-profiles-service-tiers.html
- BLS Occupational Outlook Handbook, Software Developers: https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm
- BLS Employer Costs for Employee Compensation, March 2026 release (published June 12, 2026): https://www.bls.gov/news.release/ecec.htm
