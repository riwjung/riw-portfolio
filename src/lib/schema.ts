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
