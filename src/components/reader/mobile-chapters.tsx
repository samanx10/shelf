"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, X } from "lucide-react";
import { ChapterNav } from "@/components/book-progress";
import { Button } from "@/components/skins/button-depth";
import { useModal } from "@/components/use-modal";
import type { ChapterMeta } from "@/lib/types";

/**
 * Below 1024px the chapter list lives in a drawer. The trigger doubles as "where am I":
 * it shows the current chapter's name. Rendered into <body> so no ancestor can clip it.
 */
export function MobileChapters({
  book,
  bookTitle,
  chapters,
  current,
  hue,
}: {
  book: string;
  bookTitle: string;
  chapters: ChapterMeta[];
  current: string;
  hue: string;
}) {
  const [open, setOpen] = useState(false);
  const panel = useModal<HTMLDivElement>(open, () => setOpen(false));
  const here = chapters.find((c) => c.slug === current);

  // ⌘B / Ctrl+B on small screens opens this drawer (see reader-sidebar.tsx).
  useEffect(() => {
    const onOpen = () => setOpen(true);
    window.addEventListener("chapters:open", onOpen);
    return () => window.removeEventListener("chapters:open", onOpen);
  }, []);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        className="flex h-8 min-w-0 items-center gap-1.5 rounded-[10px] px-2 text-sm text-sk-muted hover:bg-sk-hover hover:text-sk-ink lg:hidden"
      >
        <span className="truncate">
          <span className="font-medium text-sk-ink">{here?.label || "Contents"}</span>
          <span className="hidden sm:inline"> · {here?.title}</span>
        </span>
        <ChevronDown className="size-4 shrink-0" aria-hidden />
      </button>
      {open &&
        createPortal(
          <div className="fixed inset-0 z-[60] lg:hidden" data-hue={hue}>
            <div className="absolute inset-0 bg-black/50 backdrop-blur-[2px]" onClick={() => setOpen(false)} aria-hidden />
            <div
              ref={panel}
              role="dialog"
              aria-modal="true"
              aria-label="Chapters"
              tabIndex={-1}
              data-scroll
              className="rail absolute inset-y-0 left-0 w-[min(22rem,88vw)] overflow-y-auto bg-sk-floor px-4 pb-8 shadow-sk-modal"
              onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}
            >
              <div className="sticky top-0 z-10 -mx-4 flex items-center justify-between gap-3 border-b border-sk-hairline bg-sk-floor px-4 py-3">
                <span className="truncate text-sm font-semibold">{bookTitle}</span>
                <Button variant="ghost" size="sm" icon={<X />} aria-label="Close chapters" onClick={() => setOpen(false)} />
              </div>
              <ChapterNav book={book} chapters={chapters} current={current} />
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
