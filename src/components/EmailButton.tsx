"use client";

import { useSyncExternalStore } from "react";

const subscribe = () => () => {};
const inBrowser = () => true;
const onServer = () => false;

export function EmailButton({
  parts,
  label,
  note,
  className,
}: {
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
    <a className={className} href={`mailto:${parts.join("@")}`}>
      {label}
    </a>
  );
}
