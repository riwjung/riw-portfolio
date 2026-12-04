"use client";

import Image, { type ImageProps } from "next/image";
import { useRef, useState } from "react";
import { FaExpand, FaXmark } from "react-icons/fa6";
import type { Locale } from "@/lib/i18n";

export function ZoomImage({
  lang,
  cover,
  triggerClassName,
  ...image
}: ImageProps & { src: string; lang: Locale; cover?: boolean; triggerClassName?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  const label = lang === "th" ? "ขยายรูป" : "Enlarge image";
  return (
    <>
      <a
        href={image.src}
        className={`zoom-trigger relative z-[1] block w-full cursor-zoom-in overflow-hidden ${cover ? "h-full" : ""} ${triggerClassName ?? ""}`}
        aria-label={`${label}: ${image.alt}`}
        aria-haspopup="dialog"
        onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        <Image {...image} alt={image.alt} />
        <span
          aria-hidden="true"
          className="absolute right-3 bottom-3 grid size-8 place-items-center rounded-full bg-band/85 text-surface"
        >
          <FaExpand />
        </span>
      </a>
      <dialog
        ref={dialog}
        aria-label={image.alt || label}
        className="image-viewer"
        onClose={() => setOpen(false)}
      >
        {open && (
          <>
            <form method="dialog">
              <button
                type="submit"
                aria-label={lang === "th" ? "ปิดรูป" : "Close image"}
                className="absolute right-4 top-4 z-10 grid size-12 place-items-center rounded-full bg-surface text-band"
              >
                <FaXmark />
              </button>
            </form>
            <Image
              src={image.src}
              alt={image.alt}
              width={image.width}
              height={image.height}
              sizes="100vw"
              className="h-full w-full object-contain"
            />
          </>
        )}
      </dialog>
    </>
  );
}
