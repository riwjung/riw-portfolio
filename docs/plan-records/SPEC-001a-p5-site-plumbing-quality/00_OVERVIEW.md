# Plan p5: Site plumbing and acceptance checks

- Spec: [SPEC-001a](../../specs/SPEC-001a-site-foundation.md), APPROVED, Spectre audit PASSED.
- Contract: [estimate](../SPEC-001a-site-foundation-ESTIMATE.md).
- Depends on p4 and all its prerequisites. State: aligned in the global audit. Execution starts after p4.
- Owns R3, R4, R5, R16, R22, R33, R39, R40 and R41. Acceptance coverage is recorded in the global plan audit.

Read this overview before every task. Keep the existing branch and all completed p1 through p4 work. Do not commit, push, publish or deploy.

## Task manifest

| Order | Task | Model | Effort | Prerequisite |
|---|---|---|---|---|
| 1 | [x] `01_ROOT_AND_NOT_FOUND.md` | sonnet | medium | All p4 tasks |
| 2 | [x] `02_VERCEL_AND_CI.md` | sonnet | medium | 01 |
| 3 | [x] `03_EXPORT_REGRESSIONS.md` | sonnet | medium | p4 build harness, 01 and 02 |
| 4 | [x] `04_ACCESSIBILITY_AND_ROUTING.md` | sonnet | medium | 03 |
| 5 | [x] `05_FINAL_VALIDATION.md` | sonnet | medium | 04 |
| 6 | [x] `NN_DOCUMENTATION.md` | sonnet | medium | 05 |

The estimate's task counts were estimates. This manifest groups related complete file changes into six tasks without dropping requirements. Model names are repository Claude aliases; the Codex runner explicitly selects available equivalents.

## Interface Ledger

| Task | Creates or edits | Consumes |
|---|---|---|
| 01 | `src/app/(root)/layout.tsx`, `src/app/(root)/page.tsx`, `src/app/global-not-found.tsx`, `tests/build/root-and-not-found.test.ts`; edits `next.config.ts` | p2 `getDictionary`, `localePath`; p3 `fontVariableClassNames`; p4 `SkipLink`; preserves p2 `getSiteUrl()` configuration validation |
| 02 | Edits `vercel.json`, `.github/workflows/ci.yml`; creates `tests/site-plumbing-config.test.ts` | Existing five security headers; p4 `test:build` script |
| 03 | `tests/build/site-plumbing.test.ts` | p4 `OUT_DIR`, `listOutFiles`, `readOutText`, `readOutBytes`; p2 `listSitePaths`, `localePath`, `getSiteUrl`, `LOCALES` |
| 04 | Adds dev dependency `@axe-core/playwright@4.14.1` in `package.json` and `package-lock.json`; creates `e2e/plumbing-routing.spec.ts`, `e2e/a11y.spec.ts` | Existing Playwright config and static server; no p4 E2E edits |
| 05 | No application file; validation evidence goes to Verifier report | Existing npm commands, Chrome/Chromium and external Lighthouse CLI |
| NN | Creates `docs/knowledges/features/site-foundation.md`; appends specific lines to architecture and standards documents | Verified p1 through p5 behavior, original deployment document |

## Cross-Plan Assumptions

- p4 removes the placeholder root layout/page and adds locale roots; p5 creates the separate `(root)` root. Next.js's installed route-groups guide explicitly permits multiple roots when `/` belongs to a route group.
- The installed not-found guide requires global 404 to import its own CSS and fonts and return a complete HTML document. The flag stays experimental and is covered by export and browser tests.
- The global 404 deliberately has no canonical or hreflang because it represents every unknown URL; it is bilingual and noindex. Root redirect is also noindex and omitted from the sitemap. The eight real pages carry metadata through p2's helper.
- p2 requires `NEXT_PUBLIC_SITE_URL` at config loading. Local users copy the untracked `.env.local`; both CI jobs receive the production HTTPS origin in workflow env. Build-output metadata assertions use that explicit origin and do not guess a default.
- p4 owns the `test:build` command and config, excluding `tests/build/**` from `npm test`. 03 overrides its own environment to jsdom so its DOM parsing works even when the build runner uses Node.
- p3 uses lowercase hex values, and production CSS may shorten hex or represent equivalent RGB values. 03 reads CSS custom-property values and compares normalized sRGB values, rather than matching uppercase source strings.
- p4 splits contact data before sending client props. 03 searches every exported file, including RSC, JavaScript and binaries, for full contact strings. Do not hide a failing file by excluding it.
- The Vercel header block remains byte-identical. Local `serve.json` translates headers only; `/` refresh works locally. Live HTTP 308 checks are deferred to the owner deployment step already in `docs/deployment.md`.
- New dependency ownership is only the axe dev package. Lighthouse stays an external CLI. No additional runtime package, browser support library, analytics, CSP hash work or real page content belongs here.
- CI success, Lighthouse scores and Safari checks are evidence to collect during execution/verification; authoring a test does not satisfy an acceptance criterion.

## Proto-Spec Candidates

None. SPEC-001b and SPEC-002 already hold the deferred scope.
