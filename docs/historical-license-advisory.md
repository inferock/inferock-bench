# Historical package license advisory

Published: 2026-08-06

This advisory records license-file and package-metadata defects in earlier npm releases of `inferock-bench` and `@inferock/measure`. npm tarballs are immutable: publishing a corrected repository file does not alter bytes that users already downloaded. This page therefore describes each published version honestly and points users to a corrected release; it does not claim to repair or rewrite a historical artifact.

## Recommended action

Upgrade both packages to 0.2.4 or later and keep their lockstep versions aligned:

```sh
npm install inferock-bench@^0.2.4 @inferock/measure@^0.2.4
```

`inferock-bench` 0.2.4 includes the full Functional Source License 1.1, uses the valid `FSL-1.1-ALv2` SPDX identifier, and converts to Apache-2.0 after two years. `@inferock/measure` 0.2.4 includes the full Apache License 2.0 text. The app is source-available under FSL-1.1; it is not described as open source during the FSL period.

If an application must remain pinned, inspect the exact installed version and its bundled `LICENSE` rather than assuming that the current repository license file was present in an older tarball:

```sh
npm view inferock-bench@0.2.4 version license dist.integrity
npm view @inferock/measure@0.2.4 version license dist.integrity
```

## Version-by-version record

There was no 0.1.1 release of either package. The rows below cover every version that was published as of this advisory.

| Version | `inferock-bench` tarball | `@inferock/measure` tarball |
| --- | --- | --- |
| 0.1.0 | Five-line FSL pointer only; metadata uses non-SPDX `FSL-1.1-Apache-2.0`. | Short Apache statement only, not the full Apache-2.0 text. |
| 0.1.2 | Five-line FSL pointer only; metadata uses non-SPDX `FSL-1.1-Apache-2.0`. | Short Apache statement only, not the full Apache-2.0 text. |
| 0.1.3 | Five-line FSL pointer only; metadata uses non-SPDX `FSL-1.1-Apache-2.0`. | Short Apache statement only, not the full Apache-2.0 text. |
| 0.1.4 | Five-line FSL pointer only; metadata uses non-SPDX `FSL-1.1-Apache-2.0`. | Short Apache statement only, not the full Apache-2.0 text. |
| 0.1.5 | Five-line FSL pointer only; metadata uses non-SPDX `FSL-1.1-Apache-2.0`. | Short Apache statement only, not the full Apache-2.0 text. |
| 0.1.6 | Five-line FSL pointer only; metadata uses non-SPDX `FSL-1.1-Apache-2.0`. | Short Apache statement only, not the full Apache-2.0 text. |
| 0.1.7 | Five-line FSL pointer only; metadata uses non-SPDX `FSL-1.1-Apache-2.0`. | Short Apache statement only, not the full Apache-2.0 text. |
| 0.1.8 | Five-line FSL pointer only; metadata uses non-SPDX `FSL-1.1-Apache-2.0`. The reconstructed public baseline also lacked a root `LICENSE`. | Short Apache statement only, not the full Apache-2.0 text. |
| 0.1.9 | Five-line FSL pointer only; metadata uses non-SPDX `FSL-1.1-Apache-2.0`. The public root license map incorrectly called that legacy identifier SPDX-valid. | Short Apache statement only, not the full Apache-2.0 text. |
| 0.1.10 | Five-line FSL pointer only; metadata uses non-SPDX `FSL-1.1-Apache-2.0`. | Short Apache statement only, not the full Apache-2.0 text. |
| 0.1.11 | Five-line FSL pointer only; metadata uses non-SPDX `FSL-1.1-Apache-2.0`. | Short Apache statement only, not the full Apache-2.0 text. |
| 0.2.0 | Five-line FSL pointer only; metadata uses non-SPDX `FSL-1.1-Apache-2.0`. | Short Apache statement only, not the full Apache-2.0 text. |
| 0.2.1 | Full FSL text, but its identifier line and package metadata use non-SPDX `FSL-1.1-Apache-2.0` while the license title/abbreviation use ALv2. | Full Apache-2.0 text. |
| 0.2.2 | Full FSL text, but its identifier line and package metadata use non-SPDX `FSL-1.1-Apache-2.0` while the license title/abbreviation use ALv2. | Full Apache-2.0 text. |
| 0.2.3 | Full FSL text and valid `FSL-1.1-ALv2` package metadata. | Full Apache-2.0 text. |
| 0.2.4 | Full FSL text and valid `FSL-1.1-ALv2` package metadata. | Full Apache-2.0 text. |

## What this advisory does and does not establish

The observations above come from the immutable package manifests and bundled license files. The full current terms remain in [`apps/inferock-bench/LICENSE`](../apps/inferock-bench/LICENSE) and [`packages/measure/LICENSE`](../packages/measure/LICENSE). Those current files are useful references, but they are not substituted into old tarballs by this advisory.

This is a packaging disclosure and upgrade notice, not legal advice or a new interpretation of rights granted by a historical release.
