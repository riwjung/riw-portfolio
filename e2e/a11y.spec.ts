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
