"use client";

import { Check, Undo2 } from "lucide-react";
import { Button } from "@/components/skins/button-depth";
import { setChapterDone, useProgress } from "@/lib/progress";

/** One rule, stated plainly: reaching the end marks a chapter finished; the reader can change it. */
export function MarkDone({ book, chapter, unit }: { book: string; chapter: string; unit: string }) {
  const s = useProgress();
  const done = s.chapters[`${book}/${chapter}`]?.done ?? false;
  return (
    <div className="flex flex-col items-start gap-4 rounded-[16px] border border-sk-border bg-sk-surface p-6 shadow-sk-card sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="flex items-center gap-2 text-base font-semibold">
          {done && <Check className="size-4 text-sk-success" aria-hidden />}
          {done ? `${unit[0].toUpperCase()}${unit.slice(1)} finished` : `End of this ${unit}`}
        </p>
        <p className="mt-1 text-sm text-sk-muted">
          {done ? "It counts towards your progress. Not done with it yet? Undo." : `Reaching the end marks the ${unit} finished.`}
        </p>
      </div>
      {done ? (
        <Button variant="secondary" icon={<Undo2 />} onClick={() => setChapterDone(book, chapter, false)}>
          Mark as unfinished
        </Button>
      ) : (
        <Button variant="secondary" icon={<Check />} onClick={() => setChapterDone(book, chapter, true)}>
          Mark as finished
        </Button>
      )}
    </div>
  );
}
