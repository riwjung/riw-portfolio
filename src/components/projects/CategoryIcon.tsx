import type { Category } from "@/lib/project-filter";

const paths: Record<Category, string> = {
  web: "M3 5h18v14H3z M3 9h18 M6.5 7h.01 M9 7h.01",
  ai: "M4 5h16v11H9l-5 4z M8.5 10.5h1 M11.5 10.5h1 M14.5 10.5h1",
  iot: "M4 9a11 11 0 0 1 16 0 M7 12a7 7 0 0 1 10 0 M10 15a3 3 0 0 1 4 0 M12 18.5v.5",
  data: "M4 20V10 M10 20V4 M16 20v-7 M22 20H2",
  network: "M12 3v6 M5 15v-3h14v3 M3 15h4v6H3z M10 15h4v6h-4z M17 15h4v6h-4z M9 3h6v6H9z",
};

export function CategoryIcon({ category }: { category: Category }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-14 stroke-orange"
    >
      <path d={paths[category]} />
    </svg>
  );
}
