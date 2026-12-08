import sharp from "sharp";
import { expect, it } from "vitest";
import { BLUR_PREVIEW_WIDTH, blurPreview } from "@/lib/blur-preview";

const dataUrl = /^data:image\/webp;base64,([A-Za-z0-9+/=]+)$/;

it("turns a project image into a tiny WebP data URL", async () => {
  const preview = await blurPreview("images/projects/rfid-garment-tracking/01-overview.png");
  const match = preview.match(dataUrl);
  expect(match).not.toBeNull();
  const meta = await sharp(Buffer.from(match?.[1] ?? "", "base64")).metadata();
  expect(meta.format).toBe("webp");
  expect(meta.width).toBe(BLUR_PREVIEW_WIDTH);
});

it("keeps the preview too small to carry readable detail", async () => {
  const preview = await blurPreview(
    "images/diagrams/rfid-garment-tracking/36df4154-cfba-4cfd-872f-318578d0e296.png",
  );
  expect(BLUR_PREVIEW_WIDTH).toBeLessThanOrEqual(32);
  expect(preview.length).toBeLessThan(2048);
});

it("fails loudly for a missing file", async () => {
  await expect(blurPreview("images/projects/missing/nope.png")).rejects.toThrow();
});
