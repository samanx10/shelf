"use client";

import { ArrowRight, History, RotateCcw, Search } from "lucide-react";
import { Button } from "@/components/skins/button-depth";
import { Progress } from "@/components/skins/progress-depth";
import { lastAnywhere, timeAgo, useProgress } from "@/lib/progress";
import { SHELF } from "@/lib/books";
import { cutWords } from "@/lib/text";
import { openPalette } from "./search/command-palette";

/** Home: the first thing a returning reader sees, one button back to the exact paragraph. */
export function ContinueCard() {
  const s = useProgress();
  const pos = lastAnywhere(s);
  if (!pos) return null;
  const entry = SHELF.find((b) => b.slug === pos.book);
  const href = `/${pos.book}/${pos.chapter}/#${pos.anchor}`;
  const pct = Math.round(pos.pct * 100);

  return (
    <section
      aria-label="Continue reading"
      data-hue={entry?.hue}
      className="grid gap-6 rounded-[24px] border border-sk-border bg-sk-raised p-6 shadow-sk-raised md:grid-cols-[minmax(0,1fr)_auto] md:items-end"
    >
      <div className="min-w-0">
        <p className="eyebrow flex items-center gap-2">
          <History className="size-4" aria-hidden /> Continue reading · {timeAgo(pos.at)}
        </p>
        <h2 className="mt-3 text-xl font-semibold tracking-tight text-balance">
          <span className="text-sk-accent-text">{pos.chapterLabel || entry?.short}</span>
          <span className="text-sk-faint"> · </span>
          {pos.chapterTitle}
        </h2>
        <p className="mt-1 text-sm text-sk-muted">
          {entry?.title} · {pos.section}
        </p>
        <p className="mt-4 max-w-2xl border-l-2 border-sk-accent-border pl-3 font-serif text-base leading-relaxed text-sk-muted italic">
          {cutWords(pos.snippet, 150)}
        </p>
        <Progress value={pct} label={`${pct}% through this ${entry?.unit ?? "chapter"}`} showValue={false} className="mt-5 w-full max-w-sm" />
      </div>
      <div className="flex flex-col gap-2 sm:flex-row md:flex-col lg:flex-row">
        <Button href={href} size="lg" iconRight={<ArrowRight />} className="sm:order-2 md:order-1 lg:order-2">
          Continue
        </Button>
        <Button variant="secondary" size="lg" icon={<Search />} onClick={() => openPalette()} className="sm:order-1 md:order-2 lg:order-1">
          Somewhere else
        </Button>
      </div>
    </section>
  );
}

/** Book page hero: Continue when there is a saved place, otherwise Start reading. */
export function HeroActions({ book, first, unit }: { book: string; first: string; unit: string }) {
  const s = useProgress();
  const pos = s.last[book];
  if (pos) {
    return (
      <div className="space-y-4">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Button variant="inverse" size="lg" href={`/${book}/${pos.chapter}/#${pos.anchor}`} iconRight={<ArrowRight />}>
            Continue {pos.chapterLabel || pos.chapterTitle}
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
          {Math.round(pos.pct * 100)}% through this {unit} · {pos.section} · {timeAgo(pos.at)}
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
