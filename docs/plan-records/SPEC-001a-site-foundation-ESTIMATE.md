# Plan Estimate: SPEC-001a-site-foundation

- **Spec**: [SPEC-001a-site-foundation](../specs/SPEC-001a-site-foundation.md)
- **Created**: 2026-12-01
- **Recommended planner tier**: opus/medium (spec `complexity: complex`, owner confirmed). Plan p3 is small enough for sonnet/high if the human wants to save cost.

## 1. Sizing
- Deliverables found:
  - Public-safe guard: allowlist, URL and email rules, host rules, PDF/PNG/JPEG metadata detector, report format, Biome rule, reworded docs, committed CV PDF.
  - Content layer: Zod schemas, loader, project file, profile, two dictionaries, site URL parsing, metadata helper, sitemap, robots.
  - Look: Theme B tokens, three committed font families, icon.
  - Frame: `[lang]` layout, header, mobile popover menu, language switch, footer, contact assembly, skip link, four skeleton routes.
  - Plumbing and quality: `/` page, global 404, `vercel.json`, CI, build-output tests, axe, Lighthouse procedure.
- Repo today (scout listing): placeholder `src/app/{layout,page}.tsx`, `globals.css`, `favicon.ico`; guard `scripts/check-public-safe.ts` (96 lines, IPv4 and ASP.NET Web Forms only); 15 Vitest tests in 4 files; one Playwright smoke test; `vercel.json` has headers only; `next.config.ts` has no `globalNotFound`. There is no `content/`, `public/`, `src/lib/`, `src/components/`. The toolchain and harness exist, so no bootstrap plan is needed.
- Token budget: target ~200k per session, over at 300k. Fixed reading cost per Planner is about 35k (preset, guardrails, spec, decisions, ESTIMATE). Estimates add research notes, code and test bodies for every task, Battleground debates and the task files.

## 2. Plans
| # | Plan name | Scope (what it owns) | Est. planner tokens | Est. tasks | Depends on (execution) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 1 | `SPEC-001a-p1-public-safe-guard` | **R34, R35, R36, R37, R38, R42; AC21, AC22, AC23, AC31.** Guard rewrite (allowlist file, URL and email extraction, deny rules, metadata detector, rule/file/line output), reword existing docs that break the rules, strip and commit `public/cv/Sawettachat_Suthum_CV.pdf`, Biome `noDangerouslySetInnerHtml` set to `error`. | ~110k | 8 | none |
| 2 | `SPEC-001a-p2-content-i18n` | **R23, R24, R25, R26, R27, R28, R29, R30, R31, R32, R32a; AC14, AC15, AC16, AC17, AC18.** `zod`, schemas, loader, `content/` files with EN and TH copy for the one project, dictionaries (Appendix A), `i18n.ts`, `site-url.ts`, `seo.ts`, `sitemap.ts`, `robots.ts`, build failure on a bad site URL, README note for `.env.local`. | ~130k | 9 | p1 (allowlist must exist before `content/` URLs pass `npm run check`) |
| 3 | `SPEC-001a-p3-look` | **R20, R21, R43** (no AC; its own tests check source files and fonts on disk, and p5 proves AC29, AC30, AC32 on `out/`). Theme tokens in `globals.css`, committed fonts with `OFL.txt` and `SOURCE.md`, `fonts.ts`, `icon.svg`, `favicon.ico` removal. | ~65k | 5 | none (can run beside p2) |
| 4 | `SPEC-001a-p4-app-frame` | **R1, R2, R6, R7, R8, R9, R10, R10a, R11, R12, R13, R14, R15, R17, R18, R19; AC1, AC2, AC5, AC7, AC8, AC9, AC10, AC13, AC27, AC28.** `[lang]` layout, static params, header, popover menu and enhancer, language switch, footer, contact assembly, skip link, four skeleton pages, removal of the placeholder root, build-output test helper and `test:build` script, E2E specs. | ~170k | 12 | p1, p2, p3 |
| 5 | `SPEC-001a-p5-site-plumbing-quality` | **R3, R4, R5, R16, R22, R33, R39, R40, R41; AC3, AC4, AC6, AC11, AC12, AC19, AC20, AC24, AC25, AC26, AC29, AC30, AC32.** `/` page, `global-not-found`, `vercel.json`, CI (`NEXT_PUBLIC_SITE_URL`, `test:build` step), build-output tests, axe E2E, Lighthouse procedure, final green run, feature doc. | ~160k | 11 | p4 (and so p1 to p3) |

- **Planning** is parallel for all five plans.
- **Execution order**: p1, then p2 and p3 in parallel, then p4, then p5. All plans land on one branch and one pull request, so CI is judged at the end (AC26).
- **Coverage check**: R1 to R43 plus R10a and R32a, and AC1 to AC32, each appear in exactly one row above.
- **Option for the human**: merge p3 into p4 (one plan, about 200k) to cut the plan count to four. Not recommended; p4 would sit at the target limit.

## 3. Shared Contract
> Single agreed definition for anything more than one plan touches. Planners treat this as law. "Owner" creates and maintains the item; "Used by" only imports or edits its own marked part.

### 3.1 Modules and symbols
| Item | Path | Name / signature / shape | Owner plan | Used by |
| :--- | :--- | :--- | :--- | :--- |
| Locale list | `src/lib/i18n.ts` | `LOCALES = ["en","th"] as const`; `type Locale = (typeof LOCALES)[number]`; `DEFAULT_LOCALE: Locale = "en"`; `isLocale(value: string): value is Locale` | p2 | p3, p4, p5 |
| Locale paths | `src/lib/i18n.ts` | `localePath(lang: Locale, path?: string): string` returns `/{lang}{path}` with a leading and trailing slash (`localePath("en","/about/")` → `/en/about/`; no path → `/en/`). `swapLocale(pathname: string, target: Locale): string` returns the same path in `target` (`/en/projects/x/` → `/th/projects/x/`) | p2 | p4, p5 |
| Dictionary access | `src/lib/i18n.ts` | `type DictionaryKey` = union of the key names in `content/dictionaries/en.json`; `type Dictionary = Readonly<Record<DictionaryKey, string>>`; `getDictionary(lang: Locale): Dictionary` (synchronous, validated at build) | p2 | p4, p5 |
| Dictionary keys | `content/dictionaries/{en,th}.json` | Flat object, dotted keys, exactly the 23 keys of spec Appendix A with its EN and TH values. No plan adds, renames or removes a key. | p2 | p4, p5 |
| Zod schemas | `src/lib/schema.ts` | `localizedStringSchema` (`{en, th}` both non-empty), `profileSchema`, `projectSchema`, `dictionarySchema`, all `z.strictObject`; types `LocalizedString`, `Profile`, `Project` inferred from them. `Profile` = `{ name, nickname, cv, contacts: { email, linkedin, github, line, phone } }` (R24: `nickname` is a plain string). `Project` = section 5.1 shape with `period?: string` | p2 | p4, p5 |
| Content loader | `src/lib/content.ts` | `loadProfile(opts?: LoadOptions): Profile`; `loadProjects(opts?): Project[]` sorted by `order` ascending, ties by `slug`; `loadProject(slug: string, opts?): Project \| undefined`; `loadDictionary(lang: Locale, opts?): Dictionary`; `type LoadOptions = { contentDir?: string; publicDir?: string }` (defaults `content`, `public`; tests point them at temp directories). Every failure throws `ContentError` whose message is `<file>: <field.path>: <reason>` | p2 | p4, p5 |
| Site URL | `src/lib/site-url.ts` | `parseSiteUrl(raw: string \| undefined): string` returns the origin without a trailing slash, throws an `Error` naming `NEXT_PUBLIC_SITE_URL` for a missing, non-`https`, or path/query/fragment value; `getSiteUrl(): string` (reads `process.env.NEXT_PUBLIC_SITE_URL`); `absoluteUrl(path: string): string` (`path` starts with `/`, result has no `//` after the host). `next.config.ts` calls `getSiteUrl()` at load so a bad value fails the build. | p2 | p5 |
| Site paths | `src/lib/seo.ts` | `listSitePaths(): string[]` returns the locale-less paths `/`, `/about/`, `/projects/` and `/projects/{slug}/` per project file | p2 | p4, p5 |
| Page metadata | `src/lib/seo.ts` | `buildPageMetadata(args: { lang: Locale; path: string; title?: string }): Metadata`. `path` is locale-less (`/about/`). Title is `meta.titleSuffix` alone, or `{title} \| {suffix}`; description is `meta.description`; canonical is the absolute URL of the page; `alternates.languages` has `en`, `th`, `x-default` (→ `en` version of the same path). Every page in p4 and the 404 call it or document why not (404 has no canonical) | p2 | p4, p5 |
| Sitemap and robots | `src/app/sitemap.ts`, `src/app/robots.ts` | Static (`dynamic = "force-static"`); sitemap lists `absoluteUrl(localePath(lang, p))` for every lang and every path in `listSitePaths()` except it never lists `/`; robots allows all and names `{site}/sitemap.xml` | p2 | p5 |
| Allowlist | `scripts/public-safe-allowlist.json` | `{ "hosts": string[]; "emails": string[]; "xmlNamespaceHosts": string[] }` with exactly the values of Appendix D | p1 | p2, p4, p5 (read-only; no other plan adds a host or email) |
| Guard API | `scripts/check-public-safe.ts` | `findViolations(files: readonly SourceFile[]): Violation[]` where `Violation = { path: string; line: number; rule: string }` (no matched text, R37); `findMetadataViolations(files: readonly BinaryFile[]): Violation[]` with `BinaryFile = { path: string; bytes: Uint8Array }`; CLI prints `path:line: rule` | p1 | (tests only) |
| CV file | `public/cv/Sawettachat_Suthum_CV.pdf` | Metadata-free PDF, committed by p1 (Appendix E; nothing else from `Resume\` is read) | p1 | p2 (loader check R28), p4 (header link, AC13) |
| Theme tokens | `src/app/globals.css` | One `@theme` block that first resets `--color-*: initial`, then defines `--color-{bg,surface,panel,line,line-strong,text,muted,orange,orange-text,on-orange,indigo,band}` with the Appendix C values, and `--font-display`, `--font-sans`, `--font-mono`. Utilities used by other plans: `bg-bg`, `bg-surface`, `bg-panel`, `border-line`, `border-line-strong`, `text-text`, `text-muted`, `bg-orange`, `text-orange-text`, `text-on-orange`, `text-indigo`, `bg-band`, `font-display`, `font-sans`, `font-mono`. The only colour literals in `src/` are here and in `icon.svg` | p3 | p4, p5 |
| Font module | `src/lib/fonts.ts` | `export const fontVariableClassNames: string` (the three `next/font/local` class names joined; they set `--font-bai-jamjuree`, `--font-plex-sans-thai`, `--font-plex-mono`, which `globals.css` maps to the three `--font-*` tokens). Applied to `<html>` by p4 and by p5's `global-not-found` | p3 | p4, p5 |
| Font files | `fonts/{bai-jamjuree,ibm-plex-sans-thai,ibm-plex-mono}/` | woff2 files (Latin and Thai only; Plex Mono Latin only), `OFL.txt`, `SOURCE.md` per folder. Located at the repo root, outside `content/`, `src/` and `public/`, because the OFL text carries `http:` links that R35 bans in those folders and the licence text must not be edited (see Notes) | p3 | p5 (AC30) |
| Icon | `src/app/icon.svg` | 32x32 square `#141B4D` with a `#FF7A2F` circle; only those two colours; `src/app/favicon.ico` deleted | p3 | p5 (AC32) |
| App frame | `src/app/[lang]/layout.tsx` | Root layout: `<html lang={lang}>` with `fontVariableClassNames`, imports `../globals.css`, skip link first, `<Header lang/>`, `<main id="main" tabIndex={-1}>`, `<Footer lang/>`; `export const dynamicParams = false`; `generateStaticParams(): { lang: Locale }[]` | p4 | p5 |
| Page routes | `src/app/[lang]/{page,about/page,projects/page,projects/[slug]/page}.tsx` | Each exports `generateMetadata` calling `buildPageMetadata`; project page also exports `generateStaticParams` over `loadProjects()` and `dynamicParams = false` | p4 | p5 |
| Components | `src/components/{Header,MobileMenu,LanguageSwitch,Footer,ContactLinks,SkipLink}.tsx` | `Header({ lang })`, `Footer({ lang })` server components; `ContactLinks` is the client component that builds `mailto:`/`tel:` in the browser from split parts and shows `footer.noscript` otherwise (reused by SPEC-002's contact band) | p4 | (SPEC-002) |
| Main-content target | DOM | `id="main"` on `<main>`; skip link `href="#main"`; contact section on home has `id="contact"` | p4 | p5 (axe, tests) |
| Build-output helper | `tests/helpers/build-output.ts` | `OUT_DIR = "out"`; `listOutFiles(): string[]` (POSIX paths relative to `out/`); `readOutText(relPath: string): string`; `readOutBytes(relPath: string): Uint8Array`. Throws "run npm run build first" if `out/` is missing | p4 | p5 |
| Build-output tests | `tests/build/*.test.ts`, script `test:build` | `"test:build": "vitest run --config vitest.build.config.mts"`. `vitest.config.mts` excludes `tests/build/**`, so `npm test` needs no build; build-output tests run after `npm run build` | p4 (config and script), p5 (adds files) | p5 |
| Root page | `src/app/(root)/{layout,page}.tsx` | `/` page in its own route group with its own root layout: `<meta http-equiv="refresh" content="0; url=/en/">`, `robots` `noindex`, a visible link to `/en/` with text `root.redirect`. p4 deletes the placeholder `src/app/layout.tsx`, `src/app/page.tsx` and `tests/home.test.tsx` and points `e2e/smoke.spec.ts` at `/en/`; p5 adds the root route | p5 | p4 (deletions only) |
| Not-found page | `src/app/global-not-found.tsx`, `next.config.ts` `experimental.globalNotFound: true` | Full `<html lang="en">` document with `fontVariableClassNames` and the stylesheet; one `lang="en"` block and one `lang="th"` block from `notFound.*` keys, links `/en/` and `/th/` | p5 | (none) |
| Next config | `next.config.ts` | p2 adds the `getSiteUrl()` call; p5 adds `experimental.globalNotFound`; both edit different keys and keep existing ones | p2, p5 | |
| Vercel config | `vercel.json` | Adds `"trailingSlash": true` and `"redirects": [{ "source": "/", "destination": "/en/", "permanent": true }]`; the `headers` block stays byte-identical. `scripts/write-serve-config.ts` keeps ignoring keys other than `headers` | p5 | (none) |
| CI | `.github/workflows/ci.yml` | p5 sets `NEXT_PUBLIC_SITE_URL: https://riw-portfolio.vercel.app` at workflow `env`, and adds a `npm run test:build` step after `npm run build` in `check-and-test`. Job names stay `check-and-test` and `e2e` | p5 | |
| Biome rule | `biome.json` | `linter.rules.security.noDangerouslySetInnerHtml: "error"` (exact rule path checked against Biome 2.4.2) | p1 | |
| Dependencies | `package.json`, `package-lock.json` | `zod` `^4` runtime (p2); `@axe-core/playwright` dev (p5); script `test:build` (p4). No other new packages. Fonts come from `@fontsource/*` packages that p3 installs in a scratch folder outside the repo, so they never enter `package.json` | p2, p4, p5 | |
| E2E base | `playwright.config.ts`, `e2e/` | Port 4010, serve with `out/serve.json`. New specs add files only; p4 names `e2e/frame-*.spec.ts`, p5 names `e2e/plumbing-*.spec.ts` and `e2e/a11y.spec.ts`; the existing config is not changed except by p5 if axe needs it | p4, p5 | |
| Local env | `.env.local` (untracked), `.env.example`, `README.md` | `.env.example` stays as is; p2 adds the README note and checks `.gitignore` covers `.env.local` | p2 | p4, p5 (executors copy it before `npm run build`) |

### 3.2 Documentation files
Each plan's `NN_DOCUMENTATION.md` edits only the parts listed. Append your own row or section; never rewrite another plan's.

| File | Owner of the change |
| :--- | :--- |
| `docs/knowledges/code-standards.md` | p1 (guard rule), p4 (build-output tests, `test:build`), p5 (axe, learned rules summary): one dated line each in section 4 and the matching harness note in section 2 |
| `docs/context/05-content-model.md` | p2 (schemas, optional `period`, reworded ASP.NET Web Forms example is p1's change, made first) |
| `docs/context/03-architecture.md` | p4 (routes, layout, menu); p5 adds the `/`, 404 and Vercel lines |
| `docs/architectures/tech-stack.md` | p2 (zod row), p3 (fonts row), p5 (axe row) |
| `docs/knowledges/features/site-foundation.md` | p5 creates it and writes the full feature doc after reading the other plans' records |
| `docs/deployment.md` | p5 (SEO Lighthouse check and `curl -I` steps stay as written; only add `NEXT_PUBLIC_SITE_URL` on Vercel if it is missing) |

## 4. Notes
- **Fonts versus the guard (resolved here, check it)**: R21 puts an `OFL.txt` "next to its files" and R35 bans `http:` URLs in `src/`, `public/` and `content/`. The OFL text contains such links and must not be edited. The contract puts the font folders at `fonts/` in the repo root, which the guard does not scan, and R38 (reword, never exempt) is unaffected. If a font's `OFL.txt` still carries an email address or a host outside the root scan, p3 reports it.
- **CV step**: the executor of p1 task "CV" needs `qpdf` on the machine. If it is missing, that task stops and reports; the owner installs it. Only `PortfolioWeb\Resume\Sawettachat_Resume_web.pdf` may be read from `Resume\`.
- **Root page and layouts**: p5 adds `src/app/(root)/` with its own root layout beside `[lang]/layout.tsx`. This is expected to work in Next.js 16.4.6 (multiple root layouts); p5 must read `node_modules/next/dist/docs/` for route groups and root layouts and confirm with a build before committing to it.
- **Build-output tests** need `out/`. They run through `npm run test:build` after `npm run build`, not in `npm test`, so AC11, AC12, AC19, AC20, AC29, AC30 and AC32 are checked by that script plus E2E. `npm run e2e:local` already builds.
- **AC2 wording**: "every internal href ends with `/`" cannot cover file links (`/cv/….pdf`, `/_next/…`, `icon.svg`). p4 applies the rule to page links and excludes paths with a file extension; this matches Vercel's `trailingSlash` behaviour.
- **AC10 wording**: the `tel:` target format is not fixed. p4 picks `tel:0882676788` (digits only) and tests that exact value.
- **AC25 tooling**: Lighthouse is not a repo dependency and the spec adds none. p5 writes the run procedure (`npx lighthouse` with mobile settings against the local build) into the feature doc; the Verifier records the scores. SEO is checked after the first deployment.
- **Content copy**: p2 drafts the EN and TH copy of `maemorkratai-tarot` from the Appendix B facts; the owner reviews it in SPEC-002 (D25). The copy must not invent facts.
- **SPEC-001b** (CSP hashes) runs after SPEC-001a is verified and is not part of this estimate.

## 5. Owner checkpoint (2026-12-01)
- **Cut approved**: five plans as in section 2.
- **Fonts**: repo-root `fonts/` as in the Shared Contract, recorded as [D28](../decisions/D28.md).
- **Planner tiers**: p3 on `sonnet` with high effort; p1, p2, p4 and p5 on `opus` with medium effort.
- **AC10 phone link**: `tel:+66882676788` (international format). The visible text stays `088-267-6788`. This replaces the `tel:0882676788` note above.
- **qpdf**: the owner installs it with `winget install --id QPDF.QPDF --source winget` before p1 is executed. The p1 CV task checks `qpdf --version` first and stops if it is missing.
