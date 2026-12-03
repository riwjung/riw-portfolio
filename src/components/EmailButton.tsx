"use client";

import { type ReactNode, useSyncExternalStore } from "react";

const subscribe = () => () => {};
const inBrowser = () => true;
const onServer = () => false;

export function EmailButton({
  children,
  parts,
  label,
  note,
  className,
}: {
  children?: ReactNode;
  parts: string[];
  label: string;
  note: string;
  className: string;
}) {
  const mounted = useSyncExternalStore(subscribe, inBrowser, onServer);
  if (!mounted) {
    return (
      <noscript>
        <span>{note}</span>
      </noscript>
    );
  }
  return (
    <a aria-label={label} title={label} className={className} href={`mailto:${parts.join("@")}`}>
      {children ?? label}
    </a>
  );
}
