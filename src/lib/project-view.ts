import { listProjectImages } from "./content";
import type { Dictionary, Locale } from "./i18n";
import { localePath } from "./i18n";
import {
  type CardImage,
  type Category,
  type Kind,
  matches,
  type ProjectCardData,
  type ProjectFilter,
} from "./project-filter";
import type { Project } from "./schema";

export type { Category, Kind, ProjectCardData, ProjectFilter };

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumSignificantDigits: 3 });

export function savingText(dict: Dictionary, amount: number): string {
  return dict["projects.saving"].replace("{amount}", compact.format(amount));
}

export function impactText(project: Project, lang: Locale, dict: Dictionary): string {
  const amount = project.impact.costSavingThbPerYear;
  return amount === null ? project.impact.label[lang] : savingText(dict, amount);
}

function formatMonth(value: string, lang: Locale): string {
  const [year, month] = value.split("-").map(Number);
  return new Intl.DateTimeFormat(lang === "th" ? "th-TH-u-ca-gregory" : "en", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}

export function periodText(period: string, lang: Locale, dict: Dictionary): string {
  return period
    .split("/")
    .map((part) => (part === "present" ? dict["period.present"] : formatMonth(part, lang)))
    .join(" — ");
}

export function categoryLabel(category: Category, dict: Dictionary): string {
  return dict[`category.${category}`];
}

export function kindLabel(kind: Kind, dict: Dictionary): string | null {
  return kind === "work" ? null : dict[`kind.${kind}`];
}

function cardImage(project: Project): CardImage | null {
  const images = listProjectImages(project.slug).filter(
    ({ file }) => !project.hiddenImages?.includes(file),
  );
  const first = images.find(({ file }) => file === project.thumbnailImage) ?? images[0];
  return first ? { src: first.src, width: first.width, height: first.height } : null;
}

export function toCard(project: Project, lang: Locale, dict: Dictionary): ProjectCardData {
  const meta = [
    project.period ? periodText(project.period, lang, dict) : null,
    project.teams.join(" · ") || null,
  ].filter(Boolean);
  return {
    slug: project.slug,
    image: cardImage(project),
    href: localePath(lang, `/projects/${project.slug}/`),
    title: project.title[lang],
    summary: project.summary[lang],
    category: project.category,
    categoryLabel: categoryLabel(project.category, dict),
    kind: project.kind,
    kindLabel: kindLabel(project.kind, dict),
    meta: meta.join(" · "),
    impact: impactText(project, lang, dict),
    readMore: dict["projects.readMore"],
  };
}

const categoryOrder: Category[] = ["web", "ai", "iot", "data"];

export function buildFilters(
  cards: ProjectCardData[],
  dict: Dictionary,
  options: { kinds: boolean },
): ProjectFilter[] {
  const candidates: ProjectFilter[] = [
    { id: "all", label: dict["filter.all"], match: { field: "all" } },
    ...categoryOrder.map(
      (value): ProjectFilter => ({
        id: value,
        label: categoryLabel(value, dict),
        match: { field: "category", value },
      }),
    ),
  ];
  if (options.kinds) {
    for (const value of ["personal", "academic"] as const) {
      candidates.push({ id: value, label: dict[`kind.${value}`], match: { field: "kind", value } });
    }
  }
  return candidates.filter(
    (filter) => filter.match.field === "all" || cards.some((card) => matches(card, filter.match)),
  );
}
