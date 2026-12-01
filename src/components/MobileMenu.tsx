"use client";

import { type ReactNode, useEffect, useRef } from "react";

export function MobileMenu({ label, children }: { label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const panel = ref.current;
    if (!panel) return;
    const desktop = window.matchMedia("(min-width: 768px)");
    function close() {
      if (panel?.matches(":popover-open")) panel.hidePopover();
    }
    function onResize() {
      if (desktop.matches) close();
    }
    function onClick(event: MouseEvent) {
      if (event.target instanceof Element && event.target.closest("a[href]")) close();
    }
    onResize();
    desktop.addEventListener("change", onResize);
    panel.addEventListener("click", onClick);
    return () => {
      desktop.removeEventListener("change", onResize);
      panel.removeEventListener("click", onClick);
    };
  }, []);
  return (
    <>
      <button
        type="button"
        popoverTarget="mobile-navigation"
        className="flex min-h-11 items-center gap-2 rounded border border-line-strong px-3 md:hidden"
      >
        <span aria-hidden="true">☰</span>
        {label}
      </button>
      <div
        id="mobile-navigation"
        ref={ref}
        popover="auto"
        className="fixed inset-auto top-16 right-4 rounded border border-line-strong bg-surface p-5 text-text md:hidden"
      >
        {children}
      </div>
    </>
  );
}
