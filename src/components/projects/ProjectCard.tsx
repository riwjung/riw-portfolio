import Image from "next/image";
import Link from "next/link";
import { CategoryIcon } from "@/components/projects/CategoryIcon";
import { ZoomImage } from "@/components/projects/ZoomImage";
import type { ProjectCardData } from "@/lib/project-filter";

export function ProjectCard({ card, level }: { card: ProjectCardData; level: 2 | 3 }) {
  const Heading = level === 2 ? "h2" : "h3";
  return (
    <article className="group/media relative flex h-full flex-col overflow-hidden rounded-[20px] border border-line bg-surface transition hover:-translate-y-1 hover:border-orange motion-reduce:transition-none motion-reduce:hover:translate-y-0">
      <div className="project-media relative grid h-44 place-items-center overflow-hidden bg-panel bg-[radial-gradient(var(--color-dot)_1.2px,transparent_1.2px)] bg-size-[18px_18px]">
        {card.image && level === 3 ? (
          <Image
            src={card.image.src}
            alt=""
            width={card.image.width}
            height={card.image.height}
            sizes="(min-width: 1152px) 360px, (min-width: 768px) 50vw, 100vw"
            className="size-full object-cover object-top motion-safe:transition-transform motion-safe:duration-300 [@media(hover:hover)]:motion-safe:group-hover/media:scale-110"
          />
        ) : card.image ? (
          <ZoomImage
            lang={card.href.startsWith("/th/") ? "th" : "en"}
            cover
            src={card.image.src}
            alt={card.title}
            width={card.image.width}
            height={card.image.height}
            sizes="(min-width: 1152px) 360px, (min-width: 768px) 50vw, 100vw"
            className="size-full object-cover object-top"
          />
        ) : (
          <CategoryIcon category={card.category} />
        )}
        <span className="pointer-events-none absolute z-10 top-3.5 left-3.5 rounded-full border border-line bg-surface px-2.5 py-0.5 text-xs font-semibold">
          {card.categoryLabel}
        </span>
        {card.kindLabel ? (
          <span className="pointer-events-none absolute z-10 top-3.5 right-3.5 rounded-full bg-band px-2.5 py-0.5 text-xs font-semibold text-surface">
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
