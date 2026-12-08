import { z } from "zod";

const text = z.string().refine((value) => value.trim().length > 0, "expected non-empty text");
const httpsUrl = z.url({ protocol: /^https$/ }).refine((value) => /^https:\/\//i.test(value));

export const localizedStringSchema = z.strictObject({ en: text, th: text });
export type LocalizedString = z.infer<typeof localizedStringSchema>;

const publicPath = z.string().regex(/^\/(?!\/)[^?#\\]+$/, "expected a public file path");
const labelled = z.strictObject({ value: text, label: localizedStringSchema });

export const profileSchema = z.strictObject({
  name: text,
  nickname: text,
  role: localizedStringSchema,
  org: localizedStringSchema,
  location: localizedStringSchema,
  tagline: localizedStringSchema,
  bio: localizedStringSchema,
  about: z.array(localizedStringSchema).min(1),
  photo: publicPath,
  cv: publicPath,
  badge: labelled,
  facts: z.array(z.strictObject({ label: localizedStringSchema, value: localizedStringSchema })),
  stats: z.array(labelled),
  contacts: z.strictObject({
    email: z.email(),
    linkedin: httpsUrl,
    github: httpsUrl,
    line: text,
    phone: text,
  }),
});
export type Profile = z.infer<typeof profileSchema>;

const entryId = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);

export const experienceSchema = z.array(
  z.strictObject({
    id: entryId,
    date: localizedStringSchema,
    current: z.boolean(),
    role: localizedStringSchema,
    org: localizedStringSchema,
    highlights: z.array(localizedStringSchema),
  }),
);
export type Experience = z.infer<typeof experienceSchema>;

export const educationSchema = z.array(
  z.strictObject({
    id: entryId,
    date: localizedStringSchema,
    current: z.boolean(),
    degree: localizedStringSchema,
    school: localizedStringSchema,
    logo: z.strictObject({
      src: publicPath,
      width: z.number().int().positive(),
      height: z.number().int().positive(),
    }),
    featured: z.boolean(),
  }),
);
export type Education = z.infer<typeof educationSchema>;

export const skillsSchema = z.array(
  z.strictObject({ group: localizedStringSchema, items: z.array(text).min(1) }),
);
export type Skills = z.infer<typeof skillsSchema>;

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

const projectImageName = z.string().regex(/^[^/\\]+\.(?:jpe?g|png)$/i);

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
  hiddenSections: z
    .array(
      z.enum([
        "overview",
        "impact",
        "diagram",
        "application",
        "gallery",
        "videos",
        "problem",
        "features",
        "tech",
        "links",
      ]),
    )
    .optional(),
  thumbnailImage: projectImageName.optional(),
  heroImage: projectImageName.optional(),
  hiddenImages: z.array(projectImageName).optional(),
  customSections: z
    .array(
      z.strictObject({
        id: z.uuid(),
        heading: localizedStringSchema,
        body: localizedStringSchema,
      }),
    )
    .optional(),
  diagramImage: z
    .string()
    .regex(/^[a-f0-9-]+\.png$/)
    .optional(),
  /** Heading of the diagram section; the page falls back to "Use Case Diagram". */
  diagramTitle: localizedStringSchema.optional(),
  diagramDescription: localizedStringSchema.optional(),
  problem: localizedStringSchema,
  solution: localizedStringSchema,
  features: z.array(localizedStringSchema),
  tech: z.array(text),
  captions: z
    .record(
      z.string().regex(/^[^/\\]+\.(?:jpe?g|png)$/i, "expected an image file name"),
      localizedStringSchema,
    )
    .optional(),
  videos: z
    .record(
      z.string().regex(/^[^/\\]+\.mp4$/i, "expected an MP4 video file name"),
      z.strictObject({
        caption: localizedStringSchema,
        muted: z.boolean().optional(),
      }),
    )
    .optional(),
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
  "hero.kicker": text,
  "hero.greeting": text,
  "hero.viewProjects": text,
  "hero.photoAlt": text,
  "stats.label": text,
  "home.aboutEyebrow": text,
  "home.aboutTitle": text,
  "home.aboutMore": text,
  "home.resumeEyebrow": text,
  "home.resumeTitle": text,
  "resume.experience": text,
  "resume.education": text,
  "resume.skills": text,
  "resume.cv": text,
  "home.projectsEyebrow": text,
  "home.projectsTitle": text,
  "home.contactEyebrow": text,
  "projects.intro": text,
  "projects.viewAll": text,
  "projects.readMore": text,
  "projects.filter": text,
  "projects.saving": text,
  "filter.all": text,
  "category.web": text,
  "category.ai": text,
  "category.iot": text,
  "category.data": text,
  "category.network": text,
  "kind.personal": text,
  "kind.academic": text,
  "contact.title": text,
  "contact.body": text,
  "contact.email": text,
  "case.impact": text,
  "case.teams": text,
  "case.problem": text,
  "case.solution": text,
  "case.features": text,
  "case.tech": text,
  "case.links": text,
  "case.newTab": text,
  "case.back": text,
  "case.prev": text,
  "case.next": text,
  "meta.aboutDescription": text,
  "meta.projectsDescription": text,
  "period.present": text,
  "case.gallery": text,
  "case.screenshot": text,
  "case.galleryCarousel": text,
  "case.gallerySlide": text,
  "case.galleryPrevious": text,
  "case.galleryNext": text,
  "case.galleryPause": text,
  "case.galleryPlay": text,
  "case.galleryShow": text,
  "case.videos": text,
  "case.video": text,
  "case.lockedTitle": text,
  "case.lockedBody": text,
});
