import Link from "next/link";
import { CategoryIcon } from "@/components/projects/CategoryIcon";
import type { ProjectCardData } from "@/lib/project-filter";

export function ProjectCard({ card, level }: { card: ProjectCardData; level: 2 | 3 }) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <article className="relative flex h-full flex-col overflow-hidden rounded-[20px] border border-line bg-surface transition hover:-translate-y-1 hover:border-orange motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="relative grid h-40 place-items-center bg-panel bg-[radial-gradient(var(--color-dot)_1.2px,transparent_1.2px)] bg-size-[18px_18px]">
        <CategoryIcon category={card.category} />
        <span className="absolute top-3.5 left-3.5 rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs font-semibold">
          {card.categoryLabel}
        </span>
        {card.kindLabel ? (
          <span className="absolute top-3.5 right-3.5 rounded-full bg-band px-2.5 py-0.5 text-xs font-semibold text-surface">
            {card.kindLabel}
          </span>
        ) : null}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        {card.meta ? <p className="font-mono text-xs text-muted">{card.meta}</p> : null}
        <Heading className="font-display text-[22px] leading-tight font-semibold">
          <Link
            href={card.href}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {card.title}
          </Link>
        </Heading>
        <p className="text-[15px] text-muted">{card.summary}</p>
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3.5">
          <span className="text-sm font-semibold text-orange-text">{card.impact}</span>
          <span aria-hidden="true" className="text-sm font-semibold text-indigo">
            {card.readMore} →
          </span>
        </div>
      </div>
    </article>
  );
}
