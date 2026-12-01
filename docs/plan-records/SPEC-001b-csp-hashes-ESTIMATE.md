# Plan Estimate: SPEC-001b-csp-hashes

- **Spec** [SPEC-001b-csp-hashes](../specs/SPEC-001b-csp-hashes.md)
- **Created** 2026-12-01
- **Recommended planner tier** `sonnet/high` (`complexity: standard` in the approved spec)

## 1. Sizing

- One Node/TypeScript post-build script walks the static export and adds a script CSP to every HTML file. The build and browser use existing entry points. The spec adds no pages, endpoints or data migrations.
- Extend the existing Vitest unit and build-output suites and the static-export Playwright suite. Biome, strict TypeScript and both CI jobs are already in place.
- Estimated planner budget is about 55k tokens, including context, implementation and test bodies, any Battleground, and task documentation. The workflow targets about 200k tokens and caps sessions at 300k.

## 2. Plans

| # | Plan name | Scope | Est. planner tokens | Est. tasks | Depends on (execution) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `SPEC-001b-p1-csp-hashes` | R1–R8, including R5a, and AC1–AC8. Build transformation and fixture tests, npm wiring and export checks with a response-policy invariant, browser acceptance, and documentation. | ~55k | 4 | SPEC-001a (completed) |

The four task boundaries are the HTML transformation with fixture tests, npm integration with export and header checks, browser acceptance, and the documentation task. The last task owns the TODO-009 wording, D09 consequences, code standards, technology stack and feature documentation.

## 3. Shared Contract

One plan owns the whole change. Its tasks share the following existing entry points and acceptance obligations.

| Item | Path | Contract | Owner | Used by |
| :--- | :--- | :--- | :--- | :--- |
| Static export | `out/` | Process every exported HTML file recursively, including root and all generated 404 copies. Insert exactly one meta CSP as the first child of the source `head`. Its content is `script-src 'self'` plus that page’s distinct SHA-256 base64 script hashes. A page without inline scripts gets `script-src 'self'`. An existing meta CSP or an inline script with an attribute other than `id` fails the build with the file path. Supply affected Windows segment payloads at the dotted filenames Next.js requests, after checking the bytes against Next's build artifacts. | p1 | Build, unit and export tests |
| Build commands | `package.json` | `build` runs the post-build step after a successful `next build`. `e2e:local` invokes `npm run build` before Playwright. Prefer the research path `scripts/add-csp-hashes.ts` for the CLI. | p1 | Local, CI and Vercel builds |
| Response CSP | `vercel.json`, `scripts/write-serve-config.ts` | The existing response policy, including `script-src 'self' 'unsafe-inline'` and `style-src 'self' 'unsafe-inline'`, stays as specified in R2 and R7. The new meta CSP contains only the approved script directive and sources. The local server continues serving the response headers. | Existing foundation; p1 verifies | Chromium, Vercel, unit tests |
| Build verification | `tests/helpers/build-output.ts`, `tests/build/`, `.github/workflows/ci.yml` | Reuse `listOutFiles()` and `readOutText()`. Independently verify the exact per-page hash sets and meta placement. Existing `check-and-test` and `e2e` jobs exercise the acceptance paths through npm. | p1 | Local and remote verification |
| Browser verification | `e2e/`, `playwright.config.ts` | Check page and console errors and CSP violations on `/en/`, `/th/about/`, `/en/projects/maemorkratai-tarot/` and the exported bilingual `/404/` document. Existing unknown-route checks cover the 404 HTTP status. Verify an ordinary cross-page nav link preserves the actual document and renders the destination. An independent browser test checks that an unapproved inline script is blocked and produces a CSP violation. | p1 | Chromium locally and in CI |

## 4. Notes

- Use the already locked `parse5` version as a direct dependency to recognize HTML script and meta elements in their browser parsing context. Hash the script text the browser sees, including HTML newline normalization, and insert using the source opening-tag offset so the rest of the export stays intact. The fixtures exercise CRLF, inert markup and ignored external scripts alongside the approved cases.
- The Windows Chromium baseline preserved the document from `/en/` to `/en/about/` and logged five dotted segment URL 404s. [TODO-012](../../TODO.md#todo-012-nextjs-windows-segment-export-fix-and-biome-style-hints) explains the mismatch with nested export paths. The no-console-errors part of AC2 therefore needs a targeted filename correction in the build integration task. Exercise Windows-shaped and Linux-shaped trees and keep the same browser assertions on both platforms.
- The existing CI workflow already builds the export and runs build-output and browser tests. AC8 requires actual results from both jobs on a pull request. Local runs establish the results of their commands.
