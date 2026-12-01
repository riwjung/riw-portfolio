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
