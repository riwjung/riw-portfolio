# Locale app frame

Read this file before executing any p4 task. Execute only after the plan auditor records ALIGNED and p1, p2 and p3 have passed their verification. This plan covers R1, R2, R6 to R15 including R10a, R17 to R19, and AC1, AC2, AC5, AC7 to AC10, AC13, AC27 and AC28. R7 has additional unknown-route tests in p4 and the bilingual 404 belongs to p5. Use one executor per numbered task in order.

## Task manifest

| Task | Executor | Result |
|---|---|---|
| [x] 01_BUILD_OUTPUT | sonnet/medium | Export readers and separate Vitest discovery |
| [x] 02_FOOTER | sonnet/medium | Public channels, browser-assembled email and telephone |
| [x] 03_HEADER | sonnet/medium | Shared navigation, localized popover, skip link and Vitest trailing-slash config |
| [x] 04_LOCALE_ROUTES | sonnet/medium | Atomic replacement of placeholder, page metadata and production-browser acceptance |
| [x] 05_DOCUMENTATION | haiku/low | Installed routes, menu behavior and export-test commands |

## Interface Ledger

| Task | Files | Exports and dependencies |
|---|---|---|
| 01 | `package.json`, `vitest.config.mts`, `vitest.build.config.mts`, `tests/helpers/build-output.ts`, `tests/build-output-helper.test.ts` | `OUT_DIR = "out"`, `listOutFiles(): string[]`, `readOutText(relPath: string): string`, `readOutBytes(relPath: string): Uint8Array`. Scripts `npm test` and `npm run test:build` select disjoint sets. |
| 02 | `src/components/{ContactLinks,Footer}.tsx`, `tests/frame-footer.test.tsx` | `Footer({lang}: {lang: Locale})` consumes loadProfile and getDictionary. `ContactLinks({emailParts,phoneParts,emailLabel,phoneLabel,note})` takes two string arrays and three strings. Its two description-list groups can also be placed inside a dl in the SPEC-002 contact band. |
| 03 | `vitest.config.mts`, `src/components/{Header,MobileMenu,LanguageSwitch,SkipLink}.tsx`, `tests/frame-header.test.tsx` | Sets `test.env.__NEXT_TRAILING_SLASH = "true"` in `vitest.config.mts` while preserving task 01's `exclude` rule so `next/link` matches `next.config.ts`. `Header({lang})`, `SkipLink({lang})` accept Locale. `MobileMenu({label,children})` takes string and ReactNode. `LanguageSwitch({lang,label,targets})` takes Locale, string and a record of current to alternate paths. Header calls loadProfile, getDictionary, listSitePaths, localePath and swapLocale on the server. |
| 04 | `src/lib/route-locale.ts`, `src/app/[lang]/layout.tsx`, `src/app/[lang]/{page,about/page,projects/page,projects/[slug]/page}.tsx`, `tests/build/frame-routes.test.ts`, `e2e/{smoke,frame-menu,frame-navigation}.spec.ts` | `readLocale(value:string): Locale`, `LocalePageProps = {params: Promise<{lang:string}>}`. Default layout consumes fontVariableClassNames and imports globals.css. Layout and project page export dynamicParams=false and generateStaticParams. All four pages export generateMetadata and their default page. Removes `src/app/{layout,page}.tsx` and `tests/home.test.tsx`. |
| 05 | `docs/context/03-architecture.md`, `docs/knowledges/code-standards.md` | Architecture section and harness note consumed by p5's consolidated feature documentation. |

## Cross-Plan Assumptions

- p1 supplies the metadata-free public CV and enables the no-dangerous-HTML rule. p4 reads the validated relative CV path.
- p2 supplies the exact locale list, boolean locale guard, dictionary keys, path helpers, content loaders and SEO helpers defined by the estimate. Client components import only the Locale type. Header sends a finite map of alternate pathname links so the browser needs neither the content loader nor Node filesystem modules. `NEXT_PUBLIC_SITE_URL` is supplied by the environment or untracked .env.local.
- p3 supplies its Theme B stylesheet, responsive Tailwind utilities, icon and joined font variables. Task 04 removes the temporary root that currently applies them.
- p5 adds the top-level root route and global 404, configures CI and scans all exported bytes for contiguous contact values. The p4 build suite runs against the same output and its jsdom configuration exposes DOMParser. No plan changes the export folder name or Playwright port.
- Appendix F and the owner checkpoint set the breakpoint at 768 px, the contact href to international format, the CV to download, and the copyright line to the build year. Relative fragment and file links have their native forms. External anchors use both rel tokens.

## Decisions and verification

D13, D18, D19, D21, D22 and D26 settle the contact, navigation, static-layout and keyboard architecture. The [implementation record](../../battlegrounds/SPEC-001a-p4-app-frame/03_HEADER/debate.md) records the client boundary and responsive rules, and the [deviation record](../../battlegrounds/SPEC-001a-p4-app-frame/03_HEADER/deviation.md) records the Vitest trailing-slash environment fix. The route replacement and its integration specs land together so no intermediate route tree mixes root layouts. Exercise native dismissal, focus and no-script behavior in the browser. The verifier also checks Firefox and Safari according to D22.

## Proto-Spec Candidates

None. SPEC-002 already owns real content and the contact band. SPEC-001b owns the CSP hashes.
