# Asset Provenance Manifest

This manifest is the publish gate for README and launch assets. Every shipped image or GIF in this directory must have one entry with a human sign-off state:

```text
### `asset-file-name.ext`
- source: how the asset was captured or generated
- asset-masking: key panel hidden; no `ibl_`/`sk-` strings; no `/home/*`, `/Users/*`, or `ec2-user`; `~/.inferock-bench` rendered instead; watermark is `github.com/inferock/inferock-bench`
- masked-verified: YYYY-MM-DD by <human name or handle> OR PENDING user sign-off YYYY-MM-DD OR PENDING maintainer OR pending conductor inspection at merge
```

`masked-verified: NO ...` is blocking. A pending state is valid for build handoff; publish enforcement requires the conductor's separate human review to complete it.

| If the asset is | Required proof |
| --- | --- |
| Screenshot, GIF, or receipt PNG | Real pipeline, data class, source SHA, timestamps, masking notes, and sign-off state. |
| Illustrative number render | Illustrative payload marker, banner/title disclosure, basis page, real pipeline, and sign-off state. |
| Illustrative diagram | Visible illustrative label, source/palette provenance, masking notes, and sign-off state. |

## Current Assets

### `projection-hero.png`

- public-run-id: not applicable; this is an illustrative synthetic scenario, not measured customer or maintainer traffic.
- data-class: illustrative; the scenario payload carries the illustrative marker before rendering.
- package-version: `inferock-bench` 0.2.4 renderer with registry-pinned `@inferock/measure` 0.2.3 grading. The measure 0.2.4 manifest bump is publish-staged with no grading-source change, following the documented two-step registry-pin order.
- renderer-source-sha: `89d1d43638faab742b47e7031e73669facd59e04`.
- produced-at: 2026-08-05T11:36:28Z.
- data-date: 2026-08-04 (illustrative scenario generated during capture)
- capture-date: 2026-08-05
- source: Playwright screenshot of the real local Nominal Light dashboard populated by `apps/inferock-bench/scripts/capture-projection-hero.ts` under Node 22.23.1. The script writes synthetic charge observations, passes all example events through `summarizeBenchEvents`, renders the normal receipt DOM, asserts the displayed family, and captures `#doneStage`. No number is typed into image pixels.
- scenario-summary: fixed input premise `$124,863.47/mo`; pipeline output `$5,708.25` money loss (`4.6%`), `~27.7 min` time loss, `$3,404.91` invoice-check exposure, `$4,564.14` estimated recoverable, and `$1,144.11` recognition gap. It contains 2,743 example calls, 314 findings, 4/12 surfaces watched, 125 of 156 billing-error rows calibrated from the cited ~80% credited-when-disputed anchor, and 0 real customer calls measured.
- capture-hash: `sha256:26d0eea939c217b31e9a2f0139283a632e88770847cf60b3bd04b05bfc894345` (`projection-hero.png`, 552,724 bytes).
- asset-dimensions: 2304 x 3640 PNG (IHDR verified).
- asset-masking: no key panel, keys, or host-user paths; visible disclosure appears in the yellow banner and receipt title.
- masking-check: build-lane pixel inspection confirmed disclosure, basis/newest-run links, complete value family, loss-only red, amber-only unverifiable values, and no key/path shapes. The mechanical hue scan passed.
- human-sign-off: pending conductor review; review is a separate release-train leg.
- masked-verified: 2026-08-05 by 14th-primary visual sign-off (native-res re-crop pass; relayed durable row 11:42:27Z)

### `projection-hero-narrow.png`

- public-run-id: not applicable; mobile capture of the same illustrative scenario as `projection-hero.png`.
- data-class: illustrative; the scenario payload carries the illustrative marker before rendering.
- package-version: `inferock-bench` 0.2.4 renderer with registry-pinned `@inferock/measure` 0.2.3 grading; same two-step publish note as the desktop hero.
- renderer-source-sha: `89d1d43638faab742b47e7031e73669facd59e04`.
- produced-at: 2026-08-05T11:36:28Z.
- data-date: 2026-08-04 (illustrative scenario generated during capture)
- capture-date: 2026-08-05
- source: same real-pipeline invocation as the desktop hero, using a 390 x 3600 viewport at 2x DPR. The product DOM supplies the responsive chart, single-column stat band, stacked actions, and banner/title disclosure.
- scenario-summary: `$124,863.47/mo` example spend, `$5,708.25` money loss, `~27.7 min` time loss, `$3,404.91` invoice-check exposure, `$4,564.14` estimated recoverable, `$1,144.11` recognition gap, 2,743 calls, 314 findings, 4/12 surfaces, and 0 real customer calls measured.
- capture-hash: `sha256:ff492dfbe3bb9b012795389b1c0d737815200adfe82805f0730a38f424c4671a` (`projection-hero-narrow.png`, 654,191 bytes).
- asset-dimensions: 780 x 7000 PNG (IHDR verified).
- asset-masking: no key panel, keys, or host-user paths; visible disclosure appears in the yellow banner and receipt title.
- masking-check: resnap-lane original-resolution title crop confirmed the only wrap is after `example -`; `$124,863.47/mo spend` remains on one line with no horizontal overflow. The mechanical hue scan passed; full masking sign-off remains pending.
- human-sign-off: pending conductor review; review is a separate release-train leg.
- masked-verified: 2026-08-05 by 14th-primary visual sign-off (native-res re-crop pass; relayed durable row 11:42:27Z)

### `dashboard-real-traffic.png`

- public-run-id: `benchec36-0.2.4-20260805` (fresh sanitized cumulative-store deposit).
- data-class: measured real normal traffic; no synthetic rows or manufactured failures.
- package-version: `inferock-bench` 0.2.4 Nominal Light renderer with registry-pinned `@inferock/measure` 0.2.3 grading.
- data-date: 2026-08-05 (newest measured event in the cumulative store; rendered period ending 2026-08-05)
- capture-date: 2026-08-05
- source: Playwright screenshot of the real local Nominal Light dashboard loaded directly from the SHA-verified sanitized store archive `components/benchec36-0.2.4-20260805/inferock-store-sanitized.tgz` (`sha256:481c1d69065e69721723d5a97377f4a7bc41ef20fa17db75ce96fdd64ac0669d`). Captured by `pnpm --filter inferock-bench capture:dashboard-real-traffic` after the previous-results view settled, at a 1280 x 1600 desktop viewport and 2x DPR; the section-boundary clip is `x=24`, `y=0`, CSS `w=1232`, CSS `h=1448`, ending after the previous-results ledger. The source store contains exactly 1,303 JSONL rows (`events.jsonl` `sha256:12dee0d403ac19fc5881b7e7ceed709985393af3c96977f65198193668d224fe`).
- traffic-summary: the rendered cumulative receipt shows 1,303 measured calls since 2026-07-09 across OpenAI, Anthropic, Gemini Developer API, and pinned OpenRouter endpoints; 598 failure signals; observed spend `$8.43`; bill-bounded money loss `$0.03` (`0.3%` of observed spend); estimated recoverable `$0.01`; recognition gap `$0.02`; time loss `~2.9 min`; approximate translation `≈ $4.42` at the labeled default time-value rate (not customer-confirmed; rate SSOT: packages/measure/src/sla-defaults.ts); invoice-check exposure `$18.88`; surfaces watched 12/13. Failures/signals are receipt findings rather than unique calls, and invoice-check exposure remains separate from booked money loss.
- capture-hash: `sha256:f7e3beebb2e3123b9e0e7bbc9a3ec17bc4e440030b807343e87022da428b7ada` (`dashboard-real-traffic.png`, 406,155 bytes).
- asset-dimensions: 2464 x 2896 PNG (IHDR verified).
- asset-masking: key panel hidden; no `ibl_`/`sk-` strings; no `/home/*`, `/Users/*`, or `ec2-user`; `~/.inferock-bench` rendered instead where paths appear; watermark is `github.com/inferock/inferock-bench`.
- masking-check: capture-time DOM guards confirmed the key panel is hidden and visible text contains zero bench/provider-key prefixes or host-user paths; original-resolution pixel inspection confirmed the 0.2.4 version stamp, one-line headline labels, aligned ledger dividers, section-boundary crop, complete watermark, and zero key/path shapes. `python3 scripts/ui-gates/hue-scan.py oss/public-root/assets/dashboard-real-traffic.png` returned CLEAN.
- masked-verified: 2026-08-05 by inferock-conductor (36th) native-res inspection, both assets, cross-view reconciliation checked

### `receipt-real-traffic.png`

- public-run-id: `benchec36-0.2.4-20260805` (fresh sanitized cumulative-store deposit).
- data-class: measured real normal traffic; no synthetic rows or manufactured failures.
- package-version: `inferock-bench` 0.2.4 Nominal Light renderer with registry-pinned `@inferock/measure` 0.2.3 grading.
- data-date: 2026-08-05 (newest measured event in the cumulative store; rendered period ending 2026-08-05)
- capture-date: 2026-08-05
- source: focused Playwright screenshot of the same real Nominal Light dashboard DOM and SHA-verified sanitized cumulative store used for `dashboard-real-traffic.png`; this is the product receipt, not a parallel terminal or hand-mocked design. Captured at 2x DPR with the focused section-boundary clip `x=56`, `y=72`, CSS `w=1168`, CSS `h=1376`. The input archive is `components/benchec36-0.2.4-20260805/inferock-store-sanitized.tgz` (`sha256:481c1d69065e69721723d5a97377f4a7bc41ef20fa17db75ce96fdd64ac0669d`), containing exactly 1,303 JSONL rows (`events.jsonl` `sha256:12dee0d403ac19fc5881b7e7ceed709985393af3c96977f65198193668d224fe`).
- traffic-summary: the rendered cumulative receipt shows 1,303 measured calls since 2026-07-09 across OpenAI, Anthropic, Gemini Developer API, and pinned OpenRouter endpoints; 598 failure signals; observed spend `$8.43`; bill-bounded money loss `$0.03` (`0.3%` of observed spend); estimated recoverable `$0.01`; recognition gap `$0.02`; time loss `~2.9 min`; approximate translation `≈ $4.42` at the labeled default time-value rate (not customer-confirmed; rate SSOT: packages/measure/src/sla-defaults.ts); invoice-check exposure `$18.88`; surfaces watched 12/13. Failures/signals are receipt findings rather than unique calls, and invoice-check exposure remains separate from booked money loss.
- capture-hash: `sha256:3bcb06de52bc56aed480713a707886722501fe5385269244cc76dc1e69f30dbf` (`receipt-real-traffic.png`, 394,000 bytes).
- asset-dimensions: 2336 x 2752 PNG (IHDR verified).
- asset-masking: key panel hidden; no `ibl_`/`sk-` strings; no `/home/*`, `/Users/*`, or `ec2-user`; `~/.inferock-bench` rendered instead; watermark is `github.com/inferock/inferock-bench`.
- masking-check: capture-time DOM guards confirmed the key panel is hidden and visible text contains zero bench/provider-key prefixes or host-user paths; original-resolution pixel inspection confirmed the 0.2.4 version stamp, one-line headline labels, aligned ledger dividers, focused section-boundary crop, complete watermark, and zero key/path shapes. `python3 scripts/ui-gates/hue-scan.py oss/public-root/assets/receipt-real-traffic.png` returned CLEAN.
- masked-verified: 2026-08-05 by inferock-conductor (36th) native-res inspection, both assets, cross-view reconciliation checked

### `silent-overcharge-anatomy.svg`

- public-run-id: not applicable; illustrative mechanism diagram, not measured data.
- data-class: illustrative mechanism; not a number-bearing measurement render.
- package-version: not generated by `inferock-bench`.
- asset-source-sha: `42324113b3ac785c31eaf23697c716bb17cf5334`.
- produced-at: 2026-08-04T23:56:31Z.
- source: code-native explanatory SVG using the Nominal Light paper/card/ink/loss/amber tokens. The diagram is labeled illustrative in the SVG and README caption; red is limited to the loss mechanism and amber to disclosure.
- traffic-summary: none; no measured values are presented.
- asset-dimensions: 1200 x 760 SVG vector asset.
- asset-masking: no key panel, key-shaped strings, host-user paths, or measured-data claim.
- masking-check: build-lane browser render and source palette inspection confirmed the visible illustrative banner, complete mechanism, Nominal-only palette, and no key/path strings.
- human-sign-off: pending conductor review; review is a separate release-train leg.
- masked-verified: 2026-08-05 by 14th-primary visual sign-off (native-res re-crop pass; relayed durable row 11:42:27Z)
