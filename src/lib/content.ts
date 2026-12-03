import { readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { isAbsolute, join, relative, sep } from "node:path";
import type { z } from "zod";
import type { Dictionary, Locale } from "./i18n";
import {
  dictionarySchema,
  type Education,
  type Experience,
  educationSchema,
  experienceSchema,
  type Profile,
  type Project,
  profileSchema,
  projectSchema,
  type Skills,
  skillsSchema,
} from "./schema";

export type LoadOptions = { contentDir?: string; publicDir?: string };

export class ContentError extends Error {
  constructor(file: string, field: string, reason: string) {
    super(`${file}: ${field}: ${reason}`);
    this.name = "ContentError";
  }
}

function readContent<T>(file: string, schema: z.ZodType<T>): T {
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch {
    throw new ContentError(file, "$", "cannot read file");
  }
  let input: unknown;
  try {
    input = JSON.parse(text);
  } catch {
    throw new ContentError(file, "$", "invalid JSON");
  }
  const result = schema.safeParse(input);
  if (result.success) return result.data;
  const issue = result.error.issues[0];
  const path = issue.path.map(String);
  if (issue.code === "unrecognized_keys") path.push(issue.keys[0]);
  throw new ContentError(file, path.join(".") || "$", issue.message);
}

function isPublicFile(publicDir: string, urlPath: string): boolean {
  try {
    const root = realpathSync(publicDir);
    const segments = urlPath.slice(1).split("/").map(decodeURIComponent);
    if (segments.some((part) => !part || part === "." || part === ".." || /[/:]/.test(part))) {
      return false;
    }
    const target = realpathSync(join(root, ...segments));
    const path = relative(root, target);
    return (
      !!path &&
      path !== ".." &&
      !path.startsWith(`..${sep}`) &&
      !isAbsolute(path) &&
      statSync(target).isFile()
    );
  } catch {
    return false;
  }
}

export function loadProfile(opts: LoadOptions = {}): Profile {
  const file = join(opts.contentDir ?? "content", "profile.json");
  const profile = readContent(file, profileSchema);
  for (const field of ["cv", "photo"] as const) {
    if (!isPublicFile(opts.publicDir ?? "public", profile[field])) {
      throw new ContentError(file, `profile.${field}`, "expected an existing file under public");
    }
  }
  return profile;
}

export function loadExperience(opts: LoadOptions = {}): Experience {
  return readContent(join(opts.contentDir ?? "content", "experience.json"), experienceSchema);
}

export function loadEducation(opts: LoadOptions = {}): Education {
  const file = join(opts.contentDir ?? "content", "education.json");
  const education = readContent(file, educationSchema);
  const publicDir = opts.publicDir ?? "public";
  for (const [index, entry] of education.entries()) {
    if (!isPublicFile(publicDir, entry.logo.src)) {
      throw new ContentError(
        file,
        `education.${index}.logo.src`,
        "expected an existing file under public",
      );
    }
  }
  return education;
}

export function loadSkills(opts: LoadOptions = {}): Skills {
  return readContent(join(opts.contentDir ?? "content", "skills.json"), skillsSchema);
}

export function loadProjects(opts: LoadOptions = {}): Project[] {
  const dir = join(opts.contentDir ?? "content", "projects");
  let files: string[];
  try {
    files = readdirSync(dir)
      .filter((name) => name.endsWith(".json"))
      .sort();
  } catch {
    throw new ContentError(dir, "$", "cannot read directory");
  }
  const slugs = new Set<string>();
  const projects = files.map((name) => {
    const file = join(dir, name);
    const project = readContent(file, projectSchema);
    if (slugs.has(project.slug)) throw new ContentError(file, "slug", "duplicate slug");
    if (name !== `${project.slug}.json`)
      throw new ContentError(file, "slug", "must match filename");
    slugs.add(project.slug);
    return project;
  });
  return projects.sort(
    (a, b) => a.order - b.order || (a.slug < b.slug ? -1 : a.slug > b.slug ? 1 : 0),
  );
}

export type ProjectImageFile = { file: string; src: string; width: number; height: number };
export type ProjectVideoTrack = { src: string; srclang: Locale; label: string };
export type ProjectVideoFile = {
  file: string;
  src: string;
  width: number;
  height: number;
  tracks: ProjectVideoTrack[];
};

const imageFile = /\.(?:jpe?g|png)$/i;
const videoFile = /\.mp4$/i;
const captionTracks: readonly { srclang: Locale; label: string }[] = [
  { srclang: "en", label: "English" },
  { srclang: "th", label: "ไทย" },
];

function listMediaNames(dir: string, pattern: RegExp): string[] {
  let names: string[];
  try {
    names = readdirSync(dir);
  } catch {
    return [];
  }
  return names
    .filter((name) => pattern.test(name))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }));
}

function readBox(
  data: Buffer,
  offset: number,
  limit: number,
): { type: string; header: number; end: number } | undefined {
  if (offset + 8 > limit) return undefined;
  const raw = data.readUInt32BE(offset);
  const type = data.toString("latin1", offset + 4, offset + 8);
  let header = 8;
  let size = raw;
  if (raw === 1) {
    if (offset + 16 > limit) return undefined;
    const big = Number(data.readBigUInt64BE(offset + 8));
    if (!Number.isSafeInteger(big) || big < 16) return undefined;
    header = 16;
    size = big;
  } else if (raw === 0) {
    size = limit - offset;
  }
  if (size < header || offset + size > limit) return undefined;
  return { type, header, end: offset + size };
}

function findBoxes(
  data: Buffer,
  start: number,
  limit: number,
  target: string,
): { start: number; end: number }[] {
  const matches: { start: number; end: number }[] = [];
  let offset = start;
  while (offset < limit) {
    const box = readBox(data, offset, limit);
    if (!box) break;
    if (box.type === target) matches.push({ start: offset + box.header, end: box.end });
    offset = box.end;
  }
  return matches;
}

/** Reads pixel dimensions from an ISO BMFF (`.mp4`) `tkhd` video track header. */
export function mp4Size(bytes: Uint8Array): { width: number; height: number } | undefined {
  const data = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  for (const moov of findBoxes(data, 0, data.length, "moov")) {
    for (const trak of findBoxes(data, moov.start, moov.end, "trak")) {
      for (const tkhd of findBoxes(data, trak.start, trak.end, "tkhd")) {
        const version = data[tkhd.start];
        const dimOffset = version === 1 ? tkhd.start + 88 : tkhd.start + 76;
        if ((version !== 0 && version !== 1) || dimOffset + 8 > tkhd.end) continue;
        const width = Math.round(data.readUInt32BE(dimOffset) / 65536);
        const height = Math.round(data.readUInt32BE(dimOffset + 4) / 65536);
        if (width > 0 && height > 0) return { width, height };
      }
    }
  }
  return undefined;
}

/** Reads the pixel size from a PNG IHDR chunk or a JPEG frame header. */
export function imageSize(bytes: Uint8Array): { width: number; height: number } | undefined {
  const data = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (data.length >= 24 && data.readUInt32BE(0) === 0x89504e47) {
    return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
  }
  if (data[0] !== 0xff || data[1] !== 0xd8) return undefined;
  let offset = 2;
  while (offset + 9 <= data.length) {
    if (data[offset] !== 0xff) return undefined;
    const marker = data[offset + 1];
    if (marker === 0xff) {
      offset += 1;
      continue;
    }
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2;
      continue;
    }
    const frame = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (frame)
      return { height: data.readUInt16BE(offset + 5), width: data.readUInt16BE(offset + 7) };
    offset += 2 + data.readUInt16BE(offset + 2);
  }
  return undefined;
}

/**
 * Lists the images in public/images/projects/{slug}/, sorted by file name
 * (numbers in natural order). A missing folder means no images.
 */
export function listProjectImages(slug: string, publicDir = "public"): ProjectImageFile[] {
  const dir = join(publicDir, "images", "projects", slug);
  return listMediaNames(dir, imageFile).map((file) => {
    const size = imageSize(readFileSync(join(dir, file)));
    if (!size) throw new ContentError(join(dir, file), "$", "cannot read the image size");
    return { file, src: `/images/projects/${slug}/${encodeURIComponent(file)}`, ...size };
  });
}

/**
 * Lists the MP4 walkthrough videos and sibling `.vtt` caption tracks under
 * public/videos/projects/{slug}/, sorted naturally. A missing folder means none.
 */
export function listProjectVideos(slug: string, publicDir = "public"): ProjectVideoFile[] {
  const dir = join(publicDir, "videos", "projects", slug);
  const allNames = new Set(listMediaNames(dir, /\.(?:mp4|vtt)$/i));
  return [...allNames]
    .filter((name) => videoFile.test(name))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true }))
    .map((file) => {
      const size = mp4Size(readFileSync(join(dir, file)));
      if (!size) throw new ContentError(join(dir, file), "$", "cannot read the video size");
      const stem = file.replace(/\.mp4$/i, "");
      const tracks = captionTracks
        .map((track) => {
          const vtt = `${stem}.${track.srclang}.vtt`;
          if (!allNames.has(vtt)) return null;
          return {
            ...track,
            src: `/videos/projects/${slug}/${encodeURIComponent(vtt)}`,
          };
        })
        .filter((track): track is ProjectVideoTrack => track !== null);
      return { file, src: `/videos/projects/${slug}/${encodeURIComponent(file)}`, ...size, tracks };
    });
}

export function loadProject(slug: string, opts?: LoadOptions): Project | undefined {
  return loadProjects(opts).find((project) => project.slug === slug);
}

export function loadDictionary(lang: Locale, opts: LoadOptions = {}): Dictionary {
  return readContent(
    join(opts.contentDir ?? "content", "dictionaries", `${lang}.json`),
    dictionarySchema,
  );
}
