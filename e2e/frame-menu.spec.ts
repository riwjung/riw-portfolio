import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 390, height: 844 } });

test("native keyboard menu closes on Escape, link activation and desktop resize", async ({
  page,
}) => {
  await page.goto("/en/");
  await expect(page.locator('footer a[href^="tel:"]')).toBeVisible();
  const button = page.getByRole("button", { name: "Menu" });
  const panel = page.locator("#mobile-navigation");
  await button.focus();
  await page.keyboard.press("Enter");
  await expect(panel).toBeVisible();
  for (const name of ["About", "Projects", "Contact", "TH", "Download CV"]) {
    await expect(panel.getByRole("link", { name, exact: true })).toBeVisible();
  }
  await expect(panel.locator("[aria-current]")).toHaveText("EN");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Escape");
  await expect(panel).toBeHidden();
  await expect(button).toBeFocused();
  await button.click();
  await page.setViewportSize({ width: 768, height: 844 });
  await expect(panel).toBeHidden();
  await expect(page.locator("#mobile-navigation:popover-open")).toHaveCount(0);
  await page.setViewportSize({ width: 1024, height: 844 });
  await expect(button).toBeHidden();
  await expect(page.getByRole("link", { name: "Projects", exact: true })).toBeVisible();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(panel).toBeHidden();
  await button.click();
  await panel.getByRole("link", { name: "Contact", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/#contact$/);
  await expect(panel).toBeHidden();
  await button.click();
  await panel.getByRole("link", { name: "Projects", exact: true }).click();
  await expect(page).toHaveURL(/\/en\/projects\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Projects");
  await expect(panel).toBeHidden();
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("opens and closes the menu and leaves the public contacts available", async ({ page }) => {
    await page.goto("/en/projects/maemorkratai-tarot/");
    const button = page.getByRole("button", { name: "Menu" });
    const panel = page.locator("#mobile-navigation");
    await button.focus();
    await page.keyboard.press("Space");
    await expect(panel).toBeVisible();
    await expect(panel.getByRole("link", { name: "TH", exact: true })).toHaveAttribute(
      "href",
      "/th/projects/maemorkratai-tarot/",
    );
    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(button).toBeFocused();
    await button.click();
    await page.setViewportSize({ width: 1024, height: 844 });
    await expect(panel).toBeHidden();
    await expect(page.getByRole("link", { name: "Projects", exact: true })).toBeVisible();
    const footer = page.getByRole("contentinfo");
    await expect(
      footer.locator("noscript > span").filter({ hasText: "Turn on JavaScript to see this." }),
    ).toHaveCount(2);
    await expect(
      footer
        .locator("noscript > span")
        .filter({ hasText: "Turn on JavaScript to see this." })
        .first(),
    ).toBeVisible();
    await expect(footer.locator('a[href^="mailto:"], a[href^="tel:"]')).toHaveCount(0);
    for (const label of ["LinkedIn", "GitHub"]) {
      await expect(footer.getByRole("link", { name: label })).toBeVisible();
    }
    await expect(footer.getByText("ddriwdd")).toBeVisible();
  });
});

test("builds working contact targets with JavaScript enabled", async ({ page }) => {
  await page.goto("/th/about/");
  const footer = page.getByRole("contentinfo");
  const email = ["sawettachatsuthum", "gmail.com"].join("@");
  await expect(footer.getByRole("link", { name: email })).toHaveAttribute(
    "href",
    `mailto:${email}`,
  );
  await expect(footer.getByRole("link", { name: "088-267-6788" })).toHaveAttribute(
    "href",
    "tel:+66882676788",
  );
});
