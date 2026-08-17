# Asset Provenance Manifest

This manifest is the publish gate for README and launch assets. It records automated evidence, agent inspection, and human approval as different facts. Every shipped image or GIF in this directory must have one entry with this shape:

```text
### `asset-file-name.ext`
- source: how the asset was captured or generated
- asset-masking: key panel hidden; no `ibl_`/`sk-` strings; no `/home/*`, `/Users/*`, or `ec2-user`; `~/.inferock-bench` rendered instead; watermark is `github.com/inferock/inferock-bench`
- automated-evidence: exact checks and immutable values
- agent-inspection: what was inspected, or not performed
- human-approval: named approval record, or not recorded
- masked-verified: YYYY-MM-DD by <evidence source> OR a supported pending state
```

`masked-verified` means the masking/provenance gate completed; it does **not** mean a human approved the asset. `masked-verified: NO ...` is blocking. A pending state is valid for build handoff, while publish enforcement requires completed masking verification. No orchestration lane, agent, or CI job is a human reviewer.

Publicly checkable evidence consists of the asset bytes, the sha256 values and dimensions below, and the public workflow's `test` job / `Verify published asset hashes` step in [`.github/workflows/ci.yml`](../.github/workflows/ci.yml). Private upstream CI additionally runs jobs named `oss-render-state-freshness`, `oss-asset-scan`, and `oss-published-hash-currency`; their names describe enforcement but their private run logs are not public evidence.

| If the asset is | Required proof |
| --- | --- |
| Screenshot, GIF, or receipt PNG | Real pipeline, data class, source SHA, timestamps, masking notes, evidence, inspection, and approval state. |
| Illustrative number render | Illustrative payload marker, banner/title disclosure, basis page, real pipeline, evidence, inspection, and approval state. |
| Illustrative diagram | Visible illustrative label, source/palette provenance, masking notes, evidence, inspection, and approval state. |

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
- masking-check: automated and agent pixel inspection confirmed disclosure, basis/newest-run links, complete value family, loss-only red, amber-only unverifiable values, and no key/path shapes. The mechanical hue scan passed.
- automated-evidence: public sha256/byte count and dimensions below; upstream gates `oss-render-state-freshness`, `oss-asset-scan`, and `oss-published-hash-currency` passed before publication.
- agent-inspection: original-resolution crop and disclosure inspection completed 2026-08-05; this is an agent inspection, not a human identity.
- human-approval: not recorded.
- masked-verified: 2026-08-05 by automated masking gates and agent visual inspection (no human approval asserted)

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
- masking-check: agent original-resolution title-crop inspection confirmed the only wrap is after `example -`; `$124,863.47/mo spend` remains on one line with no horizontal overflow. The mechanical hue scan passed.
- automated-evidence: public sha256/byte count and dimensions below; upstream gates `oss-render-state-freshness`, `oss-asset-scan`, and `oss-published-hash-currency` passed before publication.
- agent-inspection: original-resolution responsive-layout inspection completed 2026-08-05; this is an agent inspection, not a human identity.
- human-approval: not recorded.
- masked-verified: 2026-08-05 by automated masking gates and agent visual inspection (no human approval asserted)

### `dashboard-real-traffic.png`

- public-run-id: `benchec36-0.2.4-20260805` (fresh sanitized cumulative-store deposit).
- data-class: measured real normal traffic; no synthetic rows or manufactured failures.
- package-version: `inferock-bench` 0.2.4 Nominal Light renderer with registry-pinned `@inferock/measure` 0.2.3 grading.
- data-date: 2026-08-05 (newest measured event in the cumulative store; rendered period ending 2026-08-05)
- capture-date: 2026-08-05
- source: Playwright screenshot of the real local Nominal Light dashboard loaded directly from the SHA-verified sanitized store archive `components/benchec36-0.2.4-20260805/inferock-store-sanitized.tgz` (`sha256:481c1d69065e69721723d5a97377f4a7bc41ef20fa17db75ce96fdd64ac0669d`). Captured by the maintainer-only upstream dashboard-capture lane after the previous-results view settled, at a 1280 x 1600 desktop viewport and 2x DPR; the command is intentionally absent from public package manifests because its retained store is not public. The section-boundary clip is `x=24`, `y=0`, CSS `w=1232`, CSS `h=1448`, ending after the previous-results ledger. The source store contains exactly 1,303 JSONL rows (`events.jsonl` `sha256:12dee0d403ac19fc5881b7e7ceed709985393af3c96977f65198193668d224fe`).
- traffic-summary: the rendered cumulative receipt shows 1,303 measured calls since 2026-07-09 across OpenAI, Anthropic, Gemini Developer API, and pinned OpenRouter endpoints; 598 failure signals; observed spend `$8.43`; bill-bounded money loss `$0.03` (`0.3%` of observed spend); estimated recoverable `$0.01`; recognition gap `$0.02`; time loss `~2.9 min`; approximate translation `≈ $4.42` at the labeled default time-value rate (not customer-confirmed; rate SSOT: packages/measure/src/sla-defaults.ts); invoice-check exposure `$18.88`; surfaces watched 12/13. Failures/signals are receipt findings rather than unique calls, and invoice-check exposure remains separate from booked money loss.
- capture-hash: `sha256:f7e3beebb2e3123b9e0e7bbc9a3ec17bc4e440030b807343e87022da428b7ada` (`dashboard-real-traffic.png`, 406,155 bytes).
- asset-dimensions: 2464 x 2896 PNG (IHDR verified).
- asset-masking: key panel hidden; no `ibl_`/`sk-` strings; no `/home/*`, `/Users/*`, or `ec2-user`; `~/.inferock-bench` rendered instead where paths appear; watermark is `github.com/inferock/inferock-bench`.
- masking-check: capture-time DOM guards confirmed the key panel is hidden and visible text contains zero bench/provider-key prefixes or host-user paths; original-resolution pixel inspection confirmed the 0.2.4 version stamp, one-line headline labels, aligned ledger dividers, section-boundary crop, complete watermark, and zero key/path shapes. `python3 scripts/ui-gates/hue-scan.py oss/public-root/assets/dashboard-real-traffic.png` returned CLEAN.
- automated-evidence: public sha256/byte count and dimensions below; upstream gates `oss-render-state-freshness`, `oss-asset-scan`, and `oss-published-hash-currency` passed before publication.
- agent-inspection: original-resolution inspection and measured-pair cross-view reconciliation completed 2026-08-05; this was agent/conductor inspection, not human approval.
- human-approval: not recorded.
- masked-verified: 2026-08-05 by automated masking gates and agent visual inspection (no human approval asserted)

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
- automated-evidence: public sha256/byte count and dimensions below; upstream gates `oss-render-state-freshness`, `oss-asset-scan`, and `oss-published-hash-currency` passed before publication.
- agent-inspection: original-resolution inspection and measured-pair cross-view reconciliation completed 2026-08-05; this was agent/conductor inspection, not human approval.
- human-approval: not recorded.
- masked-verified: 2026-08-05 by automated masking gates and agent visual inspection (no human approval asserted)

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
- masking-check: automated browser render and agent source/palette inspection confirmed the visible illustrative banner, complete mechanism, Nominal-only palette, and no key/path strings.
- automated-evidence: public sha256 `70e2f91eb5c4c3d916c90759e4e3778ff8795898554abbede4fd536fde7e6557` (4,602 bytes); upstream gates `oss-render-state-freshness`, `oss-asset-scan`, and `oss-published-hash-currency` passed before publication.
- agent-inspection: full-vector render and label inspection completed 2026-08-05; this is an agent inspection, not a human identity.
- human-approval: not recorded.
- masked-verified: 2026-08-05 by automated masking gates and agent visual inspection (no human approval asserted)

### `product-hunt-top-post-badge.svg`

- public-run-id: not applicable; this is official third-party award artwork, not a measurement render.
- data-class: official Product Hunt trademark artwork; no measured or illustrative Inferock data is presented.
- package-version: not generated by `inferock-bench`.
- source: official Product Hunt light-theme daily embed widget for the Inferock Bench launch (post ID `1220779`), downloaded from `https://api.producthunt.com/widgets/embed-image/v1/top-post-badge.svg?post_id=1220779&theme=light&period=daily` and self-hosted without recoloring or modification. The earlier URL without an explicit period was byte-compared with this exact daily response and matched.
- capture-date: 2026-08-16
- capture-hash: `sha256:c8b360a8e8a0c818d8f23d1914826495fb75192290a29b9ac0d4f0fb58be0aa3` (`product-hunt-top-post-badge.svg`, 3,791 bytes).
- asset-dimensions: 250 x 54 SVG vector asset.
- asset-masking: official badge artwork only; no key panel, key-shaped strings, host-user paths, private data, or Inferock measurement values.
- automated-evidence: the Product Hunt API resolved launch slug `inferock-bench` to post ID `1220779`; both committed self-hosted copies are byte-identical to the one downloaded widget and match the recorded SHA-256 and byte count.
- agent-inspection: SVG source and rendered artwork inspected 2026-08-16; visible text is `PRODUCT HUNT` and `#1 Product of the Day`, with the official badge colors unchanged. This is agent inspection, not human approval.
- human-approval: not recorded; downstream taste approval remains required before public landing.
- masked-verified: 2026-08-16 by official Product Hunt widget provenance check and agent source inspection (no human approval asserted)

### `inferock-mark.svg`

- public-run-id: not applicable; this is the canonical product identity mark, not a measurement render.
- data-class: Inferock brand artwork; no measured or illustrative data is presented.
- package-version: not generated by `inferock-bench`.
- source: exact byte-for-byte copy of the canonical landing mark at `landing/assets/opius-logo.svg`, self-hosted in the public root as `assets/inferock-mark.svg` for a stable product-facing name.
- capture-date: 2026-08-16
- capture-hash: `sha256:5b51ba59975375b1d20958e37928b778396ad2bffff8be91780759ef8079aa8d` (`inferock-mark.svg`, 4,555 bytes).
- asset-dimensions: square SVG vector asset with viewBox `200 120 570 570`; README presentation is 100 CSS pixels wide.
- asset-masking: canonical vector mark only; no keys, host-user paths, private data, or measurement values.
- automated-evidence: the public-root copy is byte-identical to the landing canonical asset and matches the recorded SHA-256 and byte count.
- agent-inspection: SVG source and light/dark GitHub Markdown renders inspected 2026-08-16; the mark remains legible above the README title. This is agent inspection, not a human identity.
- human-approval: user explicitly approved the centered README logo direction in the 2026-08-16 addendum.
- masked-verified: 2026-08-16 by automated asset hashing and agent source/render inspection

### `product-hunt-top-post-badge-dark.svg`

- public-run-id: not applicable; this is official third-party award artwork, not a measurement render.
- data-class: official Product Hunt trademark artwork; no measured or illustrative Inferock data is presented.
- package-version: not generated by `inferock-bench`.
- source: official Product Hunt dark-theme daily embed widget for the Inferock Bench launch (post ID `1220779`), downloaded from `https://api.producthunt.com/widgets/embed-image/v1/top-post-badge.svg?post_id=1220779&theme=dark&period=daily` and self-hosted without recoloring or modification.
- capture-date: 2026-08-16
- capture-hash: `sha256:a89ce03b1a727f5a7c2f23b771dbd9b7dd122b3818d9e02f7d4c416d0b816859` (`product-hunt-top-post-badge-dark.svg`, 3,791 bytes).
- asset-dimensions: 250 x 54 SVG vector asset.
- asset-masking: official badge artwork only; no key panel, key-shaped strings, host-user paths, private data, or Inferock measurement values.
- automated-evidence: the Product Hunt API resolved launch slug `inferock-bench` to post ID `1220779`; both committed dark-theme copies are byte-identical to the downloaded widget and match the recorded SHA-256 and byte count.
- agent-inspection: SVG source and rendered artwork inspected 2026-08-16; visible text is `PRODUCT HUNT` and `#1 Product of the Day`, with the official dark badge colors unchanged. This is agent inspection, not human approval.
- human-approval: not recorded; downstream taste approval remains required before public landing.
- masked-verified: 2026-08-16 by official Product Hunt widget provenance check and agent source inspection (no human approval asserted)

### `og-image-1280x640.png`

- source: generated in-repo social-preview card — committed inferock-mark.svg + product name + the user-approved tagline on the brand background; no measured data, no numbers, no screenshots.
- asset-masking: brand text and committed mark only; no `ibl_`/`sk-` strings; no `/home/*`, `/Users/*`, or `ec2-user`; nothing user- or path-derived rendered.
- data-date: 2026-08-17 (brand text only; no data surface)
- capture-date: 2026-08-17
- capture-hash: `sha256:805891a5b94225f6ce222677c92246317aa5f2e62e59c0d562b894560bd3d3e9` (`og-image-1280x640.png`, 229222 bytes).
- automated-evidence: sha256 805891a5b94225f6ce222677c92246317aa5f2e62e59c0d562b894560bd3d3e9; 1280x640; oss:asset-scan strings pass.
- agent-inspection: conductor-inspected in the 2026-08-17 taste loop (composition, tagline verbatim, zero numbers).
- human-approval: USER approved 2026-08-17T16:57:27Z (queue row USER-GO-readme-mirror-push-plus-brand-assets-in-repo, verbatim "2 and 3 good, keep them preserved").
- masked-verified: 2026-08-17 by inferock-conductor (37th)

### `org-avatar.png`

- source: generated in-repo from the committed inferock-mark.svg (square raster for org identity); mark-only.
- asset-masking: mark-only image; no strings, paths, or data surfaces of any kind.
- data-date: 2026-08-17 (mark only; no data surface)
- capture-date: 2026-08-17
- capture-hash: `sha256:eeffd16877250857809591499dfc614e3034f7850cd22146fcadb6204d59fcf7` (`org-avatar.png`, 453770 bytes).
- automated-evidence: sha256 eeffd16877250857809591499dfc614e3034f7850cd22146fcadb6204d59fcf7; square 500x500+; 40px-downscale legibility proof reviewed in the taste loop.
- agent-inspection: conductor-inspected in the 2026-08-17 taste loop.
- human-approval: USER approved 2026-08-17T16:57:27Z (same queue row).
- masked-verified: 2026-08-17 by inferock-conductor (37th)
