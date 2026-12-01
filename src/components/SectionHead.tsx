import type { ReactNode } from "react";

export function SectionHead({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-5">
      <div className="flex flex-col gap-3">
        <p className="font-mono text-[13px] tracking-[0.08em] text-orange-text uppercase">
          {eyebrow}
        </p>
        <h2 id={id} className="font-display text-[clamp(32px,4vw,48px)] leading-[1.1] font-bold">
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
}
