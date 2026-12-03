"use client";

import { useState } from "react";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { matches, type ProjectCardData, type ProjectFilter } from "@/lib/project-filter";

type GridProps = {
  cards: ProjectCardData[];
  filters: ProjectFilter[];
  filterLabel: string;
  level: 2 | 3;
};

export function ProjectGrid({ cards, filters, filterLabel, level }: GridProps) {
  const [active, setActive] = useState("all");
  const current = filters.find((filter) => filter.id === active) ?? filters[0];
  const visible = current ? cards.filter((card) => matches(card, current.match)) : cards;
  return (
    <div className="flex flex-col gap-8">
      {filters.length > 2 ? (
        <fieldset className="flex flex-wrap gap-2">
          <legend className="sr-only">{filterLabel}</legend>
          {filters.map((filter) => (
            <button
              key={filter.id}
              type="button"
              aria-pressed={filter.id === current?.id}
              onClick={() => setActive(filter.id)}
              className="min-h-11 rounded-full border border-line-strong px-4.5 text-sm font-semibold aria-pressed:border-text aria-pressed:bg-text aria-pressed:text-bg"
            >
              {filter.label}
            </button>
          ))}
        </fieldset>
      ) : null}
      <ul
        key={active}
        className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,330px),1fr))] gap-6"
      >
        {visible.map((card, index) => (
          <li key={card.slug} style={{ animationDelay: `${Math.min(index, 5) * 55}ms` }}>
            <ProjectCard card={card} level={level} />
          </li>
        ))}
      </ul>
    </div>
  );
}
