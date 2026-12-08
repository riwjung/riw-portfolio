import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { listProjectVideos, loadProjects, mp4Size } from "@/lib/content";

const root = "public/videos/projects";
const maxVideoBytes = 2 * 1024 * 1024;
const projects = loadProjects();
const slugs = projects.map(({ slug }) => slug);

function mp4Box(type: string, payload: Buffer): Buffer {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(payload.length + 8, 0);
  head.write(type, 4, "latin1");
  return Buffer.concat([head, payload]);
}

function tkhdBox(width: number, height: number): Buffer {
  const payload = Buffer.alloc(84);
  payload.writeUInt32BE(width * 65536, 76);
  payload.writeUInt32BE(height * 65536, 80);
  return mp4Box("tkhd", payload);
}

it("keeps only project-slug folders of lightweight MP4 files and VTT captions", () => {
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    expect(entry.isDirectory(), entry.name).toBe(true);
    expect(slugs, entry.name).toContain(entry.name);
    for (const file of readdirSync(join(root, entry.name))) {
      expect(file, `${entry.name}/${file}`).toMatch(/\.(?:mp4|vtt)$/i);
      if (/\.mp4$/i.test(file)) {
        expect(statSync(join(root, entry.name, file)).size, file).toBeLessThanOrEqual(
          maxVideoBytes,
        );
      }
    }
  }
});

it("lists folder videos with their real size and caption tracks", () => {
  const docVideos = listProjectVideos("document-creation");
  expect(docVideos).toHaveLength(1);
  expect(docVideos[0]).toMatchObject({
    file: "01-overview.mp4",
    src: "/videos/projects/document-creation/01-overview.mp4",
    width: 1280,
    height: 720,
  });
  expect(docVideos[0].tracks.map(({ srclang }) => srclang)).toEqual(["en", "th"]);
  const lcrVideos = listProjectVideos("manufacturing-tools-improvements");
  expect(lcrVideos).toHaveLength(1);
  expect(lcrVideos[0]).toMatchObject({
    file: "01-lcr-workflow.mp4",
    src: "/videos/projects/manufacturing-tools-improvements/01-lcr-workflow.mp4",
    width: 1280,
    height: 720,
  });
  expect(lcrVideos[0].tracks.map(({ srclang }) => srclang)).toEqual(["en", "th"]);
  const rfidVideos = listProjectVideos("rfid-garment-tracking");
  expect(rfidVideos).toHaveLength(1);
  expect(rfidVideos[0]).toMatchObject({
    file: "01-overview.mp4",
    src: "/videos/projects/rfid-garment-tracking/01-overview.mp4",
    width: 1280,
    height: 720,
  });
  expect(rfidVideos[0].tracks.map(({ srclang }) => srclang)).toEqual(["en", "th"]);
  const pdmVideos = listProjectVideos("pdm-ai-chatbot");
  expect(pdmVideos).toHaveLength(1);
  expect(pdmVideos[0]).toMatchObject({
    file: "01-overview.mp4",
    src: "/videos/projects/pdm-ai-chatbot/01-overview.mp4",
    width: 1280,
    height: 720,
  });
  expect(pdmVideos[0].tracks.map(({ srclang }) => srclang)).toEqual(["en", "th"]);
  const cmVideos = listProjectVideos("change-management-portal");
  expect(cmVideos).toHaveLength(1);
  expect(cmVideos[0]).toMatchObject({
    file: "01-overview.mp4",
    src: "/videos/projects/change-management-portal/01-overview.mp4",
    width: 1280,
    height: 720,
  });
  expect(cmVideos[0].tracks.map(({ srclang }) => srclang)).toEqual(["en", "th"]);
  const medVideos = listProjectVideos("medication-dispensing-app");
  expect(medVideos).toHaveLength(1);
  expect(medVideos[0]).toMatchObject({
    file: "01-overview.mp4",
    src: "/videos/projects/medication-dispensing-app/01-overview.mp4",
    width: 1280,
    height: 720,
  });
  expect(medVideos[0].tracks.map(({ srclang }) => srclang)).toEqual(["en", "th"]);
  const spareVideos = listProjectVideos("spare-part-online");
  expect(spareVideos).toHaveLength(1);
  expect(spareVideos[0]).toMatchObject({
    file: "01-overview.mp4",
    src: "/videos/projects/spare-part-online/01-overview.mp4",
    width: 1280,
    height: 720,
  });
  expect(spareVideos[0].tracks.map(({ srclang }) => srclang)).toEqual(["en", "th"]);

  const elearningVideos = listProjectVideos("elearning-center");
  expect(elearningVideos).toHaveLength(1);
  expect(elearningVideos[0]).toMatchObject({
    file: "01-overview.mp4",
    src: "/videos/projects/elearning-center/01-overview.mp4",
    width: 1280,
    height: 720,
  });
  expect(elearningVideos[0].tracks.map(({ srclang }) => srclang)).toEqual(["en", "th"]);

  const couponVideos = listProjectVideos("event-e-coupon");
  expect(couponVideos).toHaveLength(1);
  expect(couponVideos[0]).toMatchObject({
    file: "01-overview.mp4",
    src: "/videos/projects/event-e-coupon/01-overview.mp4",
    width: 1280,
    height: 720,
  });
  expect(couponVideos[0].tracks.map(({ srclang }) => srclang)).toEqual(["en", "th"]);

  const xrayVideos = listProjectVideos("xray-centralization-portal");
  expect(xrayVideos).toHaveLength(1);
  expect(xrayVideos[0]).toMatchObject({
    file: "01-overview.mp4",
    src: "/videos/projects/xray-centralization-portal/01-overview.mp4",
    width: 1280,
    height: 720,
  });
  expect(xrayVideos[0].tracks.map(({ srclang }) => srclang)).toEqual(["en", "th"]);
  expect(listProjectVideos("no-such-project")).toEqual([]);
});

it("keeps configured video entries aligned with shipped files and captions", () => {
  for (const project of projects) {
    const files = listProjectVideos(project.slug);
    const byName = new Map(files.map((item) => [item.file, item]));
    for (const [name, meta] of Object.entries(project.videos ?? {})) {
      const video = byName.get(name);
      expect(video, `${project.slug}/${name}`).toBeDefined();
      if (!meta.muted) {
        expect(video?.tracks.length, `${project.slug}/${name} needs VTT captions`).toBeGreaterThan(
          0,
        );
      }
    }
  }
});

it("ships MP4 files without user metadata atoms", () => {
  const metadataAtoms = [
    Buffer.from([0xa9, 0x6e, 0x61, 0x6d]),
    Buffer.from([0xa9, 0x41, 0x52, 0x54]),
    Buffer.from([0xa9, 0x63, 0x6d, 0x74]),
    Buffer.from([0xa9, 0x64, 0x61, 0x79]),
    Buffer.from([0xa9, 0x74, 0x6f, 0x6f]),
    Buffer.from("com.apple.quicktime"),
  ];
  for (const slug of slugs) {
    for (const { file } of listProjectVideos(slug)) {
      const bytes = readFileSync(join(root, slug, file));
      for (const atom of metadataAtoms) {
        expect(bytes.includes(atom), `${slug}/${file}`).toBe(false);
      }
    }
  }
});

it("reads MP4 pixel dimensions while skipping zero-size audio tracks", () => {
  const sample = mp4Box(
    "moov",
    Buffer.concat([mp4Box("trak", tkhdBox(0, 0)), mp4Box("trak", tkhdBox(1280, 720))]),
  );
  expect(mp4Size(sample)).toEqual({ width: 1280, height: 720 });
  expect(mp4Size(Buffer.from("not an mp4"))).toBeUndefined();
});
