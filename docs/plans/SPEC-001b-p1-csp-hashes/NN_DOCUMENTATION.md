---
model: haiku
effort: low
reason: Exact documentation edits and existing verification commands.
---

# Final task. Document the script policy and collect local checks

Read [the overview](00_OVERVIEW.md). Finish Tasks 01 through 03 before applying these edits. The task adds no production code.

## Implementation

Create `docs/knowledges/features/script-csp.md` with the following content.

```markdown
# Script content security policy

SPEC-001b enforces inline script hashes in the Next.js static export. `npm run build` runs `scripts/add-csp-hashes.ts` after `next build`. The step visits every HTML file in `out/`, including the root redirect and all 404 copies. It inserts a meta CSP as the first node in the document head. The policy allows same-origin scripts and the distinct SHA-256 hashes of that page's inline scripts. A page with no inline scripts receives `script-src 'self'`.

## Script text and response headers

The build hashes UTF-8 text from the HTML parser after newline normalization. It splices the meta element into the source without rewriting the rest of the document. Templates and `noscript` content are inactive in a script-enabled browser. The build excludes external scripts. Hashes can change between builds because the export can embed build-specific data.

Browsers enforce the page's meta policy together with the response CSP in `vercel.json`. The response policy allows inline scripts so the page policy can authorize its inline scripts by hash. The response handles the other security directives, including the inline styles present in the export. `npm start` and the local Playwright server use the same response headers through `scripts/write-serve-config.ts`.

## Build failures

An existing active meta CSP or an inline script attribute other than `id` fails the build and reports the file. Missing explicit head markup and invalid UTF-8 also fail with the path. Inspect the source that produced the unexpected markup and run `npm run build` again after correcting it. Each build generates a fresh export. `npm run dev` uses the Next.js development server without the export step.

The build also ensures that the generated Next.js segment payloads are available at the dotted names used by client navigation. Next.js 16.4.6 can export those payloads in nested directories on Windows. The build derives the expected paths from Next's prerender manifest and segment producer files, verifies the bytes and copies a missing dotted file exclusively. A different file at a required destination fails the build. An already correct dotted export is ready to serve. TODO-012 tracks the upstream fix.

## Local verification

Use Node.js 26 and follow the repository README to set `NEXT_PUBLIC_SITE_URL`. Run `npm test` for fixtures, then `npm run build` and `npm run test:build` for the full export. Run `npm run e2e:local` to rebuild and check hydration, navigation within the original document and blocking of a new inline script in Chromium. For proposed analytics, review whether the integration creates inline scripts at runtime before taking on TODO-001.

AC8 is satisfied by successful `check-and-test` and `e2e` results on the implementation pull request. Local verification supplies evidence for the commands it runs.
```

In `TODO.md`, replace the `TODO-009` section from its heading to the blank line before `TODO-010`. Its title in the register already matches.

```markdown
### [TODO-009] Enforce script hashes through meta CSP
- **Status** `GRADUATED_TO_SPEC` → [SPEC-001b](docs/specs/SPEC-001b-csp-hashes.md) (2026-12-01).
- **Discovered On** 2026-12-01
- **Discovered By / During** Final bootstrap review (design section 7)
- **Priority** `P2 (Medium)`
- **Context** The static App Router export inlines hydration scripts. The response CSP authorizes inline scripts so a per-page meta CSP can allow known scripts by their build-time hashes.
- **Decision** Add the script-only meta CSP during `npm run build`. Keep the response policy in `vercel.json`. [D24](docs/decisions/D24.md)
```

In `docs/decisions/D09.md`, replace the paragraph under `## 4. Consequences` with these two paragraphs.

```markdown
The response CSP retains `script-src 'self' 'unsafe-inline'` and `style-src 'self' 'unsafe-inline'` for the static export. SPEC-001b adds a script-only meta CSP as the first node of each exported document head. The browser enforces both policies, so only inline script bodies with a hash in the page's policy run. The response CSP continues to enforce the other restrictions. [D24](D24.md)

The unit suite guards the exact response CSP. Local serving (`npm start`, `npm run e2e:local`) applies the same headers. `scripts/write-serve-config.ts` turns `vercel.json` into `out/serve.json` and supports the `/(.*)` header source. Vercel handles the redirects in `vercel.json`.
```

In `docs/architectures/tech-stack.md`, insert this row after Hosting.

```markdown
| Script policy | `parse5` 8.1.1 parses script text and provides head offsets in the post-build step. Each exported page carries SHA-256 inline script hashes alongside the Vercel response CSP. [Script CSP](../knowledges/features/script-csp.md) | D24, D26, SPEC-001b |
```

In `docs/knowledges/code-standards.md`, add this entry at the end of section 2.

```markdown
- SPEC-001b script CSP uses temporary export fixtures in `tests/add-csp-hashes.test.ts` and `tests/next-export-segments.test.ts`. The build suite compares each page's meta CSP with independently hashed DOM script text. The Playwright smoke suite checks console errors, CSP violations, footer hydration and document continuity.
```

Append this entry at the end of section 4.

```markdown
- 2026-12-01 SPEC-001b. Transform exported UTF-8 HTML using parsed script text and source locations. Keep test fixtures in the unit suite and assertions against real export files in `npm run test:build`. Verify browser enforcement in `npm run e2e:local`.
```

Vitest and Playwright enforce the export and browser behavior.

## Verification and handoff

Use Node.js 26 and run the commands in order from the repo root. `npm run e2e:local` uses the installed Chromium project and runs its own build.

```sh
npm ci
npm run check
npm test
npm run build
npm run test:build
npm audit --audit-level=high
npm run e2e:local
git diff --check
```

Each command exits zero. Record the actual local outcomes and test counts. AC8 remains pending until the PR owner provides the run link and successful `check-and-test` and `e2e` results for the implementation commit. Send the implementation and evidence to the Verifier for independent acceptance review.
