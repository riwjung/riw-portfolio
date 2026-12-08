import { join } from "node:path";
import sharp from "sharp";

/** Width of a preview in pixels: too small for any text or screen detail to survive. */
export const BLUR_PREVIEW_WIDTH = 24;

/**
 * Builds a tiny WebP data URL from an image under public/ (for example
 * "images/projects/{slug}/01.png"). Locked case studies show this preview,
 * scaled up and blurred, so the original file is never referenced by the page.
 */
export async function blurPreview(publicPath: string, publicDir = "public"): Promise<string> {
  const data = await sharp(join(publicDir, publicPath))
    .resize({ width: BLUR_PREVIEW_WIDTH })
    .webp({ quality: 40 })
    .toBuffer();
  return `data:image/webp;base64,${data.toString("base64")}`;
}
