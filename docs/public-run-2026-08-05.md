# Public run card addendum: 2026-08-05

This is the current sanitized cumulative run card for the real-traffic visuals. It adds the 35 measured calls deposited after the 2026-07-10 run15 snapshot; it does not rewrite that historical component card or claim an industry incidence rate.

- Run id: `benchec36-0.2.4-20260805`.
- Grading package used for this card: `inferock-bench` 0.2.4 with registry-pinned `@inferock/measure` 0.2.3.
- Run-card freshness: current-public-run-card; grading version: `inferock-bench` 0.2.4.
- Data date: 2026-08-05.
- Run type: maintainer-owned development-key traffic, issue-weighted rather than randomly sampled.
- Provider scope: OpenAI, Anthropic, Gemini Developer API, and pinned OpenRouter endpoints.
- Coverage debt: 12 of 13 surfaces watched; one surface was not exercised.

## Current Cumulative Ledger

The 2026-08-05 Nominal Light receipt is the one current cumulative ledger:

| Receipt field | Current value |
| --- | ---: |
| Calls | `1,303` |
| Failure signals | `598` |
| Provider spend observed | `$8.43` |
| Bill-bounded money loss | `$0.03` (`0.3%` of observed spend) |
| Estimated recoverable | `$0.01` |
| Recognition gap | `$0.02` |
| Time loss | `~2.9 min` |
| Time translation | `≈ $4.42` at the labeled SLA-defaults time-value assumption |
| Invoice-check exposure | `$18.88` |
| Surfaces watched | `12/13` |

Failure signals are receipt findings rather than unique calls. Invoice-check exposure remains separate from bill-bounded money loss and recognition gap. Rounded public values above are transcribed from the SHA-verified product receipt; the sanitized event store needed to reproduce more precise values is retained outside the public tree.

## Reconciliation

| Component | Event rows | Reconciliation note |
| --- | ---: | --- |
| Cumulative store through the run15 snapshot | 1,268 | Reconciled in the [2026-07-10 historical component card](public-run-2026-07-10.md#cumulative-store-reconciliation). |
| 2026-08-05 measured increment | 35 | New rows in the `benchec36-0.2.4-20260805` sanitized deposit. |
| Current cumulative store | 1,303 | `1,268 + 35 = 1,303`; the retained `events.jsonl` contains exactly 1,303 rows. |

- Sanitized store archive hash: `sha256:481c1d69065e69721723d5a97377f4a7bc41ef20fa17db75ce96fdd64ac0669d` (`inferock-store-sanitized.tgz`; retained maintainer component path `components/benchec36-0.2.4-20260805/`).
- Extracted event-log hash: `sha256:12dee0d403ac19fc5881b7e7ceed709985393af3c96977f65198193668d224fe` (`events.jsonl`, exactly 1,303 JSONL rows).
- Public Nominal Light receipt capture hash: `sha256:3bcb06de52bc56aed480713a707886722501fe5385269244cc76dc1e69f30dbf` (`assets/receipt-real-traffic.png`, 394,000 bytes).
- Public Nominal Light dashboard capture hash: `sha256:f7e3beebb2e3123b9e0e7bbc9a3ec17bc4e440030b807343e87022da428b7ada` (`assets/dashboard-real-traffic.png`, 406,155 bytes).

## Task Mix And Provider Aggregates

The retained cumulative store covers the four provider planes listed above. The public release evidence records the cumulative denominator, aggregate receipt, exact store/event hashes, and the detailed 1,161-row run15 task/provider tables. It does **not** contain a separately reproducible task or per-provider count/spend breakdown for the 35-row increment. This card therefore does not invent one: use the [run15 component card](public-run-2026-07-10.md#task-mix) for the published task/provider table and treat the 35-row increment as aggregate-only public evidence.

This is a limitation of the sanitized public evidence bundle, not a claim that the increment was provider-balanced or representative. Raw event logs can contain response content, tool schemas, provider identifiers, timing, selected headers, and detector evidence; do not post them.

## Capture Provenance

Both current images were rendered from the same SHA-verified 1,303-row store through the actual 0.2.4 Nominal Light dashboard. The exact capture procedure, dimensions, masking checks, public hash evidence, and agent/conductor inspection for these two measured assets are recorded in [`assets/PROVENANCE.md`](../assets/PROVENANCE.md). That inspection is not labeled human approval; no named human approval is recorded for the measured pair or the illustrative assets.

## What This Card Does Not Claim

- It is not a provider ranking or an independent customer audit.
- It is not a random sample and does not estimate population failure incidence.
- It does not make the unpublished sanitized store downloadable.
- It does not turn invoice-check exposure into booked money loss.
- It does not supply a task/provider split that the published evidence cannot verify.
