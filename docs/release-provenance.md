# Package release provenance ledger

Verified: 2026-08-06

This ledger maps every npm release of `inferock-bench` and `@inferock/measure` to the public source anchor that can actually be checked. It is forward-only disclosure: missing or incorrect historical anchors are labeled, not repaired with backdated commits or moved tags.

The integrity cells show the first 20 base64 characters of npm's sha512 SRI value. Retrieve and verify the full current registry value with:

```sh
npm view inferock-bench@0.2.4 dist.integrity --registry=https://registry.npmjs.org
npm view @inferock/measure@0.2.4 dist.integrity --registry=https://registry.npmjs.org
```

There was no 0.1.1 release of either package; the reason was not recorded publicly.

## `inferock-bench`

| npm version | npm integrity prefix | Public source anchor | Parity and rebuild note |
| --- | --- | --- | --- |
| 0.1.0 | `sha512-BZ/5xlTeIYR8xZuIyfi6…` | None — predates the first public commit. | No public source is available for a parity check or rebuild. |
| 0.1.2 | `sha512-d8B6sLg0oVGc8bxCgxUk…` | None — predates the first public commit. | No public source is available for a parity check or rebuild. |
| 0.1.3 | `sha512-p5yQrgbwvTuE59TzHQE3…` | None — predates the first public commit. | No public source is available for a parity check or rebuild. |
| 0.1.4 | `sha512-cuazKIIqXJkd4QPxLON0…` | None — predates the first public commit. | No public source is available for a parity check or rebuild. |
| 0.1.5 | `sha512-DPm+CcEWP1iRN+DCNP2Q…` | None — predates the first public commit. | No public source is available for a parity check or rebuild. |
| 0.1.6 | `sha512-zLrt6FHmYjXXaplgDmYh…` | None — predates the first public commit. | No public source is available for a parity check or rebuild. |
| 0.1.7 | `sha512-c3hpwChTyO2fAsDqz8J5…` | None — predates the first public commit. | No public source is available for a parity check or rebuild. |
| 0.1.8 | `sha512-g5tSeSZsocUnG6HXzZZr…` | [`v0.1.8` / `c858b35`](https://github.com/inferock/inferock-bench/tree/v0.1.8) — known-invalid anchor. | Does **not** match npm: 21 package-content differences. Do not use this tag to reconstruct 0.1.8. |
| 0.1.9 | `sha512-fMGACR31tSNhgSMlkmXi…` | [`v0.1.9` / `7cd71a7`](https://github.com/inferock/inferock-bench/tree/v0.1.9) | Package contents match the npm tarball exactly; no independent rebuild result was retained. |
| 0.1.10 | `sha512-1Cn9M50PZxSM+npr9X7P…` | [`v0.1.10` / `fa19143`](https://github.com/inferock/inferock-bench/tree/v0.1.10) | Package contents match the npm tarball exactly; later same-version commits are post-release development, not 0.1.10 artifacts. |
| 0.1.11 | `sha512-K39LXbBtoSUtrexEF/R2…` | [`v0.1.11` / `0ef4ae3`](https://github.com/inferock/inferock-bench/tree/v0.1.11) | Package contents match the npm tarball exactly; no independent rebuild result was retained. |
| 0.2.0 | `sha512-m9v2m87g2rvqPAZPx0Rd…` | [`v0.2.0` / `545a044`](https://github.com/inferock/inferock-bench/tree/v0.2.0) | Package contents match the npm tarball exactly; no independent rebuild result was retained. |
| 0.2.1 | `sha512-EsCu19RNLC1Ul3TbvY6V…` | [`v0.2.1` / `4236d1f`](https://github.com/inferock/inferock-bench/tree/v0.2.1) | Package contents match the npm tarball exactly; no independent rebuild result was retained. |
| 0.2.2 | `sha512-qdrGFLLe0EoNhPtfr1QM…` | None — this security release was omitted from the generated public mirror. | Private source exists, but outsiders cannot check its parity or rebuild from a public anchor. Adjacent public versions do not match it. |
| 0.2.3 | `sha512-ZReHV+57qBI3CHprKq6R…` | Untagged commit [`8aa7371`](https://github.com/inferock/inferock-bench/commit/8aa73714a7ac1d45b6ba5f824466219aee6bac52) | Package contents match the npm tarball exactly; no independent rebuild result was retained. |
| 0.2.4 | `sha512-bhzA8miNucMuIK3Q4u0Z…` | [`v0.2.4` / `4dbc047`](https://github.com/inferock/inferock-bench/tree/v0.2.4) | Package contents match the npm tarball exactly. A fresh rebuild matched except for one source-map mapping difference in `dist/summary.js.map`; it was not bit-for-bit reproducible. |

## `@inferock/measure`

| npm version | npm integrity prefix | Public source anchor | Parity and rebuild note |
| --- | --- | --- | --- |
| 0.1.0 | `sha512-EJKzfJD6++LGszSgrCiz…` | None — predates the first public commit. | No public source is available for a parity check or rebuild. |
| 0.1.2 | `sha512-pdPDa3LPF2r6a+pm/MyD…` | None — predates the first public commit. | No public source is available for a parity check or rebuild. |
| 0.1.3 | `sha512-zNZM17WTpVGa9XA2Mei5…` | None — predates the first public commit. | No public source is available for a parity check or rebuild. |
| 0.1.4 | `sha512-tCMebhhorWgyKYfRDudz…` | None — predates the first public commit. | No public source is available for a parity check or rebuild. |
| 0.1.5 | `sha512-h8tVEgtuF9RoZhYfy6MH…` | None — predates the first public commit. | No public source is available for a parity check or rebuild. |
| 0.1.6 | `sha512-D4BOQ6fvVurPqCGTRnbF…` | None — predates the first public commit. | No public source is available for a parity check or rebuild. |
| 0.1.7 | `sha512-RbY0UT3eXbVXsJ6fJUL9…` | None — predates the first public commit. | No public source is available for a parity check or rebuild. |
| 0.1.8 | `sha512-oYQPHeHT4PR7BCB04wgn…` | [`v0.1.8` / `c858b35`](https://github.com/inferock/inferock-bench/tree/v0.1.8) — known-invalid anchor. | Does **not** match npm: 27 package-content differences. Do not use this tag to reconstruct 0.1.8. |
| 0.1.9 | `sha512-bKbIJoOx4i+xbAs1tnFB…` | [`v0.1.9` / `7cd71a7`](https://github.com/inferock/inferock-bench/tree/v0.1.9) | Package contents match the npm tarball exactly; no independent rebuild result was retained. |
| 0.1.10 | `sha512-R590bwTMc5/3S7ng5RsI…` | [`v0.1.10` / `fa19143`](https://github.com/inferock/inferock-bench/tree/v0.1.10) | Package contents match the npm tarball exactly; later same-version commits are post-release development, not 0.1.10 artifacts. |
| 0.1.11 | `sha512-0C+SCCCnfWtrElw71c9M…` | [`v0.1.11` / `0ef4ae3`](https://github.com/inferock/inferock-bench/tree/v0.1.11) | Package contents match the npm tarball exactly; no independent rebuild result was retained. |
| 0.2.0 | `sha512-JV9N3eb2yk2h9V6yrlc2…` | [`v0.2.0` / `545a044`](https://github.com/inferock/inferock-bench/tree/v0.2.0) | Package contents match the npm tarball exactly; no independent rebuild result was retained. |
| 0.2.1 | `sha512-+ShJqhuRu0gBbGWOAS22…` | [`v0.2.1` / `4236d1f`](https://github.com/inferock/inferock-bench/tree/v0.2.1) | Package contents match the npm tarball exactly; no independent rebuild result was retained. |
| 0.2.2 | `sha512-ta79/cYjaR+zB8cFnunA…` | None — this lockstep release was omitted from the generated public mirror. | Private source exists, but outsiders cannot check its parity or rebuild from a public anchor. Adjacent public versions do not match it. |
| 0.2.3 | `sha512-2klUxFdHzVnHxrX6qSvr…` | Untagged commit [`8aa7371`](https://github.com/inferock/inferock-bench/commit/8aa73714a7ac1d45b6ba5f824466219aee6bac52) | Package contents match the npm tarball exactly; no independent rebuild result was retained. |
| 0.2.4 | `sha512-K9rfJ9lI3mceyLS1bQTH…` | [`v0.2.4` / `4dbc047`](https://github.com/inferock/inferock-bench/tree/v0.2.4) | Package contents match the npm tarball exactly, and a fresh rebuild from the tag was bit-for-bit identical. |

## Export and checkability boundary

Development happens in a private GitLab monorepo. GitHub is a generated public export, not the development-history source of truth. The historical sequence was npm publish first and public export second, so a matching public tag proves content parity with the registry artifact; it does not prove that the public commit existed before publication.

An outsider can check:

- the complete registry SRI value and tarball bytes for every version;
- public tag or commit contents where the tables name a valid anchor;
- tag/commit-to-tarball content parity for those anchors; and
- a fresh rebuild from public source, while reporting any byte differences.

An outsider cannot check the private development graph, reconstruct versions with no public anchor, resolve private-only commit IDs, or recover the commits removed by a historical squash. As of this verification date, none of the 32 npm versions carried an npm provenance attestation.

Historical mirror messages ended with one of these private-source prefixes: `290fb674`, `5d49fb55`, `79bceec9`, `e4bf59fc`, `fb2f72cb`, `8f3cfe13`, `dfd33b1b`, `e6badecc`, `d1b5f192`, `9e893dc5`, `41e57d00`, `51fbad77`, `011c3e0a`, or `c694f82a`. They resolve in the private source repository but not on GitHub, so they are not public provenance anchors. Future generated mirror messages use the published npm package version plus its sha512 integrity prefix instead; changed same-version follow-ups also carry the public export-tree fingerprint described below.

The shipped coverage baseline similarly records private source commit `3ab4ba18a27761b22e8eac378e0e90399ade5038`. Its public, checkable mapping is the file [`apps/inferock-bench/src/coverage-suite/baselines/coverage-suite-v1.tokens.json`](../apps/inferock-bench/src/coverage-suite/baselines/coverage-suite-v1.tokens.json), 53,507 bytes, sha256 `3c5b70d5dfa224ce044f1299cee63de64d3a37b2278c3447f48179da5716dd4e`. That maps the published bytes; it does not make the private commit public.

## Historical mirror-message corrections

These additive corrections describe each misleading public message by its actual diff. They do not rewrite public history.

| Public commit | Accurate one-line description |
| --- | --- |
| [`c858b35`](https://github.com/inferock/inferock-bench/commit/c858b357d6751bcfca723517b824d8fcd439d071) | Reconstructed public baseline at a later source state; it is not the npm 0.1.8 source tree despite the 0.1.8 label. |
| [`7cd71a7`](https://github.com/inferock/inferock-bench/commit/7cd71a7f5e86bbe7e09ffa4b100e11d93dac4dfb) | Adds the root license map, search-oriented docs/keywords, and OpenRouter pin maintenance; the share card first shipped on npm in 0.1.9 but was already present in the reconstructed baseline, not this diff. |
| [`fa19143`](https://github.com/inferock/inferock-bench/commit/fa1914331028c8f12fc5a536b7314a4fee195548) | Publishes 0.1.10's spend/money-loss/time presentation and bill-bounded loss rules; the immutable tarball does not contain the advertised `invoice-check exposure` presentation. |
| [`ee1e50a`](https://github.com/inferock/inferock-bench/commit/ee1e50a7d2264266b0139df595e62b32b816e2b6) | Post-0.1.10 development adds the four-element invoice-check-exposure presentation, cumulative run15 card, and refreshed assets; it is not another 0.1.10 artifact. |
| [`099bcec`](https://github.com/inferock/inferock-bench/commit/099bcecd53fb839fedec46f50fc651f746bb3430) | Post-release dashboard layout, measured-image, provenance, and run-card refresh only; it is not another 0.1.10 artifact. |
| [`a315e6f`](https://github.com/inferock/inferock-bench/commit/a315e6fd494950756c789cb35412dc6e83c0b860) | Adds the real-traffic dashboard capture script and updates rebuild, maintainer, provenance, and boundary documentation; it is not another 0.1.10 artifact. |
| [`f9b47ee`](https://github.com/inferock/inferock-bench/commit/f9b47ee4722e4bffcc695deb7dbf7cde8d847db2) | Adds capture-layout invariants, aligns dashboard/receipt rendering, and refreshes the measured dashboard asset; it is not another 0.1.10 artifact. |
| [`16ce4e9`](https://github.com/inferock/inferock-bench/commit/16ce4e97f2a16c58657f135adcef5533598d413b) | Corrects corpus-notice headings and public signal anchor links; it is not another 0.1.10 artifact. |
| [`0ef4ae3`](https://github.com/inferock/inferock-bench/commit/0ef4ae35373702f7ab61f47f56ba79b2840672a7) | Publishes 0.1.11 with the observed-spend money-loss clamp and matching package versions, not a second component frozen at 0.1.10. |
| [`545a044`](https://github.com/inferock/inferock-bench/commit/545a04448de17ab6b6f4fb10b22d02f153a7f7da) | Publishes 0.2.0 local security hardening: management authorization, loopback-by-default binding, external-host refusal, and owner-only artifact permissions. |
| [`4236d1f`](https://github.com/inferock/inferock-bench/commit/4236d1fd09e15e5bce2877488da71e2bc5b0ba37) | Publishes 0.2.1 full license texts, refusal false-positive tightening, measurement-honesty context, and matching package versions. |
| [`8aa7371`](https://github.com/inferock/inferock-bench/commit/8aa73714a7ac1d45b6ba5f824466219aee6bac52) | Publishes 0.2.3's SPDX correction, provider/evidence hardening, display and capture work, public integrations, and release gates—not the reused 0.1.10 summary. |
| [`134b54d`](https://github.com/inferock/inferock-bench/commit/134b54dbd802e4da1969d478bf72c9972c66d97f) | Adds `.github/workflows/ci.yml` after the 0.2.4 tag; it does not publish or change package 0.2.4. |
| [`e170a84`](https://github.com/inferock/inferock-bench/commit/e170a84e8aa55e062b646452474d45e3fcb45f9f) | Reorders Corepack/pnpm setup in the new GitHub Actions workflow to fix CI caching; it does not publish or change package 0.2.4. |

Future mirror messages are generated from the publishing version's changelog
entry and carry `inferock-bench@<version>` plus the npm sha512 integrity prefix.
The first sync of a version keeps that message unchanged. A changed
same-version follow-up adds `(refresh <12-hex-tree-fingerprint>)`, derived from
the exact Git-staged export tree. An export tree identical to public HEAD is
still blocked as a no-op replay. Private source short SHAs are no longer used as
their public receipt.

## 0.2.4 squash and tag movement

On 2026-08-05 Pacific time / 2026-08-06 UTC, the public mirror combined an initial 0.2.4 sync and a follow-up that removed accidentally mirrored `.pnpm-store` cache content, then moved `v0.2.4` to the combined commit `4dbc047`. The removed commits are absent from a fresh clone, so the historical claim that the combined tree was byte-identical to the removed follow-up cannot now be independently checked. The narrower current fact is checkable: `v0.2.4` package contents exactly match both immutable 0.2.4 npm tarballs.

Release tags must remain immutable going forward. If history ever requires a correction, the correction belongs in additive commits and this ledger, with before/after manifests retained.
