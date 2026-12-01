# Security and verification audit for SPEC-001b

- **Date** 2026-12-01
- **Branch** `feat/spec-001b-csp-hashes`
- **Local verdict** PASS for AC1–AC7 and the OWASP Top 10 review
- **Overall verification** PASS for AC1–AC8. GitHub Actions passed both Linux jobs on the implementation commit `0d75348`. [Pull request #3](https://github.com/riwjung/riw-portfolio/pull/3) · [CI run](https://github.com/riwjung/riw-portfolio/actions/runs/46677435638)

## Independent command results

All four implementation tasks were checked off in the aligned plan. Verification ran in the implementation checkout on Windows 10 Pro (build 19045), Node.js 26.14.0 and npm 11.21.3. The build read the existing untracked `.env.local`.

| Command | Result | Observed details |
| --- | --- | --- |
| `npm ci` | Exit 0 | Added 201 packages, audited 202, found 0 vulnerabilities. |
| `npm run check` | Exit 0 | Biome checked 77 files with 27 existing `useTemplate` informational diagnostics. Route type generation, strict TypeScript and the public-safe guard passed. |
| `npm test` | Exit 0 | 146 unit tests passed across 24 files. |
| `npm run build` | Exit 0 | Next.js 16.4.6 added script CSP to 12 exported HTML files and copied 10 dotted segment payloads. |
| `npm run test:build` | Exit 0 | 14 export tests passed across 4 files. |
| `npm run e2e:local` | Exit 0 | A fresh hashed export and local server passed all 36 Chromium tests, including 6 CSP smoke tests. |
| `npm audit --audit-level=high` | Exit 0 | Found 0 vulnerabilities. |
| `git diff --check` | Exit 0 | No whitespace errors. |

Next.js warned about an unrelated lockfile outside the repository. Playwright reported that `FORCE_COLOR` overrode `NO_COLOR`. The verifier found no new suppression comments or focused or skipped tests. Lint, TypeScript, Next.js, Vercel and CI configuration matched the local `origin/main` reference. The code standards record the parser and fixture, export and browser test coverage.

Removing the CSP meta temporarily from the generated `out/en/index.html` made the focused build suite fail and identify `en/index.html`. Restoring the original bytes made both focused tests pass.

## Acceptance evidence

| Criterion | Result | Evidence |
| --- | --- | --- |
| AC1 | PASS | The build suite parsed all 12 exported HTML files, including the root and all 404 copies. It required exactly one CSP meta as `document.head.firstChild` and compared the full source list with the hashes independently computed from DOM script text using Web Crypto. |
| AC2 | PASS | Chromium loaded `/en/`, `/th/about/`, `/en/projects/maemorkratai-tarot/` and the local `/404/` export with the response CSP and zero reported errors or CSP violations. Hydrated contact links rendered on localized pages. Clicking About preserved the original document and loaded the new heading. The routing suite also checked unmatched URLs at status 404. |
| AC3 | PASS | Appending a test inline script to a hydrated `/en/` page left the canary attribute absent. Chromium emitted an enforced inline `script-src-elem` violation. |
| AC4 | PASS | Fixtures rejected an unexpected inline attribute and an existing CSP meta, reported the invalid file path and left both fixture files byte-identical. Hash-free pages received `script-src 'self'`. |
| AC5 | PASS | The fixture used Web Crypto on known text, including Unicode and normalized line endings, and compared the full output. Duplicate script text produced one hash. |
| AC6 | PASS | Tests pinned the complete response CSP and confirmed that `toServeConfig` passes it to local serving. `vercel.json` matched the local `origin/main` reference. |
| AC7 | PASS | A unit test pinned both npm commands, and their independent runs exercised the post-build step after `next build` and the hashed export in `e2e:local`. |
| AC8 | PASS | Both jobs completed successfully on the implementation pull request. [check-and-test](https://github.com/riwjung/riw-portfolio/actions/runs/46677435638/job/142749091634) · [e2e](https://github.com/riwjung/riw-portfolio/actions/runs/46677435638/job/142749092092) |

The implementation follows D09, D17, D24 and D26. Vercel still supplies the response policy, while the export adds the script-only policy at the head. Inline styles remain allowed through the response policy. The meta policy keeps same-origin scripts and that page's hashes, without `strict-dynamic`. Pages without inline scripts get the approved self-only policy. Application routes, content and Next.js configuration stay within the SPEC-001b boundary.

## OWASP Top 10 review

The site remains a static export. The code under review processes trusted local build artifacts. The browser security boundary is the effective policy that combines the CDN response header and the document meta element.

| Category | Result | Evidence |
| --- | --- | --- |
| A01 Broken access control | PASS | The change introduces no endpoints or privileged operations at request time. Segment publication derives paths from Next.js artifacts and rejects invalid route components and non-regular file candidates. |
| A02 Cryptographic failures | PASS | Node SHA-256 hashes UTF-8 script text with base64 output. Web Crypto independently verifies the digests. The change adds no credentials, secret material or key management. |
| A03 Injection | PASS | The policy contains fixed directive text and base64 digests. Parsed script text feeds the hash without being evaluated or interpolated into markup. Chromium verified that a new inline script is blocked. |
| A04 Insecure design | PASS | The transformer validates every page before rewriting any HTML. The npm chain stops on an error, and a new build regenerates the output. Segment copies verify the source and fail on destination collisions. |
| A05 Security misconfiguration | PASS | The first head node applies the page's script policy before its exported scripts. The exact CDN CSP and other response protections remain in force on the local server and are covered by tests. |
| A06 Vulnerable and outdated components | PASS | The already-locked `parse5@8.1.1` became a direct dependency with no package version changes. Installation and the high-severity audit reported zero vulnerabilities. |
| A07 Identification and authentication failures | N/A | The static export has no authentication, sessions or accounts. |
| A08 Software and data integrity failures | PASS | `npm ci` verified lockfile packages. Segment copies compare bytes with the Next.js producer and use exclusive creation. The HTML transform rejects invalid UTF-8 and existing active CSP policies. |
| A09 Security logging and monitoring failures | PASS | CLI success logs contain counts. Validation errors identify the artifact and rule without logging source text. CSP enforcement events are observed by the test harness. |
| A10 Server-side request forgery | N/A | The CSP and segment steps use local filesystem operations and do not fetch remote URLs. |
