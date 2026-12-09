"use client";

import type { ReactNode } from "react";
import { Background } from "@/components/skins/background-silk";

/** The Skins UI silk field behind the library hero, in a neutral graphite. Ends on a clean edge. */
export function SilkHero({ children }: { children: ReactNode }) {
  return (
    <div className="on-dark relative isolate overflow-hidden bg-sk-hue-deep text-white" data-hue="graphite">
      <div className="absolute inset-0 -z-10" aria-hidden>
        <Background speed="slow" grain className="!size-full" />
      </div>
      {/* Keeps the left-hand text readable on the brightest folds. */}
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/55 via-black/20 to-transparent" aria-hidden />
      {children}
    </div>
  );
}
