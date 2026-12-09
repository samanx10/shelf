"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/skins/button-depth";

// Retrieval practice: answer in your head first, then flip.
export function RecallCards({ cards }: { cards: { q: string; a: string }[] }) {
  const [flipped, setFlipped] = useState<Set<number>>(new Set());
  const toggle = (i: number) =>
    setFlipped((s) => {
      const n = new Set(s);
      if (n.has(i)) n.delete(i);
      else n.add(i);
      return n;
    });

  return (
    <div className="my-8 font-sans">
      <div className="mb-3 flex min-h-8 items-center justify-between gap-4 text-sm text-sk-muted">
        <span>
          Answer in your head, then tap to check · {flipped.size} of {cards.length} revealed
        </span>
        {flipped.size > 0 && (
          <Button variant="ghost" size="sm" icon={<RotateCcw />} onClick={() => setFlipped(new Set())}>
            Reset
          </Button>
        )}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {cards.map((c, i) => {
          const on = flipped.has(i);
          return (
            <button
              key={i}
              type="button"
              onClick={() => toggle(i)}
              aria-expanded={on}
              className={`flex min-h-32 flex-col items-start justify-start rounded-[16px] border p-4 text-left shadow-sk-card transition-colors ${
                on ? "border-sk-accent-border bg-sk-accent-subtle/60" : "border-sk-border bg-sk-surface hover:border-sk-accent-border"
              }`}
            >
              <span className="eyebrow">Card {i + 1}</span>
              <span className="mt-2 text-base leading-snug font-medium text-sk-ink">{c.q}</span>
              {on ? (
                <span className="mt-3 w-full border-t border-sk-border pt-3 text-base leading-snug text-sk-accent-subtle-fg">{c.a}</span>
              ) : (
                <span className="mt-auto pt-3 text-sm text-sk-muted">Tap to reveal the answer</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
