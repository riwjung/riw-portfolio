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
  { path: "/en/", heading: "Sawettachat Suthum (Riw)" },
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
