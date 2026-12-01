# Plan audit for SPEC-001a site foundation

- Audited 2026-12-01.
- Inputs include the approved spec, the estimate and owner checkpoint, D28, the five interface ledgers and task manifests, the installed Next.js guides, and the current branch.
- Verdict **ALIGNED**.

## 1. Findings and fixes applied

| # | Type | Where | Finding | Fix |
|---:|---|---|---|---|
| 1 | Match | p2/01, p2/04, p2/06, p5/04 | Thai combining marks were missing in seed copy and test expectations. | Copied all 23 English and Thai dictionary values from Appendix A, restored the project copy and Appendix B labels, and corrected the loader, SEO and browser expectations. |
| 2 | Coverage | p2/01 | A changed English key could hit a dictionary length assertion before the key difference was reported. | Report the actual key differences in both directions before checking the count. |
| 3 | Standards | p2/05, p5/05 | An insecure fixture and URL interpolation could trigger the plan's own documentation scan. | Construct the negative fixture at runtime and put the Lighthouse loopback origin in a separate string. |
| 4 | Executor bar | p1/05, p3/01 | The one-off scripts needed an explicit containment check before deleting generated scratch directories. The original qpdf hint assumed it still needed installation. | Check the generated directories against the resolved temporary root. Give the executor the installed qpdf 12.4.2 PATH and exact version check. |
| 5 | Harness | p4/01 | The build-test exclusion could replace the Vitest defaults. The acceptance assertions need the same canonical origin as the build. | Keep the defaults, exclude build tests from the ordinary suite and load untracked local environment data in the export config. CI can supply the value directly. |
| 6 | Existence and match | p5/00, p5/01 | The ledger omitted the root and 404 export test. The special pages needed the shared skip link and the explicit body font classes. | Register the test and p4 `SkipLink` dependency. Use the shared link and the same body theme classes on both special pages. |
| 7 | Coverage | p4/04, p5/03 | The keyboard tests sampled four of the eight pages. The asset test allowed approved outbound URLs on any anchor and missed general CSS URLs. | Check all eight pages. Scope each outbound exception to its approved location and scan stylesheet URLs for foreign origins. |
| 8 | Executor bar | p5/04 | A bare dependency install left the axe resolution to the execution environment. | Specify `@axe-core/playwright@4.14.1` as an exact dev dependency and preserve the generated lockfile. |
| 9 | Ownership | p5/NN | A planned deployment document addition exceeded the estimate's identified edit. | Leave existing deployment instructions in place and put the pending live 308 and hosted SEO checks in the handoff and feature doc. |

The local plan order is linear on `plan/spec-001a`. The estimate permits p2 and p3 to execute in parallel, but a serial order avoids simultaneous writes to the architecture table and makes the local environment prerequisite explicit. p1 builds the guard and CV first. p2 supplies validated data and metadata. p3 supplies the theme and fonts and wires them into the placeholder. p4 replaces the placeholder and defines the export test runner. p5 adds its separate root and 404, modifies the already validated Next config, adds CI and test coverage, then writes the combined feature record.

The planned package changes occur in p2 for Zod, p4 for the `test:build` script, and p5 for the axe dev dependency. The p4 config edit keeps p2's packages and p5's install keeps all previous script and lockfile changes. The p1 documentation reword precedes p2's content-model additions. The standards and architecture edits have separate anchors. Each plan concludes with its documentation task. All executor aliases are haiku/low or sonnet/medium. The runner selects the corresponding available Codex model and effort.

## 2. Global execution order

| Order | Plan | Task |
|---:|---|---|
| 1 | p1 | `01_TEXT_AND_CLI.md` |
| 2 | p1 | `02_BINARY_METADATA.md` |
| 3 | p1 | `03_REWORD_DOCUMENTATION.md` |
| 4 | p1 | `04_BIOME_RULE.md` |
| 5 | p1 | `05_WEB_CV.md` |
| 6 | p1 | `06_DOCUMENTATION.md` |
| 7 | p2 | `01_SEED_CONTENT.md` |
| 8 | p2 | `02_STRICT_SCHEMAS.md` |
| 9 | p2 | `03_LOCALE_PATHS.md` |
| 10 | p2 | `04_CONTENT_LOADER.md` |
| 11 | p2 | `05_SITE_URL.md` |
| 12 | p2 | `06_PAGE_METADATA.md` |
| 13 | p2 | `07_CRAWLER_FILES.md` |
| 14 | p2 | `08_DOCUMENTATION.md` |
| 15 | p3 | `01_FONT_FILES.md` |
| 16 | p3 | `02_FONT_MODULE.md` |
| 17 | p3 | `03_THEME_TOKENS.md` |
| 18 | p3 | `04_SITE_ICON.md` |
| 19 | p3 | `05_PLACEHOLDER_WIRING.md` |
| 20 | p3 | `NN_DOCUMENTATION.md` |
| 21 | p4 | `01_BUILD_OUTPUT.md` |
| 22 | p4 | `02_FOOTER.md` |
| 23 | p4 | `03_HEADER.md` |
| 24 | p4 | `04_LOCALE_ROUTES.md` |
| 25 | p4 | `05_DOCUMENTATION.md` |
| 26 | p5 | `01_ROOT_AND_NOT_FOUND.md` |
| 27 | p5 | `02_VERCEL_AND_CI.md` |
| 28 | p5 | `03_EXPORT_REGRESSIONS.md` |
| 29 | p5 | `04_ACCESSIBILITY_AND_ROUTING.md` |
| 30 | p5 | `05_FINAL_VALIDATION.md` |
| 31 | p5 | `NN_DOCUMENTATION.md` |

## 3. Acceptance criteria coverage

| Criterion | Planned test or check |
|---|---|
| AC1 | p4/04 `frame-routes.test.ts` validates both locale route sets. p5/03 checks the final export. |
| AC2 | p4/04 checks document languages and trailing slashes on internal page links. File links and same-page fragment references retain native forms. |
| AC3 | p5/01 checks root meta refresh, noindex and link markup. p5/04 exercises refresh with and without JavaScript. |
| AC4 | p5/02 asserts the redirect config and header inventory, and verifies the header block diff. Owner verifies live redirects after deployment. |
| AC5 | p4/04 `frame-navigation.spec.ts` follows TH on the project and checks its current-language markup. |
| AC6 | p5/04 checks status 404 and the bilingual response at invalid locale and project URLs. |
| AC7 | p4/04 `frame-menu.spec.ts` verifies keyboard opening, link inventory, Escape focus and desktop resize. |
| AC8 | p4/04 follows Projects from the open panel and checks the destination and closed state. |
| AC9 | p4/04 opens and closes the native popover without JavaScript and checks the no-script note and remaining channels. |
| AC10 | p4/02 and p4/04 verify hydrated contact links, including the owner-approved international telephone target. |
| AC11 | p5/03 searches all export files for contiguous email and telephone variants. |
| AC12 | p5/03 checks exported HTML and stylesheet resource origins and approved outbound anchors. |
| AC13 | p4/04 starts the CV download and asserts response status and content type. |
| AC14 | p2/04 mutates the Thai title and asserts `ContentError` with the JSON filename and field path. |
| AC15 | p2/02 tests strict shapes. p2/04 checks invalid and valid periods and invalid extra key, HTTP URL and slug through the loader. |
| AC16 | p2/01 names differing dictionary keys. p2/04 checks missing and unexpected keys through the loader. |
| AC17 | p2/04 passes a missing CV path and asserts the profile field in the error. |
| AC18 | p2/05 tests origin parsing and the actual config load, then checks four builds. p5/03 verifies serialized URLs use the normalized origin. |
| AC19 | p2/07 tests the crawler route data. p5/03 checks final sitemap, robots and page metadata with the canonical origin. |
| AC20 | p5/01 parses `404.html` for styling, bilingual sections and both home links. p5/04 checks styled browser output. |
| AC21 | p1/01 builds prohibited fixtures in memory and checks exact CLI diagnostics in a temporary Git repository. |
| AC22 | p1/02 checks compressed PDF Info and XMP, PNG metadata chunks and JPEG markers, with clean controls. |
| AC23 | p1/05 scans the sanitized public CV and runs `npm run check`. |
| AC24 | p5/04 runs axe on the five page types for both locale URL sets and fails on serious or critical findings. |
| AC25 | p5/05 records mobile performance, accessibility and best practices on the two target pages. Owner obtains hosted SEO scores after deployment. |
| AC26 | p5/02 checks both existing job names, inherited environment and post-build test ordering. Both actual GitHub checks must pass on the authorized pull request. |
| AC27 | p4/04 tests first Tab and Enter on all eight localized pages. |
| AC28 | p4/04 parses the locale pages for their headings, home contact section and build-year footer. |
| AC29 | p3/03 checks literal and palette restrictions in source and compiles the theme. p5/03 verifies all final CSS token values. |
| AC30 | p3/01 checks file hashes, licenses and origin records. p3/05 and p5/03 inspect local woff2 build assets. |
| AC31 | p1/04 uses a synthetic component and the installed Biome CLI to prove the rule is an error. |
| AC32 | p3/04 checks icon source and removes the favicon. p5/03 checks exported icon bytes and page icon links. |

## 4. Verification scope

The audit parsed 70 TypeScript, JavaScript and JSON fences, including config inserts in their enclosing syntax. A strict TypeScript program over the projected file graph checked the cross-plan imports and shapes. The check used the repository's installed compiler and exact planned Zod and axe versions from the local npm cache in an external temporary directory. The planned Markdown scan returned zero findings after the specified historical substitutions. The detector returned zero findings on the existing tracked JPEG. The current application baseline passed `npm run check` and all 15 Vitest tests earlier in the resumed session.

Next.js route generation, production export, native browser behavior, CV sanitization, Lighthouse, remote CI, and live redirects remain execution or verification checks. No planned task was applied to the application or committed during this audit. The already recorded font spike results belong to the earlier planning session.

## 5. Open questions and proto-specs

None. The owner checkpoint resolves the CV, font location and telephone target. No plan listed a new proto-spec. SPEC-001b and SPEC-002 retain their recorded scope.

## 6. Execution deviation on p1 task 04

The initial executor applied the explicit Biome error rule. The existing test's stdin invocation returned exit 1 with a generic diagnostic. Biome 2.4.2 did that with both `lint` and `check`, including with the JSON reporter and a single rule selected.

The first retry used a synthetic TSX file. Biome's JSON reporter included the category and severity, but the test could not parse a native Windows path with unescaped backslashes.

The task keeps the temporary file and uses `biome lint --reporter=github --colors=off --only=security/noDangerouslySetInnerHtml`. With the same native temporary path, the violating fixture returned exit 1 and an annotation beginning `::error title=lint/security/noDangerouslySetInnerHtml,`. The clean control returned exit 0 with empty output. The test checks that annotation prefix and removes its fixture and empty directory. The existing explicit-config assertion and full `npm run check` remain part of the task.

Reaudit verdict **ALIGNED**. The retry changes only this test and preserves the applied configuration. A fresh executor runs the task's green checks before marking it complete.

## 7. Temporary-directory cleanup follow-up

p1/01, p2/04 and p4/01 now create their fixtures under the resolved temporary root. Before recursive cleanup they resolve the generated path again and require the original path, the exact temporary parent and the task's fixed filename prefix. Both cleanup paths in the p2 helper call the same checked function. The p4 hook skips cleanup when setup never acquired a directory.

p1/01 already ran. A fresh isolated executor applies this exact patch to the existing test before the p1 documentation task. Preserve the existing guard, allowlist and completed task evidence.

```diff
diff --git a/tests/public-safe.test.ts b/tests/public-safe.test.ts
--- a/tests/public-safe.test.ts
+++ b/tests/public-safe.test.ts
@@ -1,6 +1,6 @@
 import { spawnSync } from "node:child_process";
-import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
+import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
 import { tmpdir } from "node:os";
-import { join, resolve } from "node:path";
+import { basename, dirname, join, resolve } from "node:path";
 import { expect, it } from "vitest";
 import { findViolations } from "../scripts/check-public-safe";
@@ -67,7 +67,8 @@
   expect(scan(ip, "tests/fake.ts")).toEqual([]);
 });
 it("prints only the location and rule on stderr", () => {
-  const cwd = mkdtempSync(join(tmpdir(), "public-safe-"));
+  const tempRoot = realpathSync(tmpdir());
+  const cwd = mkdtempSync(join(tempRoot, "public-safe-"));
   try {
     expect(spawnSync("git", ["init", "-q"], { cwd }).status).toBe(0);
     mkdirSync(join(cwd, "content"));
@@ -81,6 +82,10 @@
     expect(result.stdout).toBe("");
     expect(result.stderr.trim()).toBe("content/fixture.txt:2: email-not-allowed");
   } finally {
-    rmSync(cwd, { recursive: true, force: true });
+    const target = realpathSync(cwd);
+    if (target !== cwd || dirname(target) !== tempRoot || !basename(target).startsWith("public-safe-")) {
+      throw new Error("Unexpected public-safe test temporary directory");
+    }
+    rmSync(target, { recursive: true, force: true });
   }
 });
```

Format `tests/public-safe.test.ts` with `npx --no-install biome check --write tests/public-safe.test.ts`. Run `npm test -- tests/public-safe.test.ts`, `npm run check` and `git diff --check`. All commands must exit zero. The existing test proves redacted CLI output and exercises the checked cleanup after creating its temporary repository. The follow-up changes only cleanup, so retain the original test-first evidence.

Reaudit verdict **ALIGNED**. p2 and p4 executors apply their updated fixtures in normal order. No new acceptance criterion or proto-spec is needed.

### p1 cleanup retry

After applying the first cleanup patch, Biome rejected the inline throw with `lint/correctness/noUnsafeFinally`. Preserve the path checks and recursive delete in a separate function. Apply only the patch below to the currently formatted test. The p2 and p4 checks already run outside `finally`.

```diff
diff --git a/tests/public-safe.test.ts b/tests/public-safe.test.ts
--- a/tests/public-safe.test.ts
+++ b/tests/public-safe.test.ts
@@ -66,7 +66,20 @@
   expect(scan(ip, "docs/reference/old.md")).toEqual([]);
   expect(scan(ip, "tests/fake.ts")).toEqual([]);
 });
+
+function removePublicSafeFixture(cwd: string, tempRoot: string): void {
+  const target = realpathSync(cwd);
+  if (
+    target !== cwd ||
+    dirname(target) !== tempRoot ||
+    !basename(target).startsWith("public-safe-")
+  ) {
+    throw new Error("Unexpected public-safe test temporary directory");
+  }
+  rmSync(target, { recursive: true, force: true });
+}
+
 it("prints only the location and rule on stderr", () => {
   const tempRoot = realpathSync(tmpdir());
   const cwd = mkdtempSync(join(tempRoot, "public-safe-"));
   try {
@@ -82,14 +95,6 @@
     expect(result.stdout).toBe("");
     expect(result.stderr.trim()).toBe("content/fixture.txt:2: email-not-allowed");
   } finally {
-    const target = realpathSync(cwd);
-    if (
-      target !== cwd ||
-      dirname(target) !== tempRoot ||
-      !basename(target).startsWith("public-safe-")
-    ) {
-      throw new Error("Unexpected public-safe test temporary directory");
-    }
-    rmSync(target, { recursive: true, force: true });
+    removePublicSafeFixture(cwd, tempRoot);
   }
 });
```

Run `npx --no-install biome check --write tests/public-safe.test.ts`, `npm test -- tests/public-safe.test.ts`, `npm run check` and `git diff --check`. Reaudit verdict **ALIGNED**. The installed Biome linter accepted the exact patched test in an external temporary directory.

## 8. Tagged PDF metadata deviation

The sanctioned CV rewrite removed Info and XMP, but the guard still rejected the two `/Title` names in the decoded object stream. The deviation probe classified one as a role-map key with a name value and the other as the `/S` value of a structure element. Both are part of the tagged PDF. Recompression preserved them. [Reproduction and scratch evidence](../battlegrounds/SPEC-001a-p1-public-safe-guard/05_WEB_CV/deviation.md)

Task 02 keeps the unconditional Info, other Info-field and XMP checks. Its revised predicate flags `/Title` with a literal string, hex string or possible indirect value. It handles PDF whitespace, comments and escaped names. The scan still checks raw and decoded bytes. Existing signatures, CLI diagnostics, stream checks and image rules are intact. The scratch probe passed all 19 detector controls with the revised predicate, including four tagged fixtures also checked by qpdf. With the old predicate, the two clean tagged controls failed as expected. Strict TypeScript found zero diagnostics over the exact proposed retry edits. The installed Biome CLI accepted the external copies with lint and check.

Reaudit verdict **ALIGNED**. Rerun p1 task 02 first. Insert only the named new regression block in the existing metadata tests and replace only `pdfMetadata` in the existing guard. Keep the original imports, other detector code and CLI wiring. After its tests and standards checks pass, retry p1 task 05 against the approved web CV. The scratch rewrite preserved the source hash and page count, passed qpdf and the predicate, and left the contracted public destination absent. The task 05 executor writes and verifies that destination. This deviation adds no dependency or scope.

## 9. Header trailing-slash deviation

In p4 task 03, `tests/frame-header.test.tsx` and the four header components matched the plan and passed Biome, but both tests failed in Vitest because `next/link` stripped trailing slashes from `/en/about/`, `/en/projects/`, `/en/#contact`, and `/th/projects/maemorkratai-tarot/`. `next.config.ts` sets `trailingSlash: true`, which Next injects at compile time via `process.env.__NEXT_TRAILING_SLASH` in `node_modules/next/dist/build/define-env.js`. Under Vitest, that flag is unset, so `node_modules/next/dist/client/normalize-trailing-slash.js` falls into `removeTrailingSlash`. [Reproduction and candidate evaluation](../battlegrounds/SPEC-001a-p4-app-frame/03_HEADER/deviation.md)

The resolution adds `env: { __NEXT_TRAILING_SLASH: "true" },` inside `test` in `vitest.config.mts`, keeping task 01's `exclude` rule and all five `03_HEADER` files unchanged. Using Vitest's `test.env` option preserves real `next/link` execution, avoids duplicating `vi.stubEnv` per test file, avoids Vite `define` mismatches between transformed source files and externalized Next CommonJS modules, survives `vi.unstubAllEnvs()` in `afterEach`, and leaves `vitest.build.config.mts`, p4 task 04, and p5 unaffected because build and E2E checks inspect artifacts exported by `next build`. Extending `vitest.config.mts` with that flag in a temporary scratch run passed all 21 test files and 133 tests, including `tests/frame-header.test.tsx` and `tests/site-url.test.ts`, and an external copy of the updated `vitest.config.mts` passed `biome check`.

Reaudit verdict **ALIGNED**. A fresh executor retries p4 [task 03](SPEC-001a-p4-app-frame/03_HEADER.md) on the untouched repository state, verifies the red failure against current code, applies the `vitest.config.mts` edit, verifies the existing five task files match the plan, and runs the task's formatting, Vitest, `npm run check`, and `git diff --check` verifications before marking `03_HEADER` complete in `00_OVERVIEW.md` and continuing to task 04. This deviation adds no dependency or scope.

