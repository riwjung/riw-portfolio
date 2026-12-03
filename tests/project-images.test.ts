import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { imageSize, listProjectImages, loadProjects } from "@/lib/content";
import { findMetadataViolations } from "../scripts/check-public-safe";
import { stripJpeg, stripPng } from "../scripts/strip-image-metadata";

const root = "public/images/projects";
const slugs = loadProjects().map(({ slug }) => slug);

function pngChunk(name: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  return Buffer.concat([length, Buffer.from(name, "latin1"), data, Buffer.alloc(4)]);
}

function png(...extra: Buffer[]): Buffer {
  const header = Buffer.alloc(13);
  header.writeUInt32BE(640, 0);
  header.writeUInt32BE(480, 4);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk("IHDR", header),
    ...extra,
    pngChunk("IDAT", Buffer.from([1, 2, 3])),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
}

function jpegSegment(tag: number, data: Buffer): Buffer {
  const head = Buffer.from([0xff, tag, 0, 0]);
  head.writeUInt16BE(data.length + 2, 2);
  return Buffer.concat([head, data]);
}

function jpeg(...extra: Buffer[]): Buffer {
  const frame = Buffer.from([8, 0x01, 0xe0, 0x02, 0x80, 1, 1, 0x11, 0]);
  return Buffer.concat([
    Buffer.from([0xff, 0xd8]),
    jpegSegment(0xe0, Buffer.from("JFIF\0")),
    ...extra,
    jpegSegment(0xc0, frame),
    jpegSegment(0xda, Buffer.from([1, 1, 0, 0, 0x3f, 0])),
    Buffer.from([0x12, 0x34, 0xff, 0xd9]),
  ]);
}

it("keeps only project-slug folders of PNG or JPEG files", () => {
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    expect(entry.isDirectory(), entry.name).toBe(true);
    expect(slugs, entry.name).toContain(entry.name);
    for (const file of readdirSync(join(root, entry.name))) {
      expect(file, `${entry.name}/${file}`).toMatch(/\.(?:jpe?g|png)$/i);
    }
  }
});

it("lists folder images in natural order with their real size", () => {
  const images = listProjectImages("rfid-garment-tracking");
  const expected = readdirSync(join(root, "rfid-garment-tracking")).sort((a, b) =>
    a.localeCompare(b, "en", { numeric: true }),
  );
  expect(images.map(({ file }) => file)).toEqual(expected);
  for (const image of images) {
    expect(image.src).toBe(`/images/projects/rfid-garment-tracking/${image.file}`);
    expect(image.width).toBeGreaterThan(0);
    expect(image.height).toBeGreaterThan(0);
  }
  expect(listProjectImages("ai-inspection-sheet-update")).toEqual([]);
  expect(listProjectImages("no-such-project")).toEqual([]);
});

it("keeps captions only for images that are in the project folder", () => {
  const stale = loadProjects().flatMap((project) => {
    const files = new Set(listProjectImages(project.slug).map(({ file }) => file));
    return Object.keys(project.captions ?? {})
      .filter((name) => !files.has(name))
      .map((name) => `${project.slug}/${name}`);
  });
  expect(stale, "remove these captions or add the images").toEqual([]);
});

it("reads the pixel size of PNG and JPEG files", () => {
  expect(imageSize(png())).toEqual({ width: 640, height: 480 });
  expect(imageSize(jpeg())).toEqual({ width: 640, height: 480 });
  expect(imageSize(Buffer.from("not an image"))).toBeUndefined();
});

it("strips the metadata the public-safe guard rejects", () => {
  const dirtyPng = png(pngChunk("tEXt", Buffer.from("Author\0someone")));
  const dirtyJpeg = jpeg(
    jpegSegment(0xe1, Buffer.from("Exif\0\0data")),
    jpegSegment(0xfe, Buffer.from("note")),
  );
  expect(findMetadataViolations([{ path: "a.png", bytes: dirtyPng }])).toHaveLength(1);
  expect(findMetadataViolations([{ path: "a.jpg", bytes: dirtyJpeg }])).toHaveLength(1);
  const cleanPng = stripPng(dirtyPng);
  const cleanJpeg = stripJpeg(dirtyJpeg);
  expect(cleanPng).toEqual(png());
  expect(cleanJpeg).toEqual(jpeg());
  expect(findMetadataViolations([{ path: "a.png", bytes: cleanPng as Buffer }])).toEqual([]);
  expect(findMetadataViolations([{ path: "a.jpg", bytes: cleanJpeg as Buffer }])).toEqual([]);
  expect(stripPng(Buffer.from("x"))).toBeUndefined();
  expect(stripJpeg(Buffer.from("x"))).toBeUndefined();
});

it("ships the committed project and education images without metadata", () => {
  const projectFiles = slugs.flatMap((slug) =>
    listProjectImages(slug).map(({ file }) => {
      const path = join(root, slug, file);
      return { path, bytes: readFileSync(path) };
    }),
  );
  const eduRoot = "public/images/education";
  const educationFiles = ["cmu.png", "spackenkill.png", "wichai-wittaya.png", "abs.png"].map(
    (file) => {
      const path = join(eduRoot, file);
      return { path, bytes: readFileSync(path) };
    },
  );
  const files = [...projectFiles, ...educationFiles];
  expect(files.length).toBeGreaterThan(0);
  expect(findMetadataViolations(files)).toEqual([]);
});
