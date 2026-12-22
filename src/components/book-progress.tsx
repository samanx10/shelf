"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight, BookOpen, Check, Circle } from "lucide-react";
import { Progress } from "@/components/skins/progress-depth";
import { bookPercent, finishedCount, timeLeft, useProgress } from "@/lib/progress";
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
                className={`relative flex items-start gap-2.5 rounded-[10px] py-1.5 pr-2 leading-snug transition-colors ${
                  c.kind === "lab" ? "pl-6" : "pl-2"
                } ${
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

/**
 * Book page, for returning readers: the one chapter to read next, lifted out of the list.
 * New readers already have "Start reading" in the hero, so this stays hidden for them.
 */
export function UpNext({
  book,
  chapters,
}: {
  book: string;
  chapters: { slug: string; label: string; title: string; minutes: number; preview: string }[];
}) {
  const s = useProgress();
  const started = chapters.some((c) => s.chapters[`${book}/${c.slug}`]);
  if (!started) return null;
  // The chapter they are in, if unfinished; otherwise the first unfinished one after it.
  const at = Math.max(0, chapters.findIndex((c) => c.slug === s.last[book]?.chapter));
  const open = (c: (typeof chapters)[number]) => !s.chapters[`${book}/${c.slug}`]?.done;
  const next = chapters.slice(at).find(open) ?? chapters.find(open);
  if (!next) {
    return (
      <p className="flex items-center gap-2 rounded-[16px] border border-sk-accent-border bg-sk-accent-subtle px-5 py-4 font-medium text-sk-accent-subtle-fg">
        <Check className="size-5" aria-hidden /> You have finished this book.
      </p>
    );
  }
  const p = s.chapters[`${book}/${next.slug}`]?.pct ?? 0;
  return (
    <Link
      href={`/${book}/${next.slug}/`}
      className="group flex flex-col gap-4 rounded-[20px] border border-sk-accent-border bg-sk-accent-subtle p-5 shadow-sk-card transition-[box-shadow,translate] duration-(--sk-motion-base) ease-sk-out hover:-translate-y-0.5 hover:shadow-sk-raised motion-reduce:transition-none sm:flex-row sm:items-center sm:p-6"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-medium text-sk-accent-text">
          {p > 0.02 ? "Continue" : "Up next"} <span className="text-sk-muted">· {timeLeft(next.minutes, p)}</span>
        </span>
        <span className="mt-1 block text-xl font-semibold tracking-tight text-sk-ink">
          {next.label && <span className="text-sk-accent-text">{next.label}: </span>}
          {next.title}
        </span>
        {next.preview && <span className="mt-1 line-clamp-1 block text-sm text-sk-muted">{next.preview}</span>}
      </span>
      <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-[12px] bg-sk-accent px-4 py-2.5 text-sm font-semibold text-white shadow-sk-card transition-[gap] group-hover:gap-3 sm:self-center">
        {p > 0.02 ? "Continue" : "Start"} <ArrowRight className="size-4" aria-hidden />
      </span>
    </Link>
  );
}
