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

test.describe("project gallery", () => {
  const url = "/en/projects/rfid-garment-tracking/";

  test("on desktop it shows one slide at a time with working controls", async ({ page }) => {
    await page.clock.install();
    await page.goto(url);
    const gallery = page.getByRole("region", { name: "Screenshots" });
    await gallery.scrollIntoViewIfNeeded();
    await expect(gallery).toHaveAttribute("aria-roledescription", "carousel");
    const figures = gallery.locator("figure");
    const count = await figures.count();
    expect(count).toBeGreaterThan(1);
    await expect(gallery.getByRole("button", { name: /^Show image \d+$/ })).toHaveCount(count);
    await expect(figures.locator("visible=true")).toHaveCount(1);
    await expect(figures.first()).toBeVisible();
    // A long thumbnail strip scrolls inside the column instead of widening the gallery.
    const fit = await gallery.evaluate((node) => ({
      gallery: node.getBoundingClientRect().width,
      column: (node.parentElement as HTMLElement).clientWidth,
    }));
    expect(fit.gallery).toBeLessThanOrEqual(fit.column);
    await expect(gallery.getByRole("button", { name: "Pause slideshow" })).toBeInViewport();

    // Rotation: one interval moves to the next slide on its own.
    await page.clock.runFor(7000);
    await expect(gallery.getByText(`2 / ${count}`)).toBeVisible();
    await expect(figures.nth(1)).toBeVisible();

    await gallery.getByRole("button", { name: "Pause slideshow" }).click();
    await page.clock.runFor(14000);
    await expect(gallery.getByText(`2 / ${count}`)).toBeVisible();
    await expect(gallery.getByRole("button", { name: "Play slideshow" })).toBeVisible();

    await gallery.getByRole("button", { name: "Next image" }).click();
    await expect(gallery.getByText(`3 / ${count}`)).toBeVisible();
    await gallery.getByRole("button", { name: `Show image ${count}` }).click();
    await expect(gallery.getByText(`${count} / ${count}`)).toBeVisible();
    await expect(figures.last()).toBeVisible();
    await page.keyboard.press("ArrowRight");
    await expect(gallery.getByText(`1 / ${count}`)).toBeVisible();
    await expect(figures.locator("visible=true")).toHaveCount(1);
  });

  test("on desktop it starts paused for reduced motion", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.clock.install();
    await page.goto(url);
    const gallery = page.getByRole("region", { name: "Screenshots" });
    await gallery.scrollIntoViewIfNeeded();
    await expect(gallery.getByRole("button", { name: "Play slideshow" })).toBeVisible();
    await page.clock.runFor(14000);
    await expect(gallery.getByText(/^1 \/ \d+$/)).toBeVisible();
  });

  test.describe("on a phone", () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test("it stacks every image and hides the slideshow controls", async ({ page }) => {
      await page.goto(url);
      const gallery = page.getByRole("region", { name: "Screenshots" });
      await expect(gallery).not.toHaveAttribute("aria-roledescription", /./);
      const figures = gallery.locator("figure");
      const count = await figures.count();
      expect(count).toBeGreaterThan(1);
      for (let index = 0; index < count; index += 1) {
        await figures.nth(index).scrollIntoViewIfNeeded();
        await expect(figures.nth(index)).toBeVisible();
      }
      await expect(gallery.getByRole("button", { name: "Next image" })).toBeHidden();
      await expect(gallery.getByRole("button", { name: "Pause slideshow" })).toBeHidden();
    });
  });
});

test("the PDM chatbot project shows its approval-flow diagram and overview video", async ({
  page,
  request,
}) => {
  await page.goto("/en/projects/pdm-ai-chatbot/");
  await expect(page.locator("#diagram-title")).toHaveText("Approval Flow");
  const diagramSrc = await page
    .locator("section[aria-labelledby='diagram-title'] a.zoom-trigger img")
    .getAttribute("src");
  expect(diagramSrc).toMatch(/^\/images\/diagrams\/pdm-ai-chatbot\/[a-f0-9-]+\.png$/);
  expect((await request.get(diagramSrc ?? "")).status()).toBe(200);
  const videoSrc = await page.locator("video source").getAttribute("src");
  expect(videoSrc).toBe("/videos/projects/pdm-ai-chatbot/01-overview.mp4");
  expect((await request.get(videoSrc ?? "")).status()).toBe(200);

  await page.goto("/th/projects/pdm-ai-chatbot/");
  await expect(page.locator("#diagram-title")).toHaveText("ลำดับการอนุมัติ");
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

test("the medication project shows its ward-round diagram, video, gallery and sections", async ({
  page,
  request,
}) => {
  await page.goto("/en/projects/medication-dispensing-app/");
  await expect(page.locator("#diagram-title")).toHaveText("Ward Medication Round");
  const diagramSrc = await page
    .locator("section[aria-labelledby='diagram-title'] a.zoom-trigger img")
    .getAttribute("src");
  expect(diagramSrc).toMatch(/^\/images\/diagrams\/medication-dispensing-app\/[a-f0-9-]+\.png$/);
  expect((await request.get(diagramSrc ?? "")).status()).toBe(200);
  const videoSrc = await page.locator("video source").getAttribute("src");
  expect(videoSrc).toBe("/videos/projects/medication-dispensing-app/01-overview.mp4");
  expect((await request.get(videoSrc ?? "")).status()).toBe(200);
  await expect(page.locator("figure img[src$='/04-sign-to-confirm.jpg']").first()).toBeAttached();
  await expect(page.getByRole("heading", { name: "Usability test" })).toBeVisible();
  await expect(page.getByText("Praecheen Nonsee")).toBeVisible();

  await page.goto("/th/projects/medication-dispensing-app/");
  await expect(page.locator("#diagram-title")).toHaveText("รอบการให้ยาในหอผู้ป่วย");
});

test("the spare-part project shows its review-cycle diagram, video and demo screens", async ({
  page,
  request,
}) => {
  await page.goto("/en/projects/spare-part-online/");
  await expect(page.locator("#diagram-title")).toHaveText("The Yearly Review Cycle");
  const diagramSrc = await page
    .locator("section[aria-labelledby='diagram-title'] a.zoom-trigger img")
    .getAttribute("src");
  expect(diagramSrc).toMatch(/^\/images\/diagrams\/spare-part-online\/[a-f0-9-]+\.png$/);
  expect((await request.get(diagramSrc ?? "")).status()).toBe(200);
  const videoSrc = await page.locator("video source").getAttribute("src");
  expect(videoSrc).toBe("/videos/projects/spare-part-online/01-overview.mp4");
  expect((await request.get(videoSrc ?? "")).status()).toBe(200);
  await expect(page.locator("figure img[src$='/05-owner-review.jpg']").first()).toBeAttached();
  await expect(page.locator("img[src*='/upload-']")).toHaveCount(0);

  await page.goto("/th/projects/spare-part-online/");
  await expect(page.locator("#diagram-title")).toHaveText("รอบการทบทวนอะไหล่ประจำปี");
});

test("the e-learning project shows its exam-flow diagram, video and demo screens", async ({
  page,
  request,
}) => {
  await page.goto("/en/projects/elearning-center/");
  await expect(page.locator("#diagram-title")).toHaveText("Learner Exam Flow");
  const diagramSrc = await page
    .locator("section[aria-labelledby='diagram-title'] a.zoom-trigger img")
    .getAttribute("src");
  expect(diagramSrc).toMatch(/^\/images\/diagrams\/elearning-center\/[a-f0-9-]+\.png$/);
  expect((await request.get(diagramSrc ?? "")).status()).toBe(200);
  const videoSrc = await page.locator("video source").getAttribute("src");
  expect(videoSrc).toBe("/videos/projects/elearning-center/01-overview.mp4");
  expect((await request.get(videoSrc ?? "")).status()).toBe(200);
  await expect(page.locator("figure img[src$='/05-exam-question.jpg']").first()).toBeAttached();
  await expect(page.locator("img[src*='upload-5e6412f0']")).toHaveCount(0);

  await page.goto("/th/projects/elearning-center/");
  await expect(page.locator("#diagram-title")).toHaveText("ขั้นตอนการสอบของผู้เรียน");
});

test("the e-coupon project shows its payment-split diagram, video, event boards and events section", async ({
  page,
  request,
}) => {
  await page.goto("/en/projects/event-e-coupon/");
  await expect(page.locator("#diagram-title")).toHaveText("How a Payment Is Split");
  const diagramSrc = await page
    .locator("section[aria-labelledby='diagram-title'] a.zoom-trigger img")
    .getAttribute("src");
  expect(diagramSrc).toMatch(/^\/images\/diagrams\/event-e-coupon\/[a-f0-9-]+\.png$/);
  expect((await request.get(diagramSrc ?? "")).status()).toBe(200);
  const videoSrc = await page.locator("video source").getAttribute("src");
  expect(videoSrc).toBe("/videos/projects/event-e-coupon/01-overview.mp4");
  expect((await request.get(videoSrc ?? "")).status()).toBe(200);
  await expect(page.locator("figure img[src$='/06-rock-receipt.jpg']").first()).toBeAttached();
  await expect(page.locator("figure img[src$='/11-five-events.jpg']").first()).toBeAttached();
  await expect(page.getByRole("heading", { level: 2, name: "Events", exact: true })).toBeVisible();
  await expect(page.locator("img[src*='/upload-']")).toHaveCount(0);

  await page.goto("/th/projects/event-e-coupon/");
  await expect(page.locator("#diagram-title")).toHaveText("การตัดยอดคูปองแต่ละครั้ง");
  await expect(page.getByRole("heading", { level: 2, name: "งานที่รองรับ" })).toBeVisible();
});

test("the x-ray project shows its video, connected-systems and dose screens, and how it connects", async ({
  page,
  request,
}) => {
  await page.goto("/en/projects/xray-centralization-portal/");
  await expect(page.locator("#diagram-title")).toHaveText("Re-certification E-learning Flow");
  const videoSrc = await page.locator("video source").getAttribute("src");
  expect(videoSrc).toBe("/videos/projects/xray-centralization-portal/01-overview.mp4");
  expect((await request.get(videoSrc ?? "")).status()).toBe(200);
  await expect(page.locator("figure img[src$='/03-connected-systems.png']").first()).toBeAttached();
  await expect(page.locator("figure img[src$='/13-dose-report-flow.png']").first()).toBeAttached();
  await expect(
    page.locator("figure img[src$='/15-dose-acknowledgement.jpg']").first(),
  ).toBeAttached();
  await expect(
    page.getByRole("heading", { level: 2, name: "How it connects", exact: true }),
  ).toBeVisible();
  await expect(page.getByText("4 centers in one portal").first()).toBeVisible();
  await expect(page.getByText(/17,975|18K/)).toHaveCount(0);
  await expect(page.locator("img[src*='/upload-']")).toHaveCount(0);

  await page.goto("/th/projects/xray-centralization-portal/");
  await expect(page.locator("#diagram-title")).toHaveText("ลำดับการอบรม e-learning ต่ออายุ");
  await expect(page.getByRole("heading", { level: 2, name: "การเชื่อมต่อกับระบบอื่น" })).toBeVisible();
});

test("the lcr project shows its program flow, overview video and rule screens, without the old tools", async ({
  page,
  request,
}) => {
  await page.goto("/en/projects/manufacturing-tools-improvements/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("LCR Program File Generate");
  await expect(page.locator("#diagram-title")).toHaveText("LCR Program Flow");
  const diagramSrc = await page
    .locator("section[aria-labelledby='diagram-title'] a.zoom-trigger img")
    .getAttribute("src");
  expect(diagramSrc).toMatch(
    /^\/images\/diagrams\/manufacturing-tools-improvements\/[a-f0-9-]+\.png$/,
  );
  expect((await request.get(diagramSrc ?? "")).status()).toBe(200);
  const videoSrc = await page.locator("video source").getAttribute("src");
  expect(videoSrc).toBe("/videos/projects/manufacturing-tools-improvements/01-overview.mp4");
  expect((await request.get(videoSrc ?? "")).status()).toBe(200);
  await expect(page.locator("figure img[src$='/08-rule-matching.png']").first()).toBeAttached();
  await expect(page.locator("figure img[src$='/09-exported-csv.png']").first()).toBeAttached();
  await expect(page.locator("img[src$='/02-lcr-size-setup.jpg']")).toHaveCount(0);
  await expect(page.getByText(/Equipment Online|equipment search/i)).toHaveCount(0);
  expect(
    (
      await request.get("/videos/projects/manufacturing-tools-improvements/01-lcr-workflow.mp4")
    ).status(),
  ).toBe(404);

  await page.goto("/th/projects/manufacturing-tools-improvements/");
  await expect(page.locator("#diagram-title")).toHaveText("ลำดับการสร้างโปรแกรม LCR");
});
