---
model: sonnet
effort: medium
reason: Exact browser checks for legitimate scripts, document continuity and CSP enforcement.
---

# Task 03. Verify CSP and client navigation in Chromium

Read [the overview](00_OVERVIEW.md) and finish Tasks 01 and 02 first. This task covers R3 and R4 and verifies AC2 and AC3. It uses Playwright's existing static server with the response headers from `vercel.json`.

## Harness

Use the existing Chromium project and the Playwright `page` fixture. The event monitor starts before the first `goto`. It records page errors, error console messages, HTTP errors and browser CSP violations. It waits for a quiet period after visible rendering or navigation so queued prefetch responses also count. The unknown-route cases in `e2e/plumbing-routing.spec.ts` still assert the actual HTTP 404 status.

## Tests

Replace `e2e/smoke.spec.ts` with this exact file.

```typescript
import { expect, type Page, type Request, test } from "@playwright/test";

type CspViolation = {
  blockedURI: string;
  disposition: string;
  effectiveDirective: string;
};
type ObservedDocument = Document & { cspViolations: CspViolation[] };

async function watchPage(page: Page) {
  const errors: string[] = [];
  const requests = new Set<Request>();
  let lastRequestActivity = performance.now();

  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("response", (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  page.on("request", (request) => {
    requests.add(request);
    lastRequestActivity = performance.now();
  });
  function finishRequest(request: Request) {
    requests.delete(request);
    lastRequestActivity = performance.now();
  }
  page.on("requestfinished", finishRequest);
  page.on("requestfailed", finishRequest);

  await page.addInitScript(() => {
    const observed = document as ObservedDocument;
    observed.cspViolations = [];
    observed.addEventListener("securitypolicyviolation", (event) => {
      const { blockedURI, disposition, effectiveDirective } = event;
      observed.cspViolations.push({ blockedURI, disposition, effectiveDirective });
    });
  });

  const violations = () => page.evaluate(() => (document as ObservedDocument).cspViolations);
  async function expectClean() {
    const start = performance.now();
    await expect
      .poll(() => {
        const quietFor = performance.now() - Math.max(start, lastRequestActivity);
        return requests.size === 0 && quietFor >= 500;
      })
      .toBe(true);
    expect(errors).toEqual([]);
    expect(await violations()).toEqual([]);
  }

  return { expectClean, violations };
}

async function expectHydratedFooter(page: Page) {
  await expect(page.locator('footer a[href^="mailto:"]')).toBeVisible();
  await expect(page.locator('footer a[href^="tel:"]')).toBeVisible();
}

const pages = [
  { path: "/en/", heading: "Sawettachat Suthum" },
  { path: "/th/about/", heading: "เกี่ยวกับ" },
  { path: "/en/projects/maemorkratai-tarot/", heading: "MaeMorKratai Center" },
  { path: "/404/", heading: "Page not found" },
] as const;

for (const { path, heading } of pages) {
  test(`${path} renders under both CSP policies without errors`, async ({ page }) => {
    const { expectClean } = await watchPage(page);
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    expect(response?.headers()["content-security-policy"]).toContain("default-src 'self'");
    await expect(page.getByRole("heading", { level: 1, name: heading, exact: true })).toBeVisible();
    if (path === "/404/") {
      await expect(page.getByRole("heading", { name: "ไม่พบหน้านี้", exact: true })).toBeVisible();
      await expect(page.locator('section[lang="en"] a')).toHaveAttribute("href", "/en/");
      await expect(page.locator('section[lang="th"] a')).toHaveAttribute("href", "/th/");
    } else {
      await expectHydratedFooter(page);
    }
    await expectClean();
  });
}

test("the About link navigates within the original document without errors", async ({ page }) => {
  const { expectClean } = await watchPage(page);
  await page.goto("/en/");
  await expectHydratedFooter(page);
  const originalDocument = await page.evaluateHandle(() => document);
  try {
    await page
      .locator("header nav:visible")
      .getByRole("link", { name: "About", exact: true })
      .click();
    await expect(page).toHaveURL(/\/en\/about\/$/);
    await expect(page.getByRole("heading", { level: 1, name: "About", exact: true })).toBeVisible();
    await expectHydratedFooter(page);
    expect(await originalDocument.evaluate((original) => original === document)).toBe(true);
    await expectClean();
  } finally {
    await originalDocument.dispose();
  }
});

test("CSP blocks a new inline script and emits an enforced violation", async ({ page }) => {
  const { expectClean, violations } = await watchPage(page);
  await page.goto("/en/");
  await expectHydratedFooter(page);
  await expectClean();

  await page.evaluate(() => {
    const script = document.createElement("script");
    script.textContent = 'document.documentElement.dataset.cspCanary = "ran";';
    document.body.append(script);
  });

  await expect(page.locator("html")).not.toHaveAttribute("data-csp-canary", "ran");
  await expect.poll(violations).toContainEqual({
    blockedURI: "inline",
    disposition: "enforce",
    effectiveDirective: "script-src-elem",
  });
});
```

## Red

Run the following commands from the repo root. Install Chromium first with `npx playwright install chromium` if local Playwright cannot launch it.

```sh
npx --no-install next build
node --input-type=module -e "import { publishDottedSegmentFiles } from './scripts/next-export-segments.ts'; publishDottedSegmentFiles('out', '.next');"
npx playwright test e2e/smoke.spec.ts --grep "CSP blocks a new inline script"
```

The control export has normalized segment URLs and has no injected meta CSP. The last command fails because the canary runs and sets `data-csp-canary="ran"` under the response policy alone.

To reproduce the Windows navigation baseline, run `npx playwright test e2e/smoke.spec.ts --grep "the About link" --workers=1` immediately after the raw Next build above, before publishing the dotted files. The navigation and document identity checks pass. The clean-page check fails on the five prefetch HTTP 404s from the nested export paths.

## Implementation

Task 02 already provides the production behavior. `npm run e2e:local` regenerates `out/` and applies the complete post-build step. Keep Chromium's normal CSP enforcement for both tests.

## Green

Run `npm run e2e:local`. All six smoke cases and the existing Playwright suite pass. Run `npm run check` and `git diff --check`. Both exit zero. Record this as local AC2 and AC3 evidence. Task NN lists the evidence needed to close AC8.
