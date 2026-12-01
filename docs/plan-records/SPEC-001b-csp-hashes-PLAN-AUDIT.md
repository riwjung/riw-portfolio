# Plan Audit for SPEC-001b CSP hashes

- **Audited** 2026-12-01
- **Plans covered** `SPEC-001b-p1-csp-hashes`
- **Verdict** `ALIGNED`

## 1. Findings & Fixes Applied

| # | Type | Where | Problem | Fix applied |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Ordering | Task 02 Red | Next.js type-checks the new unit test and stops at its intentionally unresolved import before generating a baseline export. | Build the baseline in Harness, then write the tests and run both Red commands against it. |
| 2 | Standards | Tasks 01 and 02 | Biome rejects formatting in three of the proposed test files. | Use the installed formatter's layout in the exact snippets for the CSP, segment and serve-config tests. |
| 3 | Harness | Tasks 01 and 02 | Fixture cleanup lacked a resolved-path check before the disposable directory was removed. | Create each fixture under the canonical system temp directory and check that the resolved fixture is a direct child before cleanup. |
| 4 | Match | Task 02 segment correction | An ASCII-only route rule rejects otherwise valid static routes containing dots or Unicode. | Validate path components for containment and cover a dotted Unicode route with a flat-output fixture. |
| 5 | Coverage and match | Task 03 Red and estimate | The Windows navigation control had no exact command, and the estimate had yet to record the selected parser and segment byte check. | Record the reproducible Windows control and align the estimate with the implementation task and interface ledger. |

All task interfaces match their uses. Task 02 explicitly edits the CLI and npm scripts after Task 01 adds the parser. The existing Vitest, Playwright, Biome and strict TypeScript harnesses cover all four tasks at their assigned executor tiers. The documentation task remains last. There were no new proto-spec candidates. TODO-012 retains upstream Next.js tracking.

## 2. Global Execution Order

1. `SPEC-001b-p1-csp-hashes` / [01_HTML_TRANSFORMATION.md](SPEC-001b-p1-csp-hashes/01_HTML_TRANSFORMATION.md)
2. `SPEC-001b-p1-csp-hashes` / [02_BUILD_INTEGRATION.md](SPEC-001b-p1-csp-hashes/02_BUILD_INTEGRATION.md)
3. `SPEC-001b-p1-csp-hashes` / [03_BROWSER_ACCEPTANCE.md](SPEC-001b-p1-csp-hashes/03_BROWSER_ACCEPTANCE.md)
4. `SPEC-001b-p1-csp-hashes` / [NN_DOCUMENTATION.md](SPEC-001b-p1-csp-hashes/NN_DOCUMENTATION.md)

## 3. Acceptance Criteria Coverage

| Criterion | Test and evidence |
| :--- | :--- |
| AC1 | Task 02 `tests/build/csp-hashes.test.ts` checks one CSP meta as `document.head.firstChild` on every exported HTML file and matches its distinct hashes against DOM script text and Web Crypto. |
| AC2 | Task 03 `e2e/smoke.spec.ts` checks the three requested routes and `/404/` with the existing response headers, and checks hydration, a real About link click and document identity. `e2e/plumbing-routing.spec.ts` retains actual HTTP 404 coverage. |
| AC3 | Task 03 appends a script that would set a data attribute and checks both the absence of the attribute and the browser's enforced inline CSP violation. |
| AC4 | Task 01 `tests/add-csp-hashes.test.ts` checks both rejections with file paths and the hash-free `script-src 'self'` output. |
| AC5 | Task 01 compares the output with known sources hashed independently by Web Crypto and checks normalized newlines and preserved source. |
| AC6 | Task 02 pins the entire response CSP in `tests/vercel-config.test.ts` and checks its value reaches the local server in `tests/serve-config.test.ts`. |
| AC7 | Task 02 `tests/csp-build-config.test.ts` asserts both npm script values. |
| AC8 | Task NN records the required `check-and-test` and `e2e` results from the implementation PR. Evidence is pending that remote run. |

## 4. Rehearsal Evidence

A disposable checkout on Windows with Node.js 26.14.0 exercised the plan snippets. The raw export preserved the document from `/en/` to `/en/about/` and reproduced five HTTP 404s for dotted prefetch URLs. The isolated control with valid segment files and the response CSP alone set the canary attribute. Both behaviors changed as expected after the planned build step. The build added policies to 12 HTML files and copied 10 source-verified segment files. The Linux flat layout was exercised with fixtures.

The rehearsal passed `npm run check`, 146 unit tests, 14 build-output tests, 36 Chromium tests and `git diff --check`. `npm audit --audit-level=high` returned zero vulnerabilities. The implementation checkout and remote CI remain follow-on work.

## 5. Open Questions for the Human

None. The owner supplies the remote PR evidence for AC8 under the existing commit, push and deployment instructions.
