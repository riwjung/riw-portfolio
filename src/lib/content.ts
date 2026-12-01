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
  return readContent(join(opts.contentDir ?? "content", "education.json"), educationSchema);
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

export function loadProject(slug: string, opts?: LoadOptions): Project | undefined {
  return loadProjects(opts).find((project) => project.slug === slug);
}

export function loadDictionary(lang: Locale, opts: LoadOptions = {}): Dictionary {
  return readContent(
    join(opts.contentDir ?? "content", "dictionaries", `${lang}.json`),
    dictionarySchema,
  );
}
