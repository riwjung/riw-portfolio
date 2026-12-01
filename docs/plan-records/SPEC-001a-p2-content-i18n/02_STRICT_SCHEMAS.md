---
model: sonnet
effort: medium
reason: Zod verification and strict nested schemas.
---

# Validate the three content shapes

Read [the overview](00_OVERVIEW.md) first. Run commands from the repository root.

## Harness

Use the committed JSON fixtures from task 01. Install the researched release with the runtime dependency range and generated lockfile using `npm install --save-prefix=^ zod@4.6.7`. The resulting dependency entry is `"zod": "^4.6.7"`. Keep the generated lockfile with it.

## Tests

### `tests/schema.test.ts`

```ts
import { expect, it } from "vitest";
import en from "../content/dictionaries/en.json";
import profile from "../content/profile.json";
import project from "../content/projects/maemorkratai-tarot.json";
import {
  dictionarySchema,
  localizedStringSchema,
  profileSchema,
  projectSchema,
} from "../src/lib/schema";

it("requires exactly two non-empty translations", () => {
  expect(localizedStringSchema.safeParse({ en: "Title", th: "  " }).success).toBe(false);
  expect(localizedStringSchema.safeParse({ ...project.title, fr: "test" }).success).toBe(false);
});
it("accepts layout fields and rejects page fields and unknown contact fields", () => {
  expect(profileSchema.parse(profile)).toEqual(profile);
  expect(profileSchema.safeParse({ ...profile, role: project.title }).success).toBe(false);
  expect(
    profileSchema.safeParse({ ...profile, contacts: { ...profile.contacts, extra: "x" } }).success,
  ).toBe(false);
});
it("rejects unknown dictionary entries and blank labels", () => {
  expect(dictionarySchema.parse(en)).toEqual(en);
  expect(dictionarySchema.safeParse({ ...en, extra: "x" }).success).toBe(false);
  expect(dictionarySchema.safeParse({ ...en, "nav.home": " " }).success).toBe(false);
});
it("validates nested project fields", () => {
  expect(projectSchema.parse(project)).toEqual(project);
  expect(
    projectSchema.safeParse({ ...project, impact: { ...project.impact, extra: 1 } }).success,
  ).toBe(false);
  expect(projectSchema.safeParse({ ...project, slug: "Bad_slug" }).success).toBe(false);
});
```


## Red

Run `npm test -- tests/schema.test.ts`. Expect the missing schema module to fail test collection.

## Implementation

### `src/lib/schema.ts`

```ts
import { z } from "zod";

const text = z.string().refine((value) => value.trim().length > 0, "expected non-empty text");
const httpsUrl = z.url({ protocol: /^https$/ }).refine((value) => /^https:\/\//i.test(value));

export const localizedStringSchema = z.strictObject({ en: text, th: text });
export type LocalizedString = z.infer<typeof localizedStringSchema>;

export const profileSchema = z.strictObject({
  name: text,
  nickname: text,
  cv: z.string().regex(/^\/(?!\/)[^?#\\]+$/, "expected a public file path"),
  contacts: z.strictObject({
    email: z.email(),
    linkedin: httpsUrl,
    github: httpsUrl,
    line: text,
    phone: text,
  }),
});
export type Profile = z.infer<typeof profileSchema>;

const month = /^\d{4}-(0[1-9]|1[0-2])$/;
const period = z.string().refine((value) => {
  const parts = value.split("/");
  const [start, end] = parts;
  return (
    parts.length <= 2 &&
    month.test(start) &&
    (end === undefined || end === "present" || (month.test(end) && end >= start))
  );
}, "expected a month or a chronological month range");

export const projectSchema = z.strictObject({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: localizedStringSchema,
  kind: z.enum(["work", "personal", "academic"]),
  category: z.enum(["web", "ai", "iot", "data", "network"]),
  period: period.optional(),
  teams: z.array(text),
  highlight: z.boolean(),
  order: z.number(),
  summary: localizedStringSchema,
  problem: localizedStringSchema,
  solution: localizedStringSchema,
  features: z.array(localizedStringSchema),
  tech: z.array(text),
  impact: z.strictObject({
    costSavingThbPerYear: z.number().nullable(),
    label: localizedStringSchema,
  }),
  links: z.array(z.strictObject({ label: localizedStringSchema, url: httpsUrl })),
  sourceItems: z.array(z.number()),
});
export type Project = z.infer<typeof projectSchema>;

export const dictionarySchema = z.strictObject({
  "nav.about": text,
  "nav.projects": text,
  "nav.contact": text,
  "nav.menu": text,
  "nav.home": text,
  "nav.language": text,
  "nav.skip": text,
  "cta.cv": text,
  "footer.contact": text,
  "footer.email": text,
  "footer.phone": text,
  "footer.linkedin": text,
  "footer.github": text,
  "footer.line": text,
  "footer.noscript": text,
  "page.about": text,
  "page.projects": text,
  "meta.titleSuffix": text,
  "meta.description": text,
  "notFound.title": text,
  "notFound.body": text,
  "notFound.home": text,
  "root.redirect": text,
});
```


## Green

Run `npx biome check --write src/lib/schema.ts tests/schema.test.ts package.json` and `npm test -- tests/schema.test.ts`. Expect four passing tests. Run `npm audit --audit-level=high`.

Run `npm run check`. Expect Biome, Next type generation, strict TypeScript and the public-safe guard to exit zero.
