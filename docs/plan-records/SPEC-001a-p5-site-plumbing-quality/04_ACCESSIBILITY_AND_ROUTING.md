---
model: sonnet
effort: medium
reason: Complete browser acceptance suites and the approved axe development dependency.
---

# Task 04: Browser routing and accessibility

Read `00_OVERVIEW.md`. The existing Playwright config serves `out/` with the production headers. Do not use an unrelated process already occupying port 4010; stop and report that conflict.

## Harness

Create both test files below before adding the missing package. Keep p4's `frame-*.spec.ts` suites and existing smoke test intact.

## Tests

Create `e2e/plumbing-routing.spec.ts`:

```ts
import { expect, test } from "@playwright/test";

test("root refresh reaches English with JavaScript enabled", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/en\/$/);
  await expect(page.getByRole("heading", { level: 1, name: "Sawettachat Suthum" })).toBeVisible();
});

test("root refresh also works without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  try {
    const page = await context.newPage();
    await page.goto("/");
    await expect(page).toHaveURL(/\/en\/$/);
    await expect(page.getByRole("heading", { level: 1, name: "Sawettachat Suthum" })).toBeVisible();
  } finally {
    await context.close();
  }
});

for (const path of ["/fr/", "/en/projects/nope/", "/th/projects/nope/"]) {
  test(`unknown path ${path} returns a styled bilingual 404`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: "Page not found", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "ไม่พบหน้านี้", exact: true })).toBeVisible();
    await expect(page.locator('section[lang="en"] a')).toHaveAttribute("href", "/en/");
    await expect(page.locator('section[lang="th"] a')).toHaveAttribute("href", "/th/");
    expect(
      await page.locator("body").evaluate((body) => getComputedStyle(body).backgroundColor),
    ).toBe("rgb(245, 246, 251)");
  });
}
```

Create `e2e/a11y.spec.ts`:

```ts
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const lang of ["en", "th"]) {
  for (const path of [
    "",
    "about/",
    "projects/",
    "projects/maemorkratai-tarot/",
    "does-not-exist/",
  ]) {
    test(`axe has no serious or critical violations at /${lang}/${path}`, async ({ page }) => {
      await page.goto(`/${lang}/${path}`);
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const result = await new AxeBuilder({ page }).analyze();
      const severe = result.violations.filter(
        (violation) => violation.impact === "serious" || violation.impact === "critical",
      );
      expect(severe).toEqual([]);
    });
  }
}
```

## Red

Run `npx playwright test e2e/a11y.spec.ts --list`. The missing `@axe-core/playwright` import prevents discovery. If the approved dependency is already present, record that precondition and proceed without uninstalling it.

## Implementation

Run `npm install --save-dev --save-exact @axe-core/playwright@4.14.1`. Commit candidates from this operation are only the dependency entry and the lockfile. Do not add Lighthouse, a new UI library or another browser test runner. Run `npm audit --audit-level=high`; a high or critical advisory is a defect to resolve before completion.

No app code is supplied here because earlier plans own it. When an acceptance suite exposes a defect, route it through the deviation workflow to the owning plan rather than weakening the suite.

## Green

Format both test files with Biome. Run `npm run check`, `npm test`, `npm run build`, `npm run test:build` and `npm run e2e:local`. The new suites cover both root modes, three invalid routes, and five page types in each locale. Existing frame suites retain ownership of menu, language, contact, keyboard and CV checks.
