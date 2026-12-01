# Plan p1. Enforce per-page script hashes

Read this file before every task. [SPEC-001b](../../specs/SPEC-001b-csp-hashes.md) is APPROVED. This plan owns R1 through R8, including R5a, and AC1 through AC8 under the [estimate's shared contract](../SPEC-001b-csp-hashes-ESTIMATE.md). SPEC-001a is complete. Execution follows the Plan Auditor's verdict.

After `next build`, a Node CLI uses `parse5` to extract inline script text from every exported HTML file, then inserts a script-only CSP meta element at the source opening tag of the document head. Existing response CSP directives still apply. The same build step publishes any Windows-exported route payload at its dotted URL using the original payload bytes. Vercel and the existing local static server consume the resulting export.

The parser choice follows the estimate and the approved [D24](../../decisions/D24.md) and [D26](../../decisions/D26.md). The [segment export Battleground](../../battlegrounds/SPEC-001b-p1-csp-hashes/02_BUILD_INTEGRATION/debate.md) chose the route manifest and generated segment files as the source of allowed corrections. This avoids discovering candidate payloads in public output by filename.

## Task manifest

| Order | Task | Model | Effort | Prerequisite | Coverage |
|---|---|---|---|---|---|
| 1 | [x] [01_HTML_TRANSFORMATION.md](01_HTML_TRANSFORMATION.md) | sonnet | medium | SPEC-001a | R1, R5, R5a, AC4, AC5 |
| 2 | [x] [02_BUILD_INTEGRATION.md](02_BUILD_INTEGRATION.md) | sonnet | medium | 01 | R1, R2, R6, R7, AC1, AC6, AC7 and the Windows prerequisite for AC2 |
| 3 | [x] [03_BROWSER_ACCEPTANCE.md](03_BROWSER_ACCEPTANCE.md) | sonnet | medium | 02 | R3, R4, AC2, AC3 |
| 4 | [x] [NN_DOCUMENTATION.md](NN_DOCUMENTATION.md) | haiku | low | 03 | Documentation, R8 local validation and pending AC8 evidence |

## Interface Ledger

| Task | Creates or edits | Exports and consumes |
|---|---|---|
| 01 | Creates `scripts/add-csp-hashes.ts` and `tests/add-csp-hashes.test.ts`. Edits `package.json` and `package-lock.json` to promote the locked `parse5@8.1.1`. | Exports `addCspHashes(outDir: string): number`. It transforms each regular HTML file, returns the page count and throws on invalid markup. The CLI reads `out/`. Consumes `parse5` and Node's filesystem and crypto functions. |
| 02 | Creates `scripts/next-export-segments.ts`, `tests/next-export-segments.test.ts`, `tests/csp-build-config.test.ts` and `tests/build/csp-hashes.test.ts`. Edits `scripts/add-csp-hashes.ts`, `package.json`, `tests/vercel-config.test.ts` and `tests/serve-config.test.ts`. | Exports `publishDottedSegmentFiles(outDir: string, nextDir: string): number`. It returns the count of copied segment files and throws on missing or colliding payloads. The CLI calls it with `out` and `.next` and calls `addCspHashes("out")`. Consumes `listOutFiles()`, `readOutText(relPath: string)`, `toServeConfig(vercel)`, `vercel.json` and the Next.js producer files. |
| 03 | Replaces `e2e/smoke.spec.ts`. | Consumes Playwright's existing Chromium project and static server, the four exported page paths, the header About link and the hydrated footer's contact links. Keeps status coverage in `e2e/plumbing-routing.spec.ts`. |
| NN | Creates `docs/knowledges/features/script-csp.md`. Edits `TODO.md`, `docs/decisions/D09.md`, `docs/architectures/tech-stack.md` and `docs/knowledges/code-standards.md`. | Consumes the validated CLI, tests and response policy. Records the pending PR check for AC8. |

## Cross-Plan Assumptions

- This is the only plan for SPEC-001b. The completed foundation supplies `out/`, route and 404 exports, contact hydration, the current npm and CI entry points, and the two Vitest configurations.
- `NEXT_PUBLIC_SITE_URL` follows the repository README. Use Node.js 26. On Windows, if `node -v` or `npm -v` resolves the wrong installation, set `$env:Path = "C:\nvm4w\nodejs;$env:Path"` in the working PowerShell session and check both commands again. Copy `.env.example` to `.env.local` only when needed and use the configured production HTTPS origin.
- In the current export, `/404/` serves the bilingual document at status 200. The existing unmatched-route cases check real HTTP 404s. The root and all generated 404 copies remain part of the all-HTML assertion.
- `addCspHashes` rejects a second run on an already processed export as specified by R5. Run `npm run build` to regenerate a clean export before retrying. The segment copy itself accepts a verified existing destination.
- Local runs supply the same commands used by CI. AC8 remains pending until `check-and-test` and `e2e` pass on the pull request. The PR owner supplies the run evidence. Keep commits, pushes and deployment under the owner's authorization.

## Proto-Spec Candidates

None. TODO-012 already tracks the upstream Next.js change and the separate Biome maintenance work.
