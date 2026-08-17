# Asset Provenance

No assets in this folder may be mocked. Every number-bearing screenshot, hosted sample report, and receipt image must be generated through the real `inferock-bench` pipeline from either real measured traffic or explicitly labeled illustrative data with a documented basis.

Real proof assets still require real normal traffic. Illustrative number renders are allowed only when the data payload carries the illustrative marker, the image and README caption clearly label the render as illustrative, and a basis page documents the calibration.

Masking verification lives in [PROVENANCE.md](./PROVENANCE.md). No image or GIF ships without a provenance entry and an accepted pending or completed `masked-verified` state; publish enforcement requires completed masking verification. Automated checks, agent/conductor inspection, and named human approval are recorded separately, and no lane identity is treated as a human.

Read this before adding or replacing a visual. The rule is simple: product proof assets come from real normal traffic; explanatory diagrams must label themselves as illustrative.

| Asset type | Public requirement |
| --- | --- |
| Real proof screenshot, GIF, receipt image, hosted sample report | Real normal traffic, masking verification, provenance entry, asset scan. |
| Illustrative number render | Real pipeline snapshot from labeled synthetic data, basis page, masking verification, provenance entry, asset scan. |
| Explanatory SVG diagram | No measured-data presentation unless it is explicitly sourced; label illustrative when it is not measured. |
| Future capture request | Queue the spec until a real run can produce it. |

## Illustrative mechanism, restyled 2026-08-04

- `silent-overcharge-anatomy.svg` - code-native explanatory mechanism diagram, not measured data. It uses the Nominal Light palette and carries "illustrative mechanism — not measured data" inside the asset and README caption.

## Current captures

- `projection-hero.png` and `projection-hero-narrow.png` (captured 2026-08-04) - 2x-DPR Playwright screenshots of the actual 0.2.4 Nominal Light receipt, populated by the illustrative scenario through `summarizeBenchEvents`. They are the README lead pair and carry both the yellow banner and receipt-title disclosure.
- `dashboard-real-traffic.png` (captured 2026-08-05) - 2x-DPR Playwright screenshot of the actual 0.2.4 Nominal Light dashboard, loaded directly from the fresh 1,303-row sanitized cumulative store after the previous-results view settled and clipped at the previous-results ledger section boundary.
- `receipt-real-traffic.png` (captured 2026-08-05) - focused 2x-DPR Playwright screenshot of the same actual 0.2.4 Nominal Light dashboard DOM and fresh measured store; it is the shipped product receipt, not a parallel terminal-style or hand-mocked rendering.
- Projection result: `$124,863.47/mo` example spend, `$5,708.25` money loss, `~27.7 min` time loss, `$3,404.91` invoice-check exposure, `$4,564.14` estimated recoverable, and `$1,144.11` displayed recognition gap. This is illustrative, not a measured run, not a guarantee, and not a bill audit; see [Projection basis](../docs/projection-basis.md).
- Traffic: 1,303 measured calls routed through `inferock-bench` from 2026-07-09 through 2026-08-05 across OpenAI, Anthropic, Gemini Developer API, and pinned OpenRouter endpoints, using maintainer-owned development provider keys; key values were never committed.
- Result: the rendered receipt shows 598 failure signals, provider spend observed `$8.43`, bill-bounded money loss `$0.03` (`0.3%` of observed spend), estimated recoverable `$0.01`, recognition gap `$0.02`, time loss `~2.9 min`, invoice-check exposure `$18.88`, and 12/13 surfaces watched. Failures/signals are receipt findings rather than unique calls, and invoice-check exposure stays separate from money loss.
- Automated pixel/masking checks and agent inspection passed for every asset. Agent/conductor native-resolution inspection of the two measured assets, `dashboard-real-traffic.png` and `receipt-real-traffic.png`, included cross-view reconciliation. No named human approval is recorded for any current asset; the evidence types and public hash checks are explicit in PROVENANCE.md. No local bench-key or provider-key value is visible in the inspected measured assets.
- No mocked rows, no manufactured failures, no adversarial prompts, no forced truncation, no tiny token caps.

## Terminal GIF

- Length: <=30 seconds.
- Source: real normal sample-app traffic routed through localhost.
- Must show: `npx inferock-bench`, SDK/framework base-URL setup, `first call measured ✓`, and a live report generated from real measured calls.
- Must not show: fake terminal output, seeded failures, fabricated dollar figures, prompts, raw responses, keys, raw traces, or identifiers.
- Watched-clean zero is valid: `$0.00 measured N calls, 0 failures`, with spent, bill-bounded money loss, time loss, invoice-check exposure, provider-recognized, and bill-bounded recognition-gap shown separately. A real priced failure must still show bill-bounded money loss when it is tied to observed spend or charge evidence.

## Receipt PNG

- Style: the actual version-stamped Nominal Light product receipt, never a parallel hand-mocked or terminal-only design.
- Hierarchy: Deviation Wedge, billed trace, money loss, recoverable, not recognized yet, then the reconciled receipt ledger.
- Detail rows: money loss, estimated recoverable, recognition gap, duration loss, invoice-check exposure, watched surfaces, time arithmetic, provider spend, calls, and failure signals.
- Watermark: include `github.com/inferock/inferock-bench` fully inside the crop.
- Source: the real dashboard DOM populated from real measured traffic by the maintainer-only upstream dashboard-capture lane. Its source is published for audit, but its command and retained input store are intentionally absent from the public package surface.
- Must not rank providers or imply that every signal fires in a quick demo.

## Real-Data Generation Rule

Use `TODO-REAL-ASSET` placeholders until a real asset is recorded. If real normal traffic produces no measured failures, publish watched-clean/provider-recognized `$0` explicitly instead of forcing a failure; do not label a real priced failure as zero loss.

## What to read next

- [PROVENANCE.md](./PROVENANCE.md) for the current asset-by-asset manifest.
- [Current public run card addendum: 2026-08-05](../docs/public-run-2026-08-05.md) for the 1,303-row cumulative ledger behind the current real-traffic visuals.
- [Historical component card: 2026-07-10](../docs/public-run-2026-07-10.md) for the run15 task/provider breakdown and superseded 1,268-row snapshot.
- [Public run card: 2026-07-09](../docs/public-run-2026-07-09.md) for the first 0.1.10 public component in the cumulative receipt.
- Approved visual ideas that still need real traffic stay queued until a real run can produce them.
