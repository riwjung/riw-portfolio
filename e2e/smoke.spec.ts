import { expect, test } from "@playwright/test";

test("home page renders under the production headers without errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  const response = await page.goto("/en/");
  expect(response?.headers()["content-security-policy"]).toContain("default-src 'self'");
  await expect(page.getByRole("heading", { level: 1, name: "Sawettachat Suthum" })).toBeVisible();
  await expect(page.locator('footer a[href^="mailto:"]')).toBeVisible();
  expect(errors).toEqual([]);
});
