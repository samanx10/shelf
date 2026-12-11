"use client";

import { ArrowRight, Bookmark, History, Layers, RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/skins/button-depth";
import { ResetDataButton } from "@/components/reset-data";
import { Progress } from "@/components/skins/progress-depth";
import { dueReviews, lastAnywhere, timeAgo, timeLeft, useProgress } from "@/lib/progress";
import { SHELF } from "@/lib/books";
import { openPalette } from "./search/command-palette";

/** Home: the first thing a returning reader sees, one button back to the exact paragraph. */
export function ContinueCard() {
  const s = useProgress();
  const pos = s.bookmark ?? lastAnywhere(s);
  if (!pos) return null;
  const entry = SHELF.find((b) => b.slug === pos.book);
  const href = `/${pos.book}/${pos.chapter}/#${pos.anchor}`;
  const pct = Math.round(pos.pct * 100);
  const bookmarked = s.bookmark !== null;

  return (
    <section
      aria-label="Continue reading"
      data-hue={entry?.hue}
      className="flex flex-col gap-5 rounded-[20px] border border-sk-border bg-sk-raised p-5 shadow-sk-raised sm:flex-row sm:items-center sm:p-6"
    >
      <div className="min-w-0 flex-1">
        <p className="flex items-center gap-1.5 text-sm text-sk-muted">
          {bookmarked ? <Bookmark className="size-4" aria-hidden /> : <History className="size-4" aria-hidden />} {bookmarked ? "Your bookmark" : "Where you left off"}, {timeAgo(pos.at)}
        </p>
        <h2 className="mt-2 text-xl font-semibold tracking-tight text-balance sm:text-2xl">
          {pos.chapterLabel ? `${pos.chapterLabel}: ` : ""}
          {pos.chapterTitle}
        </h2>
        <p className="mt-1 truncate text-sm text-sk-muted">
          {entry?.title}, {pos.section}
        </p>
        <Progress value={pct} label={timeLeft(pos.minutes, pos.pct)} showValue={false} className="mt-4 w-full max-w-xs" />
      </div>
      <div className="flex shrink-0 flex-col items-end gap-3">
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
          <Button variant="ghost" icon={<Search />} onClick={() => openPalette()}>
            Somewhere else
          </Button>
          <Button href={href} size="lg" iconRight={<ArrowRight />}>
            {bookmarked ? "Continue from bookmark" : "Continue reading"}
          </Button>
        </div>
        <ResetDataButton compact />
      </div>
    </section>
  );
}

/** Book page hero: Continue when there is a saved place, otherwise Start reading. */
export function HeroActions({ book, first }: { book: string; first: string }) {
  const s = useProgress();
  const pos = s.bookmark?.book === book ? s.bookmark : s.last[book];
  const bookmarked = s.bookmark?.book === book;
  if (pos) {
    return (
      <div className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Button variant="inverse" size="lg" href={`/${book}/${pos.chapter}/#${pos.anchor}`} iconRight={<ArrowRight />}>
            {bookmarked ? "Continue from bookmark" : `Continue: ${pos.chapterLabel || pos.chapterTitle}`}
          </Button>
          <Button
            variant="ghost"
            size="lg"
            href={`/${book}/${first}/`}
            icon={<RotateCcw />}
            className="text-white hover:not-data-disabled:from-white/10 hover:not-data-disabled:to-white/15"
          >
            Start over
          </Button>
        </div>
        <p className="text-sm text-white/75">
          {timeLeft(pos.minutes, pos.pct)} · {pos.section} · {timeAgo(pos.at)}
        </p>
      </div>
    );
  }
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <Button variant="inverse" size="lg" href={`/${book}/${first}/`} iconRight={<ArrowRight />}>
          Start reading
        </Button>
        <Button
          variant="ghost"
          size="lg"
          icon={<Search />}
          onClick={() => openPalette({ scope: book })}
          className="text-white hover:not-data-disabled:from-white/10 hover:not-data-disabled:to-white/15"
        >
          Read some already? Find your place
        </Button>
      </div>
    </div>
  );
}

/**
 * Home: recall cards that are due again. A small, specific reason to come back today:
 * the books teach spaced review, so the site keeps the schedule.
 */
export function DueReviews({ titles }: { titles: Record<string, { name: string; hue: string }> }) {
  const s = useProgress();
  const due = dueReviews(s).filter((d) => titles[`${d.book}/${d.chapter}`]);
  if (!due.length) return null;
  const total = due.reduce((n, d) => n + d.count, 0);
  const first = due[0];
  const t = titles[`${first.book}/${first.chapter}`];
  return (
    <section
      aria-label="Recall cards due"
      data-hue={t.hue}
      className="mt-4 flex flex-col gap-3 rounded-[20px] border border-sk-border bg-sk-surface p-4 shadow-sk-card sm:flex-row sm:items-center sm:px-6"
    >
      <span aria-hidden className="grid size-10 shrink-0 place-items-center rounded-[12px] bg-sk-accent-subtle text-sk-accent-text">
        <Layers className="size-5" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="font-semibold">
          {total} recall {total === 1 ? "card is" : "cards are"} due
        </p>
        <p className="truncate text-sm text-sk-muted">
          {t.name}
          {due.length > 1 && `, and ${due.length - 1} more ${due.length === 2 ? "chapter" : "chapters"}`}
        </p>
      </div>
      <Button variant="secondary" href={`/${first.book}/${first.chapter}/#recall`} iconRight={<ArrowRight />}>
        Review now
      </Button>
    </section>
  );
}
