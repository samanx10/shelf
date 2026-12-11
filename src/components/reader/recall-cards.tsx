"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { Eye, LayoutGrid, Layers, RotateCcw } from "lucide-react";
import { Button } from "@/components/skins/button-depth";
import { rateCard, useProgress } from "@/lib/progress";
import { useBookSlug } from "./book-context";

type Card = { q: string; a: string };

/**
 * Retrieval practice as a deck: one question at a time, answer in your head, reveal, then say
 * whether you knew it. Answers schedule each card's next review (see dueReviews on the home page).
 */
export function RecallCards({ cards }: { cards: Card[] }) {
  const book = useBookSlug();
  const chapter = usePathname().split("/").filter(Boolean)[1] ?? "";
  const progress = useProgress();
  const [mode, setMode] = useState<"deck" | "list">("deck");
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [knew, setKnew] = useState(0);

  const done = i >= cards.length;
  const answer = (k: boolean) => {
    rateCard(book, chapter, i, k);
    if (k) setKnew((n) => n + 1);
    setShown(false);
    setI((n) => n + 1);
  };
  const restart = () => {
    setI(0);
    setKnew(0);
    setShown(false);
  };
  const reviewed = cards.filter((_, n) => progress.cards?.[`${book}/${chapter}#${n}`]).length;

  return (
    <div id="recall" className="recall my-10 font-sans">
      <div className="mb-4 flex items-center justify-between gap-4 text-sm text-sk-muted">
        <span>{mode === "deck" ? "Answer in your head first, then check." : `${cards.length} cards`}</span>
        <Button
          variant="ghost"
          size="sm"
          icon={mode === "deck" ? <LayoutGrid /> : <Layers />}
          onClick={() => setMode((m) => (m === "deck" ? "list" : "deck"))}
        >
          {mode === "deck" ? "See all" : "Practise"}
        </Button>
      </div>

      {mode === "list" ? (
        <dl className="divide-y divide-sk-hairline rounded-[16px] border border-sk-border bg-sk-surface shadow-sk-card">
          {cards.map((c, n) => (
            <div key={n} className="p-4 sm:p-5">
              <dt className="text-base font-medium text-sk-ink">{c.q}</dt>
              <dd className="mt-1.5 text-base text-sk-muted">{c.a}</dd>
            </div>
          ))}
        </dl>
      ) : done ? (
        <div className="recall-card grid place-items-center gap-3 p-8 text-center" aria-live="polite">
          <p className="text-[22px] font-semibold tracking-tight">
            You knew {knew} of {cards.length}
          </p>
          <p className="max-w-sm text-sm text-sk-muted">
            {knew === cards.length
              ? "Each card comes back in a few days, when it is about to fade."
              : "The ones you missed come back tomorrow. Recalling them then is what makes them stick."}
          </p>
          <Button variant="secondary" size="sm" icon={<RotateCcw />} onClick={restart} className="mt-2">
            Go again
          </Button>
        </div>
      ) : (
        <div className="relative">
          {/* The rest of the deck, peeking out underneath. */}
          {cards.length - i > 1 && <div aria-hidden className="recall-card absolute inset-x-3 -bottom-2 h-full opacity-60" />}
          {cards.length - i > 2 && <div aria-hidden className="recall-card absolute inset-x-6 -bottom-4 h-full opacity-30" />}
          <div key={i} className="recall-card recall-enter relative flex min-h-56 flex-col p-5 sm:p-7" aria-live="polite">
            <p className="text-xs font-medium text-sk-muted tabular-nums">
              Card {i + 1} of {cards.length}
            </p>
            <p className="mt-3 text-[20px] leading-snug font-semibold tracking-tight text-balance sm:text-[22px]">{cards[i].q}</p>
            {shown && <p className="recall-answer mt-4 border-t border-sk-hairline pt-4 font-serif text-[17px] leading-relaxed text-sk-ink">{cards[i].a}</p>}
            <div className="mt-auto flex flex-wrap items-center gap-2 pt-6">
              {shown ? (
                <>
                  <Button size="sm" onClick={() => answer(true)}>
                    Knew it
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => answer(false)}>
                    Not yet
                  </Button>
                </>
              ) : (
                <Button variant="secondary" size="sm" icon={<Eye />} onClick={() => setShown(true)}>
                  Show answer
                </Button>
              )}
              {reviewed > 0 && i === 0 && !shown && <span className="ml-auto text-xs text-sk-muted">Reviewed before: {reviewed} of {cards.length}</span>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
