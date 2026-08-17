# Changelog

Use this file to tie any public receipt claim to the standard version and rule set that produced it. Changelog entries are the public brake against silent rule edits.

| Need | Read |
| --- | --- |
| Nominal Light rebuild, 0.2.4 package provenance, and measured-asset refresh | [v0.2.4 - 2026-08-05](#v024---2026-08-05) |
| SPDX identifier correction, FSL wording sweep, display fixes, and release gates | [v0.2.3 - 2026-07-21](#v023---2026-07-21) |
| Local dashboard token now gated behind the CLI-issued URL token | [v0.2.2 - 2026-07-20](#v022---2026-07-20) |
| License text, refusal regex tightening, and measurement-honesty context | [v0.2.1 - 2026-07-19](#v021---2026-07-19) |
| Local security hardening and packaging guardrail | [v0.2.0 - 2026-07-19](#v020---2026-07-19) |
| Money-loss clamp to observed spend | [v0.1.11 - 2026-07-18](#v0111---2026-07-18) |
| Bill-bounded headline and exposure split | [v0.1.10 - 2026-07-10](#v0110---2026-07-10) |
| As-built provider-plane documentation correction | [v0.1.8 - 2026-07-08](#v018---2026-07-08) |
| Current time-loss and receipt-ledger changes | [v0.1.6 - 2026-07-05](#v016---2026-07-05) |
| Initial public draft scope | [v0.1.0 - 2026-07-02](#v010---2026-07-02) |

## v0.2.4 - 2026-08-05

Presentation and provenance:

- Rebuilt the public dashboard, receipt, projection hero pair, and mechanism diagram in the Nominal Light presentation while preserving the distinction between measured-real and labeled-illustrative data.
- Re-captured the two measured-real assets from the SHA-verified `benchec36-0.2.4-20260805` sanitized cumulative store and published their exact capture hashes, dimensions, masking checks, and agent/conductor inspection state without implying human approval.
- Published the current 1,303-row cumulative run-card addendum and retained the 1,268-row run15 card as an explicitly superseded historical component snapshot.
- Post-release documentation distinguishes package 0.2.4 from Standard v0.2.1, corrects the old 565 run15 transcription to the reconciled 564 findings, and keeps the README coverage example renderer-checked against the 13-surface contract.

Package provenance:

- The initial `@inferock/measure` 0.2.4 RC was a manifest-only version bump with no grading-source change from 0.2.3. The Nominal Light captures were therefore rendered by `inferock-bench` 0.2.4 with the then-registry-pinned `@inferock/measure` 0.2.3 engine, as their immutable asset provenance records state.
- The final 0.2.4 release repins `inferock-bench` to the co-released `@inferock/measure` 0.2.4 package. K3 grading changes made after the capture are listed in this entry rather than being retroactively attributed to the measured images.
- NOTICE generation now resolves the frozen public lockfile's production closure separately for `inferock-bench` and `@inferock/measure`; tarball-content parity fails if any generated package NOTICE is stale.
- Post-release documentation now links a [historical package license advisory](../docs/historical-license-advisory.md). It records incomplete license files and legacy metadata in earlier immutable npm tarballs and recommends upgrading; it does not change Standard v0.2.1 or retroactively alter those releases.
- The [package release provenance ledger](../docs/release-provenance.md) records every npm integrity prefix, valid or missing public anchor, verified parity/rebuild result, and the 0.2.4 squash/tag-movement checkability limit.

Grading changes:

- Tightened refusal credit candidacy to require an observed positive charge that violates a documented no-charge rule. Provider-native mid-stream and content-filter refusals without that combined evidence keep the Inferock-standard unrecognized whole-call floor and provider-recognized `$0`.
- Removed billed usage from Anthropic crosscheck calibration, anchored per-model overhead and residual tolerance to the pinned local estimator, capped learned tolerance at 16 tokens, and documented the remaining provider-assisted/local-tokenizer bias limit.
- Emitted receipts now cite The Inferock Standard `v0.2.1`, this changelog entry, and the separate SLA-defaults version; the maintained SLA-defaults view now carries the implementation's exact evidence-grade label.
- Canonical request evidence and normalized body hashes now use the provider-visible post-compatibility body; public docs enumerate the OpenAI, Anthropic, Gemini, and OpenRouter rewrites.

## v0.2.3 - 2026-07-21

Updated:

- Corrected the FSL SPDX identifier reference from `FSL-1.1-Apache-2.0` to the LICENSE's own `FSL-1.1-ALv2`.
- Swept FSL wording so FSL-licensed code is described as source-available under FSL-1.1, not OSI open source.
- Batch A truth fixes: latency evidence now reports the honest `coldStartExcluded` value, `SERVED_MODEL_MISMATCH` carries the public launch-safe posture, internal path comments were stripped from public surfaces, and the npm README includes the conflict-of-interest disclosure.
- Batch B display fixes: the projection hero now shows the organic recognized portion with a penny-exact largest-remainder display partition, and `CACHE_RATE_ANOMALY` action cards route by signal type.
- Batch C release gates: checks now cover tarball-contents parity, adversarial dimension doc parity, render-state freshness, and docs-command smoke.

## v0.2.2 - 2026-07-20

`@inferock/measure` 0.2.2 is a lockstep co-release with no code changes; the
security fix below is entirely in `inferock-bench`.

Security:

- The local dashboard page (`GET /`) now requires the one-time token that `inferock-bench start` prints in its `Dashboard:` URL (`?token=...`) before it renders the dashboard or embeds the local management authorization token. A bare unauthenticated request to the dashboard root returns a minimal shell without that token. Previously the dashboard root served the token to any local request, which could then be replayed against `/api/key` (full local bench-key reveal) and `/api/setup` (provider-key overwrite). The token is carried for the session in an HttpOnly, same-origin cookie after the first tokened load.
- Documented, rather than newly enforced, two remaining local-boundary limits so the threat model and key-handling pages match shipped behavior: the read-only local endpoints (`/api/summary`, `/api/rows`, `/api/calls`, `/api/receipt`, and the coverage-test read routes) are same-origin-gated but not credential-gated; and a real-agent run is not sandboxed from the local filesystem — the ephemeral bench key limits what the proxy hands the agent process, not what that process can read as your OS user.

## v0.2.1 - 2026-07-19

Updated:

- Replaced the short `apps/inferock-bench/LICENSE` pointer with the full Functional Source License 1.1 text for the app, keeping the FSL-1.1-Apache-2.0 SPDX identifier.
- Tightened regex refusal detection to reduce false positives from quoted examples, translation/explanation text, code string literals, and ordinary "I cannot ..." statements that are not answer refusals. Provider-native refusal evidence and classifier verdict handling are unchanged.
- Recorded the README "Why this exists" section and `MEASUREMENT-PHILOSOPHY.md` measurement-honesty addition in this release line. The distinction between observations and interpretations remains explicit, and detector-limit language stays truthful.

## v0.2.0 - 2026-07-19

Security:

- Local dashboard management endpoints are now protected by same-origin dashboard authorization or the local bench key. A bare unauthenticated `GET /api/key` no longer reveals the full local bench key.
- `inferock-bench start` refuses non-loopback hosts by default, including values supplied through `INFEROCK_BENCH_HOST`. Binding to a network-reachable host now requires `--allow-external-host` and prints a warning that the local proxy and management APIs become reachable from other machines that can connect to that host.
- New and touched local run artifacts are written owner-only where the benchmark creates them: `0600` files and `0700` directories for event logs, receipts, share cards, conformance outputs, local agent workspaces, coverage baselines, and related run outputs. Existing files keep their previous permissions until rewritten or touched.

Packaging:

- Added a public packaging guardrail that rebuilds package `dist` output, regenerates the public export, and fails if the exported package output or `npm pack` contents drift from the fresh build.

## v0.1.11 - 2026-07-18

Updated:

- Clamp money-loss to observed spend per-call and in aggregate; add invariant regression test.

## v0.1.10 - 2026-07-10

Updated:

- Made the receipt headline spend-anchored and bill-bounded: `spent $X · money loss $Y · time loss Z · invoice-check exposure $E`.
- Added `invoice-check exposure` as a fourth headline element in bench receipt/dashboard/share-card renders, including `$0.00` when no invoice-check exposure is present. This changes presentation only; exposure stays outside money loss, recognition gap, and the percent-of-spend line.
- Added the secondary presentation line `money loss = X.X% of observed spend` to bench receipt/dashboard/share-card renders, with small-denominator annotation; this changes presentation only, not loss rules.
- Moved `CACHE_DISCOUNT_AT_RISK` out of money-native standard-loss and recognition gap into a separately labeled invoice-check exposure detail line: `cache discount at risk — verify your invoice: $X`.
- Preserved the cache-discount signal, evidence, and per-row wording so the invoice-verification trail remains visible.

Rationale:

- Headline money loss must fit within observed provider spend for the run. Counterfactual or verify-against-invoice amounts are useful evidence, but summing them into standard-loss made the headline less credible.

## v0.1.8 - 2026-07-08

Updated:

- Editorial as-built provider-scope documentation: public bench support includes OpenAI, Anthropic, Gemini, and pinned OpenRouter OpenAI-compatible traffic. OpenRouter measurement remains endpoint-evidence-gated; this changelog entry does not change receipt math or signal rules.

## v0.1.6 - 2026-07-05

Updated:

- Made latency and downtime time-primary measurements while preserving editable dollar translations as secondary context.
- Required separate money and time headlines in receipts and reports; dollars and time must never be summed.
- Added the clustered organic downtime method: retry collapse to logical operations, at least two provider-owned failures, rolling five-minute provider-fault-rate threshold, first-to-last failure floor duration, last-good to first-good uncertainty envelope, sparse-traffic grade lowering, ambiguous-transport exclusion, and status-feed corroboration only.
- Bumped receipt schema to v2 with backward compatibility for stored v1 receipts.
- Added provider-recognition lines for latency and downtime.

## v0.1.0 - 2026-07-02

Initial draft of The Inferock Standard.

Added:

- Versioned standard definitions, failure taxonomy, evidence postures, liability attribution, dual ledgers, recognition gap, denominator rules, and time-loss rules.
- Canonical event v1 and v2 schema documentation based on `packages/measure/src/canonical-event.ts`.
- Public launch-safe signal semantics based on `packages/measure/src/types.ts` and detector implementations in `packages/measure/src/`.
- Provider Disclosure Requirements annex based on the public exported disclosure-requirements view of the maintained measurement-data-integrity source record.
- Static examples labeled as spec fixtures, not measured claims.
- CC-BY-4.0 license text for `spec/`.

## What to read next

- [The Inferock Standard](standard.md) for the current rulebook.
- [Public Signal Semantics](signals.md) for launch-safe signal scope.
- [SLA defaults](sla-defaults.md) for the generated default threshold and time-value view.
