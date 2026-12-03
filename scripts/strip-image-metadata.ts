import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";

// Chunks and segments the public-safe guard rejects (scripts/check-public-safe.ts).
const pngMetadataChunks = new Set(["tEXt", "zTXt", "iTXt", "eXIf", "tIME"]);
const jpegMetadataTags = new Set([0xe1, 0xed, 0xfe]);
const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const largeBytes = 1024 * 1024;

/** Returns the PNG without text, EXIF and time chunks, or undefined if it is not a valid PNG. */
export function stripPng(bytes: Buffer): Buffer | undefined {
  if (!bytes.subarray(0, 8).equals(pngSignature)) return undefined;
  const parts: Buffer[] = [pngSignature];
  for (let i = 8; i + 12 <= bytes.length; ) {
    const end = i + 12 + bytes.readUInt32BE(i);
    if (end > bytes.length) return undefined;
    const name = bytes.toString("latin1", i + 4, i + 8);
    if (!pngMetadataChunks.has(name)) parts.push(bytes.subarray(i, end));
    if (name === "IEND") return Buffer.concat(parts);
    i = end;
  }
  return undefined;
}

/** Returns the JPEG without EXIF/XMP, IPTC and comment segments, or undefined if it is not a valid JPEG. */
export function stripJpeg(bytes: Buffer): Buffer | undefined {
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return undefined;
  const parts: Buffer[] = [bytes.subarray(0, 2)];
  let i = 2;
  while (i + 4 <= bytes.length) {
    if (bytes[i] !== 0xff) return undefined;
    const tag = bytes[i + 1];
    if (tag === 0xda) {
      parts.push(bytes.subarray(i));
      return Buffer.concat(parts);
    }
    const end = i + 2 + bytes.readUInt16BE(i + 2);
    if (end > bytes.length) return undefined;
    if (!jpegMetadataTags.has(tag)) parts.push(bytes.subarray(i, end));
    i = end;
  }
  return undefined;
}

export function stripImage(path: string, bytes: Buffer): Buffer | undefined {
  const type = extname(path).toLowerCase();
  if (type === ".png") return stripPng(bytes);
  if (type === ".jpg" || type === ".jpeg") return stripJpeg(bytes);
  return undefined;
}

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });
}

function main() {
  const root = process.argv[2] ?? join("public", "images", "projects");
  let changed = 0;
  for (const path of walk(root)) {
    const type = extname(path).toLowerCase();
    if (![".png", ".jpg", ".jpeg"].includes(type)) {
      console.warn(`${path}: not a PNG or JPEG; the site ignores it`);
      continue;
    }
    const bytes = readFileSync(path);
    const stripped = stripImage(path, bytes);
    if (!stripped) {
      console.error(`${path}: cannot read this image`);
      process.exitCode = 1;
      continue;
    }
    if (stripped.length !== bytes.length) {
      writeFileSync(path, stripped);
      changed += 1;
      console.log(`${path}: metadata removed`);
    }
    if (statSync(path).size > largeBytes) {
      console.warn(`${path}: larger than 1 MB; consider resizing to about 1600 px wide`);
    }
  }
  console.log(`images: ${changed} file(s) changed`);
}

if (import.meta.main) main();
