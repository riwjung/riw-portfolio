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
