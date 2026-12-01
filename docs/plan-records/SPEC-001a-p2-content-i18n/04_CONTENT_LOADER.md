---
model: sonnet
effort: medium
reason: Filesystem validation, field-level diagnostics and isolated fixtures.
---

# Load and validate content on disk

Read [the overview](00_OVERVIEW.md) first. Run commands from the repository root.

## Harness

### `tests/helpers/content-fixture.ts`

```ts
import { cpSync, mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
import profile from "../../content/profile.json";

export function createContentFixture() {
  const tempRoot = realpathSync(tmpdir());
  const root = mkdtempSync(join(tempRoot, "portfolio-content-"));
  const contentDir = join(root, "content");
  const publicDir = join(root, "public");
  function cleanup() {
    const target = realpathSync(root);
    if (target !== root || dirname(target) !== tempRoot || !basename(target).startsWith("portfolio-content-")) {
      throw new Error("Unexpected content fixture temporary directory");
    }
    rmSync(target, { recursive: true, force: true });
  }
  try {
    cpSync("content", contentDir, { recursive: true });
    mkdirSync(join(publicDir, "cv"), { recursive: true });
    writeFileSync(join(publicDir, profile.cv.slice(1)), "fixture");
  } catch (error) {
    cleanup();
    throw error;
  }
  return {
    opts: { contentDir, publicDir },
    write(path: string, value: unknown) {
      writeFileSync(join(contentDir, path), JSON.stringify(value));
    },
    cleanup,
  };
}
```


## Tests

### `tests/content.test.ts`

```ts
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, expect, it } from "vitest";
import en from "../content/dictionaries/en.json";
import th from "../content/dictionaries/th.json";
import profile from "../content/profile.json";
import project from "../content/projects/maemorkratai-tarot.json";
import {
  ContentError,
  loadDictionary,
  loadProfile,
  loadProject,
  loadProjects,
} from "../src/lib/content";
import { getDictionary } from "../src/lib/i18n";
import { createContentFixture } from "./helpers/content-fixture";

let fixture: ReturnType<typeof createContentFixture>;
beforeEach(() => {
  fixture = createContentFixture();
});
afterEach(() => {
  fixture.cleanup();
});
const projectFile = "projects/maemorkratai-tarot.json";

it.each([
  ["title.th", { title: { ...project.title, th: "" } }],
  ["extra", { extra: 1 }],
  ["period", { period: "2026-13" }],
  ["period", { period: "2026-05/2026-01" }],
  ["period", { period: "2026-05/now" }],
  [
    "links.0.url",
    {
      links: [
        { label: project.links[0].label, url: project.links[0].url.replace("https:", "http:") },
      ],
    },
  ],
  ["slug", { slug: "different" }],
] as const)("names the file and offending field %s", (field, patch) => {
  fixture.write(projectFile, { ...project, ...patch });
  const load = () => loadProjects(fixture.opts);
  expect(load).toThrow(ContentError);
  expect(load).toThrow(`maemorkratai-tarot.json: ${field}:`);
});
it.each([
  "2026-05",
  "2026-01/2026-05",
  "2026-05/present",
  undefined,
])("accepts period %s", (period) => {
  fixture.write(projectFile, { ...project, period });
  expect(loadProject(project.slug, fixture.opts)?.slug).toBe(project.slug);
});
it("orders by order then slug and returns undefined for missing projects", () => {
  fixture.write("projects/b.json", { ...project, slug: "b", order: 1 });
  fixture.write("projects/a.json", { ...project, slug: "a" });
  expect(loadProjects(fixture.opts).map(({ slug }) => slug)).toEqual(["b", "a", project.slug]);
  expect(loadProject("../profile", fixture.opts)).toBeUndefined();
});
it("rejects a repeated slug", () => {
  fixture.write("projects/z.json", project);
  expect(() => loadProjects(fixture.opts)).toThrow("z.json: slug: duplicate slug");
});
it("rejects malformed JSON with a file-level error", () => {
  writeFileSync(join(fixture.opts.contentDir, projectFile), "{");
  expect(() => loadProjects(fixture.opts)).toThrow("maemorkratai-tarot.json: $: invalid JSON");
});
it.each([
  "/cv/missing.pdf",
  "/../content/profile.json",
  "/%2e%2e/content/profile.json",
  "/cv",
])("rejects unavailable CV %s", (cv) => {
  fixture.write("profile.json", { ...profile, cv });
  expect(() => loadProfile(fixture.opts)).toThrow("profile.json: profile.cv:");
});
it("rejects a key missing from Thai and an unexpected English key", () => {
  const { "nav.menu": removed, ...missing } = th;
  expect(removed).toBe("เมนู");
  fixture.write("dictionaries/th.json", missing);
  expect(() => loadDictionary("th", fixture.opts)).toThrow("th.json: nav.menu:");
  fixture.write("dictionaries/en.json", { ...en, unwanted: "x" });
  expect(() => loadDictionary("en", fixture.opts)).toThrow("en.json: unwanted:");
});
it("loads the shipped data through the same API", () => {
  expect(loadProfile()).toEqual(profile);
  expect(loadProjects()).toEqual([project]);
  expect(getDictionary("th")).toEqual(th);
  expect(getDictionary("en")).toEqual(en);
});
```


## Red

Run `npm test -- tests/content.test.ts`. Expect the missing content module to fail collection.

## Implementation

### `src/lib/content.ts`

```ts
import { readdirSync, readFileSync, realpathSync, statSync } from "node:fs";
import { isAbsolute, join, relative, sep } from "node:path";
import type { z } from "zod";
import type { Dictionary, Locale } from "./i18n";
import {
  dictionarySchema,
  type Profile,
  type Project,
  profileSchema,
  projectSchema,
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

export function loadProfile(opts: LoadOptions = {}): Profile {
  const file = join(opts.contentDir ?? "content", "profile.json");
  const profile = readContent(file, profileSchema);
  try {
    const root = realpathSync(opts.publicDir ?? "public");
    const segments = profile.cv.slice(1).split("/").map(decodeURIComponent);
    if (segments.some((part) => !part || part === "." || part === ".." || /[\\/:]/.test(part))) {
      throw new Error();
    }
    const target = realpathSync(join(root, ...segments));
    const path = relative(root, target);
    if (
      !path ||
      path === ".." ||
      path.startsWith(`..${sep}`) ||
      isAbsolute(path) ||
      !statSync(target).isFile()
    ) {
      throw new Error();
    }
  } catch {
    throw new ContentError(file, "profile.cv", "expected an existing file under public");
  }
  return profile;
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
```

In `src/lib/i18n.ts`, add this import immediately after the type-only dictionary JSON import.

```ts
import { loadDictionary } from "./content";
```

Append this export. The loader imports only types from this module. Keep runtime i18n imports in server components.

```ts
export function getDictionary(lang: Locale): Dictionary {
  return loadDictionary(lang);
}
```

## Green

Run `npx biome check --write tests/helpers/content-fixture.ts tests/content.test.ts src/lib/content.ts src/lib/i18n.ts` then `npm test -- tests/content.test.ts`. Expect all fixture mutations to pass and the real CV to resolve.

Run `npm run check`. Expect Biome, Next type generation, strict TypeScript and the public-safe guard to exit zero.
