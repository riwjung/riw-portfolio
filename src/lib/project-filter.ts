import type { Project } from "./schema";

export type Category = Project["category"];
export type Kind = Project["kind"];

export type CardImage = { src: string; width: number; height: number };

export type ProjectCardData = {
  image: CardImage | null;
  slug: string;
  href: string;
  title: string;
  summary: string;
  category: Category;
  categoryLabel: string;
  kind: Kind;
  kindLabel: string | null;
  meta: string;
  impact: string;
  readMore: string;
};

export type FilterMatch =
  | { field: "all" }
  | { field: "category"; value: Category }
  | { field: "kind"; value: Kind };
export type ProjectFilter = { id: string; label: string; match: FilterMatch };

export function matches(card: Pick<ProjectCardData, "category" | "kind">, match: FilterMatch) {
  if (match.field === "all") return true;
  return match.field === "category" ? card.category === match.value : card.kind === match.value;
}
