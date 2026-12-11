"use client";

import { useState } from "react";
import { createPortal } from "react-dom";
import { Maximize2, X } from "lucide-react";
import { useBookSlug } from "./book-context";
import { useModal } from "@/components/use-modal";

export function Diagram({ src, caption, w, h }: { src: string; caption: string; w: number; h: number }) {
  const book = useBookSlug();
  const url = `/books/${book}/diagrams/${src}`;
  const [open, setOpen] = useState(false);
  const panel = useModal<HTMLDivElement>(open, () => setOpen(false));

  return (
    <figure className="diagram">
      <button type="button" onClick={() => setOpen(true)} className="diagram-plate" aria-label={`Enlarge diagram: ${caption}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={url} alt={caption} width={w || undefined} height={h || undefined} loading="lazy" decoding="async" />
        <span className="diagram-zoom" aria-hidden>
          <Maximize2 className="size-4" />
        </span>
      </button>
      {caption && <figcaption>{caption}</figcaption>}
      {open &&
        createPortal(
          <div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-label={caption}
            tabIndex={-1}
            className="fixed inset-0 z-[70] flex flex-col bg-black/80 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          >
            <div className="flex items-center justify-between gap-4 px-4 py-3 text-white sm:px-6">
              <p className="truncate text-sm text-white/80">{caption}</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-white/10 hover:bg-white/20"
                aria-label="Close"
              >
                <X className="size-5" />
              </button>
            </div>
            {/* Scrolls (and pinch-zooms on touch) when the diagram is bigger than the screen. */}
            <div className="flex-1 overflow-auto overscroll-contain px-4 pb-6 sm:px-6" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
              <div
                className="diagram-lightbox mx-auto w-[min(1400px,max(92vw,720px))] rounded-[16px] bg-white p-4 sm:p-6 dark:bg-[#141414]"
                onClick={(e) => e.stopPropagation()}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={caption} className="h-auto w-full" />
              </div>
            </div>
          </div>,
          document.body,
        )}
    </figure>
  );
}
