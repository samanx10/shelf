"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Check, Undo2 } from "lucide-react";
import { Button } from "@/components/skins/button-depth";
import { finishedCount, setChapterDone, useProgress } from "@/lib/progress";

type Next = { href: string; label: string; title: string; minutes: number; preview: string[]; hue?: string; kicker: string };

/**
 * The end of a chapter. Finishing is the one moment that earns a flourish: the check draws itself,
 * the book's progress fills, and the next chapter is a single, obvious step.
 */
export function ChapterEnd({
  book,
  chapter,
  unit,
  countable,
  prev,
  next,
}: {
  book: string;
  chapter: string;
  unit: string;
  /** The chapters that count towards "n of N finished". */
  countable: string[];
  prev: { href: string; title: string } | null;
  next: Next;
}) {
  const s = useProgress();
  const done = s.chapters[`${book}/${chapter}`]?.done ?? false;
  const total = countable.length;
  const finished = finishedCount(s, book, countable);
  const counts = countable.includes(chapter);
  const Unit = unit[0].toUpperCase() + unit.slice(1);

  // Celebrate only a change seen on this visit, not every time a finished chapter is reopened.
  const [celebrate, setCelebrate] = useState(false);
  const wasDone = useRef<boolean | null>(null);
  useEffect(() => {
    if (wasDone.current === false && done) setCelebrate(true);
    wasDone.current = done;
  }, [done]);

  return (
    <div className="space-y-4">
      <section
        aria-live="polite"
        className={`chapter-done flex flex-col gap-4 rounded-[20px] border p-5 sm:flex-row sm:items-center sm:p-6 ${
          done ? "border-sk-accent-border bg-sk-accent-subtle/50" : "border-sk-border bg-sk-surface"
        }`}
      >
        <span
          aria-hidden
          className={`grid size-11 shrink-0 place-items-center rounded-full ${done ? "bg-sk-accent text-white" : "bg-sk-well text-sk-faint ring-1 ring-sk-border"}`}
        >
          {done ? (
            <svg viewBox="0 0 24 24" className={`size-5 ${celebrate ? "check-draw" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12.5l4.5 4.5L19 7.5" pathLength={1} />
            </svg>
          ) : (
            <Check className="size-5" />
          )}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-base font-semibold">{done ? `${Unit} finished` : `End of this ${unit}`}</p>
          {counts && total > 0 ? (
            <>
              <p className="mt-0.5 text-sm text-sk-muted tabular-nums">
                {finished} of {total} {unit}s finished
              </p>
              <div className="mt-2.5 h-1.5 w-full max-w-60 overflow-hidden rounded-full bg-sk-well ring-1 ring-sk-hairline">
                <div
                  className="h-full rounded-full bg-linear-to-r from-sk-hue-600 to-sk-accent transition-[width] duration-700 ease-sk-out motion-reduce:transition-none"
                  style={{ width: `${(finished / total) * 100}%` }}
                />
              </div>
            </>
          ) : (
            <p className="mt-0.5 text-sm text-sk-muted">{done ? "Marked as read." : `Reaching the end marks it read.`}</p>
          )}
        </div>
        {done ? (
          <Button variant="ghost" size="sm" icon={<Undo2 />} onClick={() => setChapterDone(book, chapter, false)}>
            Not finished
          </Button>
        ) : (
          <Button variant="secondary" size="sm" icon={<Check />} onClick={() => setChapterDone(book, chapter, true)}>
            Mark as finished
          </Button>
        )}
      </section>

      <Link
        href={next.href}
        data-hue={next.hue}
        className="group block rounded-[20px] border border-sk-accent-border bg-sk-accent-subtle p-5 text-sk-ink shadow-sk-card transition-[box-shadow,translate] duration-(--sk-motion-base) ease-sk-out hover:-translate-y-0.5 hover:shadow-sk-raised motion-reduce:transition-none sm:p-7"
      >
        <p className="flex items-center gap-2 text-sm font-medium text-sk-accent-text">
          {next.kicker}
          <span className="text-sk-muted tabular-nums">· {next.minutes} min</span>
        </p>
        <p className="mt-2 text-[22px] leading-tight font-semibold tracking-tight text-balance sm:text-[26px]">
          {next.label && <span className="text-sk-accent-text">{next.label}: </span>}
          {next.title}
        </p>
        {next.preview.length > 0 && <p className="mt-2 line-clamp-2 text-sm text-sk-muted">{next.preview.join(" · ")}</p>}
        <span className="mt-5 inline-flex items-center gap-2 rounded-[12px] bg-sk-accent px-4 py-2.5 text-sm font-semibold text-white shadow-sk-card transition-[gap] group-hover:gap-3">
          {next.kicker === "Up next" ? "Keep reading" : "Open it"} <ArrowRight className="size-4" aria-hidden />
        </span>
      </Link>

      {prev && (
        <Link href={prev.href} className="inline-flex items-center gap-1.5 px-1 text-sm text-sk-muted hover:text-sk-ink">
          <ArrowLeft className="size-4" aria-hidden /> Previous: {prev.title}
        </Link>
      )}
    </div>
  );
}
