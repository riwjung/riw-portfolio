"use client";

import { useServerInsertedHTML } from "next/navigation";
import { type ReactNode, useState } from "react";
import { FaCoins, FaFolderOpen, FaMicrochip, FaUsers } from "react-icons/fa6";
import styled, { ServerStyleSheet, StyleSheetManager } from "styled-components";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { Profile } from "@/lib/schema";

const icons = [FaFolderOpen, FaCoins, FaUsers, FaMicrochip];

const StatTile = styled.div`
  position: relative;
  display: flex;
  min-width: 0;
  min-height: 9.5rem;
  flex-direction: column-reverse;
  justify-content: flex-start;
  gap: 0.4rem;
  padding: 2.65rem clamp(0.85rem, 2.1vw, 1.5rem) 1.25rem;
  border: 1px solid var(--color-line-strong);
  border-radius: 20px;
  overflow: hidden;
  isolation: isolate;
  background: linear-gradient(
    125deg,
    color-mix(in srgb, var(--color-orange) 12%, var(--color-surface)),
    var(--color-bg-mid) 48%,
    color-mix(in srgb, var(--color-indigo) 18%, var(--color-surface))
  );
  &:nth-child(even) {
    background: linear-gradient(
      125deg,
      var(--color-panel),
      var(--color-bg-mid) 52%,
      color-mix(in srgb, var(--color-orange) 24%, var(--color-surface))
    );
  }
  dt,
  dd {
    position: relative;
    z-index: 1;
  }
  color: var(--color-orange-text);
  box-shadow:
    inset 0 -4px 0 var(--color-line),
    -4px -5px 12px var(--color-surface),
    4px 6px 12px var(--color-dot);

  svg {
    position: absolute;
    inset: -0.6rem -0.35rem auto auto;
    width: 4rem;
    height: 6rem;
    right: 1rem;
    opacity: 0.12;
    color: var(--color-indigo);
    pointer-events: none;
  }

  @media (hover: hover) and (prefers-reduced-motion: no-preference) {
    transition:
      transform 220ms ease,
      box-shadow 220ms ease;

    svg {
      transition: transform 220ms ease;
    }

    &:hover {
      transform: translateY(-3px);
      box-shadow:
        inset 0 -4px 0 var(--color-line),
        -4px -5px 12px var(--color-surface),
        5px 10px 18px var(--color-dot);
    }

    &:hover svg {
      transform: translateY(-3px);
    }
  }
`;

function StatStyles({ children }: { children: ReactNode }) {
  const [sheet] = useState(() => new ServerStyleSheet());

  useServerInsertedHTML(() => {
    const styles = sheet.getStyleElement();
    sheet.instance.clearTag();
    return <>{styles}</>;
  });

  if (typeof window !== "undefined") return children;
  return <StyleSheetManager sheet={sheet.instance}>{children}</StyleSheetManager>;
}

export function Stats({
  lang,
  dict,
  stats,
}: {
  lang: Locale;
  dict: Dictionary;
  stats: Profile["stats"];
}) {
  return (
    <StatStyles>
      <section aria-label={dict["stats.label"]} className="border-y border-line bg-surface">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-3 px-5 py-9 sm:gap-5 lg:grid-cols-4">
          {stats.map((stat, index) => {
            const Icon = icons[index] ?? FaFolderOpen;

            return (
              <StatTile key={stat.value}>
                <dt className="text-sm leading-snug">{stat.label[lang]}</dt>
                <dd className="font-display text-[clamp(23px,3.2vw,42px)] leading-none font-bold">
                  {stat.value}
                </dd>
                <Icon aria-hidden="true" />
              </StatTile>
            );
          })}
        </dl>
      </section>
    </StatStyles>
  );
}
