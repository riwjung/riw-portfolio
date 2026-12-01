# Security and verification audit for SPEC-001a site foundation

- Date: 2026-12-01
- Branch: `plan/spec-001a`
- Spec: `docs/specs/SPEC-001a-site-foundation.md`
- Plans covered: `SPEC-001a-p1-public-safe-guard` through `SPEC-001a-p5-site-plumbing-quality`
- Verdict: **PASS**

## Preconditions and plan completion

All 31 tasks across the five aligned plan overviews are marked complete with `[x]`: 6 tasks in `SPEC-001a-p1-public-safe-guard`, 8 tasks in `SPEC-001a-p2-content-i18n`, 6 tasks in `SPEC-001a-p3-look`, 5 tasks in `SPEC-001a-p4-app-frame`, and 6 tasks in `SPEC-001a-p5-site-plumbing-quality`. The plan audit in `docs/plans/SPEC-001a-site-foundation-PLAN-AUDIT.md` records verdict `ALIGNED`. Recorded execution deviations match the repository state, covering `tests/public-safe.test.ts` temporary cleanup, tagged PDF `/Title` inspection in `scripts/check-public-safe.ts`, and `__NEXT_TRAILING_SLASH` in `vitest.config.mts`. `git diff docs/deployment.md` is empty.

## Independent command results

All local verification commands ran on Windows 11 with Node `v26.14.0`, npm `11.21.3`, and qpdf `12.4.2`, with untracked `.env.local` set to `https://riw-portfolio.vercel.app`.

| Check | Result | Observed details |
|---|---|---|
| `npm ci` | Exit 0 | Added 201 packages and audited 202 packages in 40s with 0 vulnerabilities |
| `npm run check` | Exit 0 | Biome checked 71 files with 0 errors and 27 `useTemplate` infos; `next typegen` and `tsc --noEmit` passed; `scripts/check-public-safe.ts` reported zero violations |
| `npm test` | Exit 0 | 21 Vitest unit test files passed, 134 tests passed, 0 skipped |
| `npm run build` | Exit 0 | Next.js 16.4.6 exported 14 static pages into `out/` |
| `npm run test:build` | Exit 0 | 3 build-output test files passed, 12 tests passed, 0 skipped |
| `npm run e2e:local` | Exit 0 | 31 Playwright Chromium tests passed against `out/` with `out/serve.json` headers in 12.1s, 0 skipped |
| `npm audit --audit-level=high` | Exit 0 | Found 0 vulnerabilities |
| `git diff --check` | Exit 0 | Zero whitespace or conflict marker errors |
| `qpdf --check public/cv/Sawettachat_Suthum_CV.pdf` | Exit 0 | PDF 1.7, unencrypted, 1 page, zero syntax or stream encoding errors |

Code hygiene inspection across `src/`, `scripts/`, `tests/`, `e2e/`, and `content/` found zero in-code `TODO` comments, zero `biome-ignore`, `@ts-ignore`, `@ts-expect-error`, or `eslint-disable` suppressions, zero `.skip` or `.only` test modifiers, and `dangerouslySetInnerHTML` only inside the Biome regression fixture in `tests/biome-security.test.ts`. `console.log` appears only as status output in the CLI entrypoints of `scripts/check-public-safe.ts` and `scripts/write-serve-config.ts`.

## Mobile Lighthouse local audit

Lighthouse 13.6.0 ran in headless Chrome on mobile against `out/` served by `serve` on port 4010 with `out/serve.json` security headers.

| Page | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| `/en/` | 100 | 100 | 96 | 100 |
| `/th/projects/maemorkratai-tarot/` | 100 | 100 | 96 | 100 |

Local SEO is context only per AC25 because canonical URLs target `https://riw-portfolio.vercel.app`. Both Lighthouse runs recorded 1 console 404 error under `errors-in-console`, explaining the Best Practices score of 96 instead of 100: on Windows, `next@16.4.6` static export emits segment files with OS backslashes into nested directories such as `out/en/__next.$d$lang/__PAGE__.txt`, whereas the client prefetch requests `/en/__next.$d$lang.__PAGE__.txt`. Inspection of `node_modules/next/dist/export/index.js` and `segment-value-encoding.js` confirms `collectSegmentPathsImpl` uses `path.relative` without normalizing backslashes to forward slashes before calling `convertSegmentPathToStaticExportFilename`. Linux CI and Vercel builds use forward slashes and are unaffected.

## Requirements and acceptance coverage

All behavioural requirements R1 through R43, including R10a and R32a, and all human decisions D01, D04, D05, D06, D08, D09, D11, D13, D14, D16, and D17 through D28 are satisfied in implementation and local tests.

- **Routing and metadata.** AC1, AC2, AC3, AC5, AC6, AC19, and AC20 are verified by `tests/build/frame-routes.test.ts`, `tests/build/root-and-not-found.test.ts`, `tests/build/site-plumbing.test.ts`, `e2e/frame-navigation.spec.ts`, and `e2e/plumbing-routing.spec.ts`. `out/sitemap.xml` lists the 8 localized pages without `/`, and `out/robots.txt` references the sitemap.
- **Header, mobile menu, and footer.** AC7, AC8, AC9, AC10, AC11, AC13, AC27, and AC28 are verified by `tests/frame-header.test.tsx`, `tests/frame-footer.test.tsx`, `tests/build/site-plumbing.test.ts`, `e2e/frame-menu.spec.ts`, and `e2e/frame-navigation.spec.ts`. Browser tests cover keyboard open, Escape focus return, link closure, resize above 768 px, no-JS popover operation, no-JS contact notes, hydrated `mailto:` and international `tel:+66882676788` anchors, and PDF download with status 200 and `application/pdf`.
- **Content schemas and origin configuration.** AC14, AC15, AC16, AC17, and AC18 are verified by `tests/seed-content.test.ts`, `tests/schema.test.ts`, `tests/content.test.ts`, `tests/site-url.test.ts`, and `tests/seo.test.ts`. `ContentError` names the failing file and field path. `next.config.ts` loads `getSiteUrl()` at config evaluation time and fails without `NEXT_PUBLIC_SITE_URL`.
- **Look, fonts, and icon.** AC29, AC30, and AC32 are verified by `tests/theme-tokens.test.ts`, `tests/fonts-files.test.ts`, `tests/fonts-module.test.ts`, `tests/site-icon.test.ts`, and `tests/build/site-plumbing.test.ts`. All 13 woff2 font files live under root `fonts/` with unedited `OFL.txt` and SHA-256 `SOURCE.md` manifests, and export into `out/_next/`. `src/app/favicon.ico` is deleted and `src/app/icon.svg` uses only `#141B4D` and `#FF7A2F`.
- **Public-safe guard and accessibility.** AC12, AC21, AC22, AC23, AC24, and AC31 are verified by `tests/public-safe.test.ts`, `tests/public-safe-metadata.test.ts`, `tests/public-safe-cv.test.ts`, `tests/biome-security.test.ts`, `tests/build/site-plumbing.test.ts`, and `e2e/a11y.spec.ts`. Axe reported zero serious or critical violations across all 5 page types in both locales.

## OWASP Top 10 security audit

### Static-export threat model

The site compiles with `output: "export"` into static HTML, CSS, JavaScript, SVG, woff2, and one PDF under `out/`. There is no request-time server, API, database, user session, or query-parameter reflection. The primary security boundaries are build-time content deserialization, public repository leak prevention, output encoding, security headers, and third-party dependency hygiene.

### A01 Broken access control

Status: PASS. There are no server endpoints, dynamic request-time route parameters (`dynamicParams = false`), or authenticated roles. In `src/lib/content.ts`, `loadProfile` validates `profile.cv` via `realpathSync` and `relative`, rejecting empty segments, dot segments, backslashes, colons, malformed percent encoding, and symlink escapes outside `public/`. `loadProjects` requires kebab-case slugs matching each JSON filename. `scripts/check-public-safe.ts` rejects symbolic links with `uninspected-link`. Raw spreadsheet extensions and `Resume/` are blocked by `.gitignore` and `scripts/check-public-safe.ts`.

### A02 Cryptographic failures

Status: PASS. The repository and exported `out/` contain no secrets, private keys, or credentials. `.env*` files are ignored except `.env.example`, which contains only the public origin. Zod `httpsUrl` in `src/lib/schema.ts` and `parseSiteUrl` in `src/lib/site-url.ts` enforce `https://` and reject embedded userinfo credentials. `scripts/check-public-safe.ts` bans `http://` schemes across source, content, public assets, non-reference docs, and root Markdown, permitting only loopback and RFC 5737 addresses in docs and W3C XML namespaces. All 13 woff2 files and 3 `OFL.txt` licences match their SHA-256 digests in `fonts/*/SOURCE.md`. Per-page SHA-256 hashing of inline hydration scripts is tracked in approved sibling spec `docs/specs/SPEC-001b-csp-hashes.md`.

### A03 Injection

Status: PASS. There is no SQL, NoSQL, or template-engine evaluation. `scripts/check-public-safe.ts` runs `git ls-files` through `execFileSync` with an explicit argument array and no shell, and `report` percent-encodes control and format characters before writing paths to `stderr`. `biome.json` sets `linter.rules.security.noDangerouslySetInnerHtml` to `"error"`, enforced by `tests/biome-security.test.ts`. Source components contain zero `dangerouslySetInnerHTML`, `eval`, or raw DOM injection; all strings come from strict Zod-validated JSON and render via JSX escaping. `src/app/icon.svg` contains only `svg`, `rect`, and `circle` elements with no script, image, or foreignObject tags. `absoluteUrl` in `src/lib/site-url.ts` rejects non-root paths, `//`, and `\`. Deferral note: `vercel.json` still allows `script-src 'self' 'unsafe-inline'` for Next.js inline hydration scripts, including 6 inline scripts on `/en/`. `SPEC-001b` (`TODO-009`, D24) adds strict per-page `<meta http-equiv="Content-Security-Policy">` script hashes immediately after `SPEC-001a`.

### A04 Insecure design

Status: PASS. There are no server-side state transitions, forms (`form-action 'none'`), or race conditions. `scripts/check-public-safe.ts` enforces a host and email allowlist on `content/`, `src/`, and `public/`, fails closed with `uninspectable-binary` on encrypted, malformed, or truncated PDF, PNG, and JPEG files, bounds Flate stream decompression at 32 MiB per stream and 128 MiB total, and prints only `path:line: rule`. Contact assembly in `src/components/ContactLinks.tsx` splits email and phone strings across client props so no contiguous address or phone string appears anywhere in `out/`, verified across all exported bytes by `tests/build/site-plumbing.test.ts`. `public/cv/Sawettachat_Suthum_CV.pdf` was created solely from the owner-approved web CV without home address, stripped with `qpdf`, and verified via `qpdf --json=2` to have 1 page, zero `/Info` trailer key, zero `/Metadata` or `/XML` objects, and zero `/URI` links.

### A05 Security misconfiguration

Status: PASS. `vercel.json` keeps all five headers on `/(.*)` byte-identical: `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and `X-Frame-Options: DENY`. `scripts/write-serve-config.ts` applies those headers locally and rejects unmapped sources. `vercel.json` sets `trailingSlash: true` and a permanent redirect from `/` to `/en/`. `next.config.ts` fails build without `NEXT_PUBLIC_SITE_URL`. `.github/workflows/ci.yml` sets `permissions: contents: read` and `persist-credentials: false`. All external links in `out/` carry `target="_blank"` and `rel="noopener noreferrer"`. Self-hosted fonts satisfy `font-src 'self'`.

### A06 Vulnerable and outdated components

Status: PASS. `npm ci` and `npm audit --audit-level=high` report 0 vulnerabilities across 202 packages. New dependencies match `SPEC-001a`: runtime `zod` `^4.6.7` and devDependency `@axe-core/playwright` `4.14.1`. No `@fontsource/*` packages were added to `package.json`.

### A07 Identification and authentication failures

Status: PASS, not applicable. The static site has no login, user accounts, tokens, or sessions per D01 and D16.

### A08 Software and data integrity failures

Status: PASS. Build-time JSON parsing uses strict Zod 4 `z.strictObject` schemas in `src/lib/schema.ts` and throws `ContentError` on unknown keys or invalid shapes. Lockfile integrity passed `npm ci`. Font binaries and licences match SHA-256 digests in `fonts/*/SOURCE.md` and emit valid `wOF2` assets under `out/_next/`. CI checkout disables persisted credentials and uses read-only `contents` permissions.

### A09 Security logging and monitoring failures

Status: PASS. No runtime backend exists. Guard diagnostics in `scripts/check-public-safe.ts` output only sanitized `path:line: rule` on `stderr`, never printing matched text. `tests/build/site-plumbing.test.ts` reports only filenames on contact-byte assertions. `e2e/smoke.spec.ts` asserts zero page or console errors and checks the `Content-Security-Policy` response header.

### A10 Server-side request forgery

Status: PASS, not applicable. The application executes no server-side HTTP requests at build or request time. Fonts load locally from `fonts/`, `connect-src 'self'` blocks cross-origin browser connections, and outbound URLs are restricted to HTTPS allowlisted hosts.

## Non-blocking observations for TODO.md

1. **Explicit HSTS header candidate.** `vercel.json` does not set `Strict-Transport-Security`. Vercel adds HSTS at the edge by default on HTTPS, and an explicit header with a reviewed `max-age` can be evaluated after deployment if custom policy control is wanted.
2. **Next.js Windows static-export segment prefetch bug.** `next@16.4.6` emits nested `out/<route>/__next.$d$lang/__PAGE__.txt` paths on Windows instead of flat dotted filenames, causing one 404 prefetch console error in local Windows Lighthouse runs while Linux builds remain unaffected. Track upgrading `next` once an upstream fix lands.
3. **Biome `useTemplate` info hints.** `biome check .` currently reports 27 `info` diagnostics for `lint/style/useTemplate` in `scripts/check-public-safe.ts` and test files without failing `npm run check`. These can be cleaned up or suppressed via a shared style pass if zero-info lint output is desired later.

## Pending remote and owner checks

These environment-bounded checks remain pending until an authorized pull request, Vercel deployment, and owner manual check:

1. **AC26 remote CI.** GitHub Actions jobs `check-and-test` and `e2e` must pass on the pull request targeting `main`.
2. **AC4 live redirects and headers.** After the first Vercel deployment, confirm `curl -I` against `/` and `/en` returns HTTP 308 to `/en/` with all five security headers from `vercel.json`.
3. **AC25 hosted mobile Lighthouse SEO.** Run mobile Lighthouse against the deployed preview or production URLs for `/en/` and `/th/projects/maemorkratai-tarot/` and confirm SEO scores 90 or higher.
4. **D19, D22, and `docs/deployment.md` cross-browser and phone check.** Only Chromium is installed in this Windows test environment. Owner opens the deployed site on a physical phone and in Safari, plus Firefox verification, and records dates and results in `HANDOFF.md`.
5. **Next spec `SPEC-001b`.** Enforce strict per-page `<meta>` CSP script hashes per `docs/specs/SPEC-001b-csp-hashes.md` and `TODO-009`.
