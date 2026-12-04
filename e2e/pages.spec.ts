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
  for (const url of [
    "/th/projects/document-creation/",
    "/en/projects/manufacturing-tools-improvements/",
  ]) {
    await page.goto(url);
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const result = await new AxeBuilder({ page }).analyze();
    expect(
      result.violations.filter((v) => v.impact === "serious" || v.impact === "critical"),
      url,
    ).toEqual([]);
  }
});

test("video walkthroughs render cleanly with lightweight served assets", async ({
  page,
  request,
}) => {
  await page.goto("/th/projects/manufacturing-tools-improvements/");
  const video = page.locator("video");
  await expect(video).toHaveCount(1);
  await expect(video).toHaveAttribute("preload", "none");
  const src = await video.locator("source").getAttribute("src");
  expect(src).toMatch(/^\/videos\/projects\/manufacturing-tools-improvements\/.+\.mp4$/);
  const mediaResponse = await request.get(src ?? "");
  expect(mediaResponse.status()).toBe(200);
  const trackSrc = await video.locator("track[kind='captions']").first().getAttribute("src");
  expect(trackSrc).toMatch(/\.vtt$/);
  const trackResponse = await request.get(trackSrc ?? "");
  expect(trackResponse.status()).toBe(200);

  await page.goto("/en/projects/document-creation/");
  await expect(page.locator("video")).toHaveAttribute("preload", "none");
  const previewSrc = await page.locator("video source").getAttribute("src");
  expect((await request.get(previewSrc ?? "")).status()).toBe(200);
});

test("the diagram section uses the project's localized diagram title", async ({
  page,
  request,
}) => {
  await page.goto("/en/projects/document-creation/");
  await expect(page.locator("#diagram-title")).toHaveText("System Architecture");
  const diagramSrc = await page
    .locator("section[aria-labelledby='diagram-title'] a.zoom-trigger img")
    .getAttribute("src");
  expect(diagramSrc).toMatch(/^\/images\/diagrams\/document-creation\/[a-f0-9-]+\.png$/);
  expect((await request.get(diagramSrc ?? "")).status()).toBe(200);

  await page.goto("/th/projects/document-creation/");
  await expect(page.locator("#diagram-title")).toHaveText("สถาปัตยกรรมระบบ");
});

test("the RFID project shows its architecture diagram and overview video", async ({
  page,
  request,
}) => {
  await page.goto("/en/projects/rfid-garment-tracking/");
  await expect(page.locator("#diagram-title")).toHaveText("System Architecture");
  const diagramSrc = await page
    .locator("section[aria-labelledby='diagram-title'] a.zoom-trigger img")
    .getAttribute("src");
  expect(diagramSrc).toMatch(/^\/images\/diagrams\/rfid-garment-tracking\/[a-f0-9-]+\.png$/);
  expect((await request.get(diagramSrc ?? "")).status()).toBe(200);
  const videoSrc = await page.locator("video source").getAttribute("src");
  expect(videoSrc).toBe("/videos/projects/rfid-garment-tracking/01-overview.mp4");
  expect((await request.get(videoSrc ?? "")).status()).toBe(200);

  await page.goto("/th/projects/rfid-garment-tracking/");
  await expect(page.locator("#diagram-title")).toHaveText("สถาปัตยกรรมระบบ");
});

test("the change-management project shows its approval-flow diagram, video and gallery", async ({
  page,
  request,
}) => {
  await page.goto("/en/projects/change-management-portal/");
  await expect(page.locator("#diagram-title")).toHaveText("Customer Approval Flow");
  const diagramSrc = await page
    .locator("section[aria-labelledby='diagram-title'] a.zoom-trigger img")
    .getAttribute("src");
  expect(diagramSrc).toMatch(/^\/images\/diagrams\/change-management-portal\/[a-f0-9-]+\.png$/);
  expect((await request.get(diagramSrc ?? "")).status()).toBe(200);
  const videoSrc = await page.locator("video source").getAttribute("src");
  expect(videoSrc).toBe("/videos/projects/change-management-portal/01-overview.mp4");
  expect((await request.get(videoSrc ?? "")).status()).toBe(200);
  await expect(page.locator("figure img[src$='/07-customer-approval.jpg']").first()).toBeAttached();
  await expect(page.locator("img[src$='/01.jpg'], img[src$='/02.jpg']")).toHaveCount(0);

  await page.goto("/th/projects/change-management-portal/");
  await expect(page.locator("#diagram-title")).toHaveText("ลำดับการอนุมัติของลูกค้า");
});
