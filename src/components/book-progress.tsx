"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { BookOpen, Check, Circle } from "lucide-react";
import { Progress } from "@/components/skins/progress-depth";
import { bookPercent, finishedCount, useProgress } from "@/lib/progress";
import { chapterChip, groupOf } from "@/lib/books";
import type { ChapterMeta } from "@/lib/types";

/** Status line on a book cover: where you are, in words. */
export function BookStatus({ book, chapters, unit }: { book: string; chapters: string[]; unit: string }) {
  const s = useProgress();
  const done = finishedCount(s, book, chapters);
  const pos = s.last[book];
  if (done === chapters.length && chapters.length) return <p className="font-medium text-sk-success">Finished</p>;
  if (!pos) return <p className="text-sk-muted">Not started</p>;
  return (
    <p className="truncate">
      <span className="font-medium text-sk-accent-text">Reading {pos.chapterLabel || pos.chapterTitle}</span>
      <span className="text-sk-muted">
        , {done} of {chapters.length} {unit}s done
      </span>
    </p>
  );
}

/** The book page's progress panel. */
export function BookProgressPanel({ book, chapters, unit }: { book: string; chapters: string[]; unit: string }) {
  const s = useProgress();
  const pct = bookPercent(s, book, chapters);
  const done = finishedCount(s, book, chapters);
  return (
    <Progress
      value={pct}
      label={`${done} of ${chapters.length} ${unit}s finished`}
      showValue
      className="w-full [&_*]:text-white/85"
    />
  );
}

/** A ring that fills with the furthest point reached in a chapter; a check when finished. */
export function ChapterStatus({ book, chapter }: { book: string; chapter: string }) {
  const s = useProgress();
  const p = s.chapters[`${book}/${chapter}`];
  if (p?.done) return <Check className="size-4 text-sk-success" role="img" aria-label="Finished" />;
  if (p && p.pct > 0.02) {
    const pct = Math.round(p.pct * 100);
    return (
      <svg viewBox="0 0 16 16" className="size-4 -rotate-90" role="img" aria-label={`Read up to ${pct}%`}>
        <title>{`Read up to ${pct}%`}</title>
        <circle cx="8" cy="8" r="6.5" fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2" />
        <circle cx="8" cy="8" r="6.5" fill="none" stroke="var(--sk-accent)" strokeWidth="2" strokeDasharray={`${p.pct * 40.8} 40.8`} strokeLinecap="round" />
      </svg>
    );
  }
  return <Circle className="size-4 text-sk-faint" role="img" aria-label="Not started" />;
}

/** Sidebar and drawer list of every chapter, grouped by part, with the current one kept in view. */
export function ChapterNav({ book, chapters, current }: { book: string; chapters: ChapterMeta[]; current: string }) {
  const nav = useRef<HTMLElement>(null);
  const headers = chapters.map((c, i) => (i === 0 || groupOf(c) !== groupOf(chapters[i - 1]) ? groupOf(c) : null));

  useEffect(() => {
    const el = nav.current?.querySelector<HTMLElement>("[aria-current=page]");
    const scroller = nav.current?.closest<HTMLElement>("[data-scroll]");
    if (el && scroller) scroller.scrollTop = el.offsetTop - scroller.clientHeight / 2 + el.clientHeight / 2;
  }, [current]);

  return (
    <nav ref={nav} aria-label="Chapters" className="text-sm">
      <ul>
        {chapters.map((c, i) => {
          const here = c.slug === current;
          const chip = chapterChip(c);
          return (
            <li key={c.slug}>
              {headers[i] && <p className="eyebrow mt-6 mb-2 px-2">{headers[i]}</p>}
              <Link
                href={`/${book}/${c.slug}/`}
                aria-current={here ? "page" : undefined}
                className={`relative flex items-start gap-2.5 rounded-[10px] px-2 py-1.5 leading-snug transition-colors ${
                  here ? "bg-sk-accent-subtle font-medium text-sk-accent-subtle-fg" : "text-sk-muted hover:bg-sk-hover hover:text-sk-ink"
                }`}
              >
                <span className="mt-0.5 flex shrink-0">
                  {here ? <BookOpen className="size-4" aria-hidden /> : <ChapterStatus book={book} chapter={c.slug} />}
                </span>
                <span className="min-w-0">
                  {chip && <span className="mr-1.5 font-sk-mono text-xs opacity-75">{chip}</span>}
                  {c.title}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
