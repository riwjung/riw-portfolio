import { expect, test } from "@playwright/test";

test("language switch stays on the project and marks the new locale", async ({ page }) => {
  await page.goto("/en/projects/maemorkratai-tarot/");
  await page.getByRole("link", { name: "TH", exact: true }).click();
  await expect(page).toHaveURL(/\/th\/projects\/maemorkratai-tarot\/$/);
  await expect(page.locator('nav:visible [aria-current="true"]')).toHaveText("TH");
  await expect(page.getByRole("link", { name: "TH", exact: true })).toHaveCount(0);
});

for (const lang of ["en", "th"]) {
  for (const path of ["", "about/", "projects/", "projects/maemorkratai-tarot/"]) {
    const url = `/${lang}/${path}`;
    test(`first Tab and Enter reach main at ${url}`, async ({ page }) => {
      await page.goto(url);
      await page.keyboard.press("Tab");
      const skip = page.locator('a[href="#main"]');
      await expect(skip).toBeFocused();
      await expect(skip).toBeInViewport();
      await page.keyboard.press("Enter");
      await expect(page.locator("main")).toBeFocused();
    });
  }
}

test("CV button downloads the served PDF", async ({ page, request }) => {
  await page.goto("/en/");
  const downloadEvent = page.waitForEvent("download");
  await page.locator("header nav:visible").getByRole("link", { name: "Download CV" }).click();
  const download = await downloadEvent;
  expect(await download.failure()).toBeNull();
  expect(new URL(download.url()).pathname).toBe("/cv/Sawettachat_Suthum_CV.pdf");
  const response = await request.get(download.url());
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/pdf");
});

for (const path of ["/fr/", "/en/projects/missing-project/"]) {
  test(`unexported route returns 404 for ${path}`, async ({ request }) => {
    expect((await request.get(path)).status()).toBe(404);
  });
}
