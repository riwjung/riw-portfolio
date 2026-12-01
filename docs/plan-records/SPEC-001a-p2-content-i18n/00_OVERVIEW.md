---
model: haiku
effort: low
reason: Read-only task index for each executor.
---

# Content and localization

Read this file before starting any numbered task. Apply tasks 01 through 08 in order after p1. Use the existing Node 26, Biome and Vitest harness. PowerShell users with nvm4w installed outside PATH can run `$env:Path = 'C:\nvm4w\nodejs;' + $env:Path` in the current shell.

The build reads JSON from disk, validates strict objects, then generates metadata for static locale routes. Scope covers R23 through R32a and AC14 through AC18. The artifact assertions in p5 exercise AC19 after p4 creates the routes. The approved contract fixes the validation library, locale names, URL rules, routes and metadata shape. The implementation follows D04, D13, D16, D25, D26 and D27 and the stack spike for Zod 4.6.7. There was no unresolved architecture choice requiring a new contender debate.

## Task manifest

| Task | Executor | Outcome |
|---|---|---|
| 00 (this file) | haiku/low | Read dependencies and interfaces |
| [x] [01 Seed content](01_SEED_CONTENT.md) | haiku/low | Install Appendix A and B data files |
| [x] [02 Strict schemas](02_STRICT_SCHEMAS.md) | sonnet/medium | Install Zod and validate strict shapes |
| [x] [03 Locale paths](03_LOCALE_PATHS.md) | sonnet/medium | Expose locales, routes and dictionary types |
| [x] [04 Content loader](04_CONTENT_LOADER.md) | sonnet/medium | Validate on-disk files and expose dictionary access |
| [x] [05 Site URL](05_SITE_URL.md) | sonnet/medium | Reject invalid origins at config load and document local setup |
| [x] [06 Page metadata](06_PAGE_METADATA.md) | sonnet/medium | Build canonical and alternate links and site path inventory |
| [x] [07 Crawler files](07_CRAWLER_FILES.md) | sonnet/medium | Emit sitemap and robots metadata routes |
| [x] [08 Documentation](08_DOCUMENTATION.md) | haiku/low | Update content model and stack table |

## Interface Ledger

| Task | Files created or modified | Exports and inputs |
|---|---|---|
| 01 | `content/profile.json`, `content/projects/maemorkratai-tarot.json`, `content/dictionaries/en.json`, `content/dictionaries/th.json`, `tests/seed-content.test.ts` | Layout profile with string nickname, exact 23-key dictionaries, one project with no period |
| 02 | `package.json`, `package-lock.json`, `src/lib/schema.ts`, `tests/schema.test.ts` | Strict Zod exports `localizedStringSchema`, `profileSchema`, `projectSchema`, `dictionarySchema` and inferred types `LocalizedString`, `Profile`, `Project`. Test consumes task 01 JSON |
| 03 | `src/lib/i18n.ts`, `tests/i18n.test.ts` | `LOCALES = ["en","th"] as const`, `Locale = (typeof LOCALES)[number]`, `DEFAULT_LOCALE: Locale = "en"`, `isLocale(value: string): value is Locale`, `localePath(lang: Locale, path?: string): string`, `swapLocale(pathname: string, target: Locale): string`, `DictionaryKey = keyof typeof en`, `Dictionary = Readonly<Record<DictionaryKey,string>>` |
| 04 | `src/lib/content.ts`, `src/lib/i18n.ts` (add export), `tests/helpers/content-fixture.ts`, `tests/content.test.ts` | `LoadOptions = { contentDir?: string; publicDir?: string }`, `ContentError extends Error`, `loadProfile(opts?: LoadOptions): Profile`, `loadProjects(opts?: LoadOptions): Project[]`, `loadProject(slug: string, opts?: LoadOptions): Project &#124; undefined`, `loadDictionary(lang: Locale, opts?: LoadOptions): Dictionary`. i18n exports `getDictionary(lang: Locale): Dictionary`. Test helper `createContentFixture()` returns options, a JSON writer and cleanup. Uses tasks 01–03 and p1 CV |
| 05 | `src/lib/site-url.ts`, `tests/site-url.test.ts`, `next.config.ts`, `tsconfig.json`, `README.md` | `parseSiteUrl(raw: string &#124; undefined): string`, `getSiteUrl(): string`, `absoluteUrl(path: string): string`. Reads `NEXT_PUBLIC_SITE_URL`, eagerly checked by Next config. Node 26 native ESM config import uses an explicit TS extension with the existing no-emit compiler mode |
| 06 | `src/lib/seo.ts`, `tests/seo.test.ts` | `listSitePaths(): string[]`, `buildPageMetadata(args: { lang: Locale; path: string; title?: string }): Metadata`. Consumes tasks 03–05 |
| 07 | `src/app/sitemap.ts`, `src/app/robots.ts`, `tests/crawler-files.test.ts` | Each exports `dynamic = "force-static"` and default `sitemap(): MetadataRoute.Sitemap` or `robots(): MetadataRoute.Robots`. Calls content, locale, path and origin helpers |
| 08 | `docs/context/05-content-model.md`, `docs/architectures/tech-stack.md` | Amend data model lines after p1 and add one stack row |

## Cross-Plan Assumptions

- p1 provides the metadata-free file at `public/cv/Sawettachat_Suthum_CV.pdf`, the allowlist and guard before task 01. Its docs rewrites keep the task 08 anchors above the guard section.
- p3 can add its fonts row to the stack table beside the p2 validation row. Both edits use local anchors.
- p4 consumes content and i18n in server code. Client code receives display values or split contact parts. The runtime dictionary accessor depends on Node filesystem APIs.
- p4 imports p2 metadata for localized pages. p5 owns redirect and error pages, CI origin, serialized sitemap and SEO checks, and the final combined feature document. It adds its Next config field to the p2 config.
- Task 05 creates a local ignored copy of the example environment only if needed. CI receives the origin in p5.
- D25 assigns project prose review to SPEC-002. This plan uses only Appendix B and the linked bootstrap project's approved facts.

## Proto-Spec Candidates

None. The remaining projects, page fields, aggregate rules and copy review already belong to SPEC-002.
