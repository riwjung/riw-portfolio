"use client";

import Image from "next/image";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { FaChevronLeft, FaChevronRight, FaPause, FaPlay } from "react-icons/fa6";
import type { Locale } from "@/lib/i18n";
import { ZoomImage } from "./ZoomImage";

export type GalleryImage = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption?: string;
};

export type GalleryLabels = {
  region: string;
  carousel: string;
  slide: string;
  previous: string;
  next: string;
  pause: string;
  play: string;
  show: string;
};

/** Matches Tailwind's `lg` breakpoint, where the gallery becomes a slideshow. */
export const DESKTOP_QUERY = "(min-width: 64rem)";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
export const SLIDE_INTERVAL_MS = 7000;

/**
 * Project screenshots. Below `lg` they stack as a grid. From `lg` up the same figures become a
 * slideshow with a thumbnail strip that advances every 7 s. Pointing at a thumbnail with a mouse
 * shows that slide. Rotation waits while the slide or the strip is hovered, while focus is inside
 * the gallery (except on the rotation button) and while the gallery is off screen. It starts
 * paused for readers who prefer reduced motion.
 */
export function ProjectGallery({
  lang,
  images,
  labels,
}: {
  lang: Locale;
  images: GalleryImage[];
  labels: GalleryLabels;
}) {
  const count = images.length;
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [stripHovered, setStripHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(true);
  const [desktop, setDesktop] = useState(false);
  const [reduced, setReduced] = useState(false);
  // With one image there is nothing to rotate, so it keeps the stacked layout at every width.
  const slideshow = count > 1;
  const carousel = desktop && slideshow;
  const auto = carousel && playing && !hovered && !stripHovered && !focused && inView;

  useEffect(() => {
    const wide = window.matchMedia(DESKTOP_QUERY);
    const calm = window.matchMedia(REDUCED_MOTION_QUERY);
    const sync = () => {
      setDesktop(wide.matches);
      setReduced(calm.matches);
    };
    sync();
    if (calm.matches) setPlaying(false);
    wide.addEventListener("change", sync);
    calm.addEventListener("change", sync);
    return () => {
      wide.removeEventListener("change", sync);
      calm.removeEventListener("change", sync);
    };
  }, []);

  // Hovering the slide holds it. Native listeners, because the stage is not a control.
  useEffect(() => {
    const node = stage.current;
    if (!carousel || !node) return;
    const enter = () => setHovered(true);
    const leave = () => setHovered(false);
    node.addEventListener("mouseenter", enter);
    node.addEventListener("mouseleave", leave);
    return () => {
      node.removeEventListener("mouseenter", enter);
      node.removeEventListener("mouseleave", leave);
      setHovered(false);
    };
  }, [carousel]);

  useEffect(() => {
    const node = root.current;
    if (!carousel || !node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      threshold: 0.25,
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [carousel]);

  // One timer per slide, so a manual change also gives the new slide its full interval.
  useEffect(() => {
    if (!auto) return;
    const timer = window.setTimeout(() => setActive((active + 1) % count), SLIDE_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [auto, active, count]);

  // Keep the current thumbnail in view without scrolling the page.
  useEffect(() => {
    const row = strip.current;
    const thumb = row?.children[active] as HTMLElement | undefined;
    if (!carousel || stripHovered || !row || !thumb || typeof row.scrollTo !== "function") return;
    row.scrollTo({
      left: thumb.offsetLeft - (row.clientWidth - thumb.offsetWidth) / 2,
      behavior: reduced ? "auto" : "smooth",
    });
  }, [active, carousel, reduced, stripHovered]);

  const go = (index: number) => setActive((index + count) % count);

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!carousel || (event.target as HTMLElement).closest("dialog")) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(active - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      go(active + 1);
    }
  };

  // Desktop-only slideshow layout. Tailwind needs these as whole literal strings.
  const stageLayout = slideshow
    ? "lg:relative lg:block lg:h-[37.5rem] lg:overflow-hidden lg:rounded-[20px] lg:border lg:border-line lg:bg-surface"
    : "";
  const slideLayout = slideshow
    ? "lg:absolute lg:inset-0 lg:flex lg:flex-col lg:rounded-none lg:border-0 lg:transition-[opacity,visibility] lg:duration-500 motion-reduce:transition-none lg:data-[active=false]:invisible lg:data-[active=false]:opacity-0"
    : "";

  const controlButton =
    "grid size-10 flex-none place-items-center rounded-full border border-line bg-surface text-text transition-colors hover:border-line-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo";

  return (
    <section
      ref={root}
      aria-label={labels.region}
      aria-roledescription={carousel ? labels.carousel : undefined}
      className="grid grid-cols-1 gap-4"
      onKeyDown={onKeyDown}
      onFocus={(event) => setFocused(!(event.target as HTMLElement).dataset.rotation)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div
        ref={stage}
        aria-live={carousel ? (auto ? "off" : "polite") : undefined}
        className={`grid gap-4 sm:grid-cols-2 ${stageLayout}`}
      >
        {images.map((image, index) => (
          <figure
            key={image.src}
            data-active={index === active}
            role={carousel ? "group" : undefined}
            aria-roledescription={carousel ? labels.slide : undefined}
            aria-label={carousel ? `${index + 1} / ${count}` : undefined}
            className={`overflow-hidden rounded-[20px] border border-line bg-surface ${slideLayout} ${index === 0 ? "sm:col-span-2" : ""}`}
          >
            <ZoomImage
              lang={lang}
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              sizes={
                index === 0
                  ? "(min-width: 896px) 856px, 100vw"
                  : "(min-width: 1024px) 856px, (min-width: 640px) 50vw, 100vw"
              }
              triggerClassName={slideshow ? "lg:min-h-0 lg:flex-1 lg:bg-panel" : undefined}
              className={`h-auto w-full ${slideshow ? "lg:h-full lg:object-contain" : ""}`}
            />
            {image.caption ? (
              <figcaption
                className={`border-t border-line px-4 py-2.5 text-sm text-muted ${slideshow ? "lg:min-h-[4.25rem]" : ""}`}
              >
                {image.caption}
              </figcaption>
            ) : null}
          </figure>
        ))}
      </div>

      {slideshow ? (
        <div className="hidden items-center gap-3 lg:flex">
          <button
            type="button"
            className={controlButton}
            aria-label={labels.previous}
            onClick={() => go(active - 1)}
          >
            <FaChevronLeft aria-hidden="true" />
          </button>
          <div
            ref={strip}
            onPointerEnter={(event) => {
              if (event.pointerType === "mouse") setStripHovered(true);
            }}
            onPointerLeave={() => setStripHovered(false)}
            className="relative flex min-w-0 flex-1 gap-2 overflow-x-auto px-1 py-1.5"
          >
            {images.map((image, index) => (
              <button
                key={image.src}
                type="button"
                data-active={index === active}
                aria-label={`${labels.show} ${index + 1}`}
                aria-current={index === active ? "true" : undefined}
                onPointerEnter={(event) => {
                  if (carousel && event.pointerType === "mouse") go(index);
                }}
                onClick={() => go(index)}
                className="relative h-14 w-20 flex-none overflow-hidden rounded-lg border border-line bg-panel opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo data-[active=true]:border-orange data-[active=true]:opacity-100 data-[active=true]:ring-2 data-[active=true]:ring-orange"
              >
                <Image
                  src={image.src}
                  alt=""
                  width={image.width}
                  height={image.height}
                  sizes="80px"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            className={controlButton}
            aria-label={labels.next}
            onClick={() => go(active + 1)}
          >
            <FaChevronRight aria-hidden="true" />
          </button>
          <span className="min-w-14 flex-none text-center text-sm tabular-nums text-muted">
            {active + 1} / {count}
          </span>
          <button
            type="button"
            className={controlButton}
            data-rotation="true"
            aria-label={playing ? labels.pause : labels.play}
            onClick={() => setPlaying((value) => !value)}
          >
            {playing ? <FaPause aria-hidden="true" /> : <FaPlay aria-hidden="true" />}
          </button>
        </div>
      ) : null}
    </section>
  );
}
