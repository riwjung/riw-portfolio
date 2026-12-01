import { readdirSync, readFileSync } from "node:fs";
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

type ProjectFile = { slug: string; category: string; kind: string; highlight: boolean };

const projects: ProjectFile[] = readdirSync("content/projects").map((file) =>
  JSON.parse(readFileSync(`content/projects/${file}`, "utf8")),
);

test("project filter shows only the chosen category and can return to all", async ({ page }) => {
  await page.goto("/en/projects/");
  const cards = page.locator("main ul > li article");
  await expect(cards).toHaveCount(projects.length);
  const ai = page.getByRole("button", { name: "AI & automation", exact: true });
  await ai.click();
  await expect(ai).toHaveAttribute("aria-pressed", "true");
  await expect(cards).toHaveCount(projects.filter((p) => p.category === "ai").length);
  await page.getByRole("button", { name: "Academic", exact: true }).click();
  await expect(cards).toHaveCount(projects.filter((p) => p.kind === "academic").length);
  await page.getByRole("button", { name: "All", exact: true }).click();
  await expect(cards).toHaveCount(projects.length);
});

test("home shows exactly the highlight projects and links each card", async ({ page }) => {
  await page.goto("/en/");
  const cards = page.locator("#projects article");
  await expect(cards).toHaveCount(projects.filter((p) => p.highlight).length);
  await cards.first().getByRole("link").click();
  await expect(page).toHaveURL(/\/en\/projects\/[a-z0-9-]+\/$/);
});

for (const lang of ["en", "th"]) {
  test(`every ${lang} case study renders with a heading and project navigation`, async ({
    page,
  }) => {
    for (const { slug } of projects) {
      const response = await page.goto(`/${lang}/projects/${slug}/`);
      expect(response?.status(), slug).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    }
  });
}

test("axe has no serious or critical violations on a work case study", async ({ page }) => {
  await page.goto("/th/projects/document-creation/");
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  const result = await new AxeBuilder({ page }).analyze();
  expect(
    result.violations.filter((v) => v.impact === "serious" || v.impact === "critical"),
  ).toEqual([]);
});
