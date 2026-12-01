---
id: RES-002
topic: "TODO-009: CSP without 'unsafe-inline' scripts on a Next.js 16 static export"
status: COMPLETED
created_at: "2026-12-01"
investigator: "Researcher"
target_spec: "General (feeds TODO-009, SPEC-001)"
---

# Research Spike: script-src without 'unsafe-inline' for a static export

## 1. Executive Summary & Recommendation for Spectre

**Recommendation: option (a), a post-build script that writes a per-page `<meta http-equiv="Content-Security-Policy">` with the SHA-256 hashes of that page's inline scripts. Keep the `vercel.json` header policy as it is.** It works, I tested it in Chromium, and it needs no framework hack. Hashes are computed from the final HTML in `out/`, so they can never drift from what is served.

Why this ranks first. Security (#1): the browser enforces both policies, so the meta tag can only tighten `script-src`. In my spike an inline script injected at run time was blocked, hydration and client navigation still worked, and there were no CSP console errors for the page's own scripts. Tech debt (#2): one ~40-line script plus one test, no Next.js internals touched. Speed (#3): about half a day including tests. The header policy keeps `frame-ancestors`, `object-src` and the other directives that a meta tag cannot carry.

Keep `'unsafe-inline'` in `style-src`. It is a separate problem: the 404 page has an inline `<style>` and four `style=` attributes, and style attributes cannot be hashed without `'unsafe-hashes'`. Option (d) (accept the risk) is a legitimate fallback: there is no user input and no third-party script, so the practical XSS risk is low. Do (a) if the owner wants a strict `script-src`; skip it if the owner wants zero build machinery.

Two things the owner should know. (1) The hashes change on every build by default, because Next.js writes a random build ID into the inline RSC payload. That is harmless for option (a) (hashes are computed after the build), but it kills option (b). (2) The header policy still says `'unsafe-inline'`; the effective policy is the intersection, so the header should stay as the fallback and a unit test should assert that every built HTML file has the meta tag.

## 2. Research Intent & Live Web Search Queries
- **Objective**: Can TODO-009 drop `'unsafe-inline'` from `script-src`? What inline scripts does the export emit, are they stable, and which delivery mechanism for hashes is practical on Vercel?
- **Live web searches / fetches**:
  - `"Next.js static export output export Content-Security-Policy remove unsafe-inline script hashes post-build"`
  - Fetched the W3C CSP Level 3 spec (meta element, multiple policies), Vercel docs for `vercel.json`, `vercel.ts` and the Build Output API configuration.
  - Read locally the Next.js 16.4.6 docs in `node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md` and `static-exports.md`.
- **Experiments** (scratch copy of the repo plus a second page with a client component, Node 26.14.0, Next 16.4.6 Turbopack): two builds compared; a post-build meta injection served with the repo's header policy and driven by Chromium (Playwright).

## 3. Current State of the Art & Verified Facts

### 3.1 What the export emits (experiment)
Every HTML page has these inline scripts, in `<head>`/`<body>`:

| # | Script | Per page? | Stable between builds? |
|---|---|---|---|
| 0 | `<script id="_R_">(globalThis["TURBOPACK"]...push({"otherChunks":[...]...</script>` | Same on all pages of the build | Yes (chunk names are content hashes) |
| 1 | `(self.__next_f=self.__next_f||[]).push([0])` | Same everywhere | Yes |
| 2 | `self.__next_f.push([1,"1:..."])` (RSC chunk, client references) | Differs per page | Yes |
| 3 | `self.__next_f.push([1,"0:{...}"])` (RSC tree) | Differs per page | **No**: contains `"b":"<buildId>"` |
| 4 | `self.__next_f.push([1,"6:C..."])` (metadata) | Differs per page | Yes |
| 5 | `self.__next_f.push([1,"..IconMark.."])` | Differs per page | Yes |

- 6 inline scripts per page on all 5 HTML files built (`/`, `/about/`, `/_not-found/`, `/404/`, `/404.html`). Scripts 0 and 1 are identical on every page; scripts 2 to 5 differ per page. The only attribute on any inline script is `id="_R_"` (script 0).
- Two builds of the same source differ only in script 3, because Next.js writes a random build ID (`A_s_xXMt0M7rrCwlzXWD5` vs `cF0suncN50seGQFdTUoVn`) into every HTML file, the `.txt` RSC payloads and the `_next/<buildId>/` folder. All other files, including JS/CSS chunks, were byte-identical.
- With `generateBuildId: async () => "fixed"` in `next.config.ts`, two builds were byte-identical (`diff -r` clean). So hashes are reproducible only if the build ID is pinned and the source and dependencies do not change; any content or dependency change still changes the hashes.
- No `<script>` had `eval`-style needs; no inline event handlers (`onclick=`) appeared. A client component page added no new inline script kinds, only more RSC chunk content.
- The 404 page (not `/`) also has an inline `<style>` and `style=` attributes. These stay under `style-src 'unsafe-inline'`.

### 3.2 Meta CSP rules (W3C CSP3, section 3.3 "meta element")
- A policy in a `<meta>` is enforced along with every other active policy, "regardless of where they're specified". A resource must pass every enforced policy, so the meta policy can only restrict further. [1]
- Not supported in meta: `report-uri`, `frame-ancestors`, `sandbox`, and `Content-Security-Policy-Report-Only`. [1]
- A meta policy does not apply to content that precedes it, so it must be the first thing in `<head>` (before the first `<script>`). In the exported HTML the first child of `<head>` is `<meta charSet>`, so inserting right after the opening `<head>` is enough. [1]

### 3.3 Spike result for option (a)
Post-build script (spike, `inject.mjs`): for each `out/**/*.html`, hash every inline `<script>` body (`sha256`, base64), and insert `<meta http-equiv="Content-Security-Policy" content="script-src 'self' 'sha256-...' ...">` right after `<head>`. Served with the repo's header policy (still `'unsafe-inline'`) through `serve`:
- Hydration works: a client-component counter incremented on click.
- Client-side navigation (`next/link`) worked.
- A script element with inline text added through the DOM at run time did **not** run (`window.__x` stayed 0) and the browser logged `Executing inline script violates ... script-src 'self' 'sha256-...'`. That is the protection working.
- No CSP errors for any of Next's own scripts.
- **`'strict-dynamic'` is not needed.** Turbopack loads its chunks from the same origin (`/_next/static/chunks/*.js`), which `'self'` already allows. `'strict-dynamic'` would also make the browser ignore `'self'`, so avoid it.
- The Playwright smoke test (`console.error` and `pageerror` must be empty) keeps passing as long as the meta tag is correct. A wrong or missing hash makes it fail loudly, which is what we want. The test currently only checks `/`; it should also open one more page once SPEC-001 adds routes.

### 3.4 Option (b): per-path hashes in `vercel.json` headers
- Vercel reads `vercel.json` from the repository. I found no documentation saying a `vercel.json` edited during the build is picked up; `vercel.ts` is documented as "executes at build time" but it also holds the `buildCommand`, so it is evaluated to find the command. I could not verify that it runs after `npm run build`, so I treat it as unusable for this purpose. [2][3]
- The Build Output API (`.vercel/output/config.json` with `routes[].headers`) could carry per-path headers, but only when the project is built with the `vc build` flow (prebuilt), not with the Next.js preset that runs `npm run build` on Vercel. Using it replaces the preset's packaging and is a larger commitment. [4]
- Committing the hashes into `vercel.json` means a generated, committed file that changes with every content edit, plus a pinned build ID, plus a CI check that the file matches the build. Per-path rules also need a source per page (`/about/`, `/404.html`, ...) and `scripts/write-serve-config.ts` currently throws on any source other than `/(.*)`. Header-count and size limits for `vercel.json` were not checked.
- Verdict: more machinery and more drift risk than (a), same security result. Rejected.

### 3.5 Option (c): Next.js built-ins
- Nonces: the Next.js CSP guide says nonces require dynamic rendering, "Static pages are generated at build time, when no request or response headers exist—so no nonce can be injected." Not possible with `output: "export"` (no server, and no `proxy.ts` in a static export). [5]
- `experimental.sri` (hash-based, "maintain static generation"): I built with it. It adds `integrity="sha256-..."` to the external `<script src>` tags only. The 6 inline scripts per page are still there and un-hashed. The guide's example `script-src 'self'` would therefore block them and break hydration. SRI does not solve TODO-009 (it only adds integrity checks to same-origin files, which helps little when the files are served by the same host). It is also marked experimental. [5]

### 3.6 Option (d): keep `'unsafe-inline'`
- Residual risk: an XSS bug that can inject markup would run inline script. The site has no user input, no `dangerouslySetInnerHTML`, no third-party script, `object-src 'none'`, `base-uri 'self'`, `form-action 'none'`. Low risk, but it is the one directive that most scanners flag.

## 4. Options & Comparison Matrix
| Option | Security (#1) | Tech debt (#2) | Speed (#3) | Status |
| :--- | :--- | :--- | :--- | :--- |
| **(a) Post-build per-page meta CSP with hashes; header unchanged** | Strong for scripts; no `frame-ancestors` etc. in meta, so the header stays | One small script + test; hashes always match the HTML | About half a day | **Recommended** (if owner wants strict `script-src`) |
| (b) Per-path hashes in `vercel.json` | Same as (a) | Generated committed file, pinned build ID, drift, `serve.json` limitation | Slow | Rejected |
| (c1) Nonces via proxy | Strong | Needs dynamic rendering; impossible in a static export | n/a | Not possible |
| (c2) `experimental.sri` | Does not remove `'unsafe-inline'` need | Experimental | Quick but useless here | Rejected |
| (d) Keep `'unsafe-inline'` | Acceptable for a no-input site | Zero | Zero | Valid fallback |

## 5. Concrete shape of option (a) (no full code)
1. `scripts/add-csp-hashes.ts`, run after the build: `"build": "next build && node scripts/add-csp-hashes.ts"` in `package.json` (Vercel runs `npm run build`, so it runs there too; `e2e:local` calls `next build` directly and must be changed to `npm run build`).
2. For every `out/**/*.html`: regex out the `<script>` elements that have no `src`, hash the exact text between the tags (`sha256`, base64), de-duplicate, insert the meta tag directly after the opening `<head>`. Meta value: `script-src 'self' 'sha256-...' ...`. Do not touch scripts with `src`.
3. Fail the build if an inline script with attributes other than `id` appears, if a page has no `<head>`, or if a page contains zero inline scripts (the regex would be broken).
4. Tests: unit-test the pure function (HTML in, HTML out; two scripts; duplicate hash; a script with `src` ignored). A post-build assertion that every HTML file starts `<head><meta http-equiv="Content-Security-Policy"`. Extend the Playwright smoke test to a second route and to a click-to-hydrate check.
5. `vercel.json`: leave `script-src 'self' 'unsafe-inline'` in the header. The header has no hashes, so removing `'unsafe-inline'` there would block every inline script; the strict part is the meta tag. Document this in `tests/vercel-config.test.ts` and `docs/` so nobody "cleans up" the header. The TODO-009 wording "drop `'unsafe-inline'` from `script-src`" then needs to change: the effective policy is strict, the header text is not.
6. Optional: pin `generateBuildId` (for example to the git SHA, `process.env.VERCEL_GIT_COMMIT_SHA`) so that identical commits give identical output. Not required.

## 6. Security & Risk Analysis
- **Caching on Vercel**: the hashes live inside the same HTML file they protect, so a stale or cached copy is internally consistent. Stale HTML with new chunks is a Next.js deployment-skew matter, not a CSP one.
- **Hash drift**: impossible by construction (computed after the build), unless something rewrites HTML later. Vercel does not rewrite static HTML. The Vercel Toolbar on previews injects scripts that `'self'` already blocks (documented in `docs/deployment.md`).
- **Future scripts (TODO-001 analytics)**: the Vercel Web Analytics component loads a script from the same origin (`/_vercel/insights/script.js`), allowed by `'self'`. Whether it also injects an inline snippet at run time was not verified; if it does, the hash policy blocks it and the smoke test will show it. Check when TODO-001 is built.
- **Meta limits**: `frame-ancestors`, `report-uri`, `sandbox` stay in the header; `X-Frame-Options: DENY` is already there too.
- **Browser support**: meta CSP and hash sources are supported in all current browsers (CSP2). Tested only in Chromium here; Safari/Firefox were not run.
- **Dev mode**: `next dev` has no meta tag, so dev is unaffected.
- **Reliance on Next internals**: the inline scripts' shape (`self.__next_f.push`) may change in a future Next.js version; the script hashes whatever is there, and the fail-safe checks in step 3 catch surprises.

## 7. References & Verified URLs
- [1] [W3C CSP Level 3, section 3.3 meta element](https://www.w3.org/TR/CSP3/#meta-element) (fetched 2026-12-01): meta policies enforced with other policies; `report-uri`, `frame-ancestors`, `sandbox` ignored; not applied to preceding content. Section 8.1 "The effect of multiple policies" was not read in full.
- [2] [Vercel: Project Configuration](https://vercel.com/docs/project-configuration) (page dated 2026-08-25, fetched 2026-12-01): `vercel.json` is static; `vercel.ts` "executes at build time".
- [3] [Vercel: vercel.ts](https://vercel.com/docs/project-configuration/vercel-ts) (2026-08-25): the file also sets `buildCommand`; ordering relative to the build command is not documented in what I read.
- [4] [Vercel: Build Output Configuration](https://vercel.com/docs/build-output-api/configuration) (2026-07-27): `routes[].headers` in `.vercel/output/config.json`.
- [5] Next.js 16.4.6 local docs: `node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md` (nonces need dynamic rendering; experimental SRI section) and `static-exports.md` (Headers and Proxy are unsupported in an export).
- [6] [Next.js discussion 54907, "Using nonces with Next.js"](https://github.com/vercel/next.js/discussions/54907) (search result, 2026-12-01): hashes work only for known scripts; Next injects others.
- [7] [MDN script-src](https://developer.mozilla.org/en-US/Web/HTTP/CSP/script-src): hash source expressions allow inline scripts by hash; `'unsafe-hashes'` only for event handlers.

Spike files (outside the repo): `scratchpad/research-b/inject.mjs`, `inl.mjs`, `t.mjs`.
