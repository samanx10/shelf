"use client";

import { useSyncExternalStore } from "react";
import { OS_KEY, detectOs, isOs, type Os } from "./platform-config";

export * from "./platform-config";

const listeners = new Set<() => void>();

function current(): Os {
  const o = document.documentElement.dataset.os;
  return isOs(o) ? o : detectOs();
}

/**
 * Switches every platform block on the site. CSS shows and hides the variants from <html data-os>, so
 * nothing re-renders. Pass the element the reader clicked in: blocks above it change height, and the page
 * is scrolled so that element stays exactly where it was under the pointer.
 */
export function setOs(o: Os, anchor?: Element | null) {
  const before = anchor?.getBoundingClientRect().top;
  document.documentElement.dataset.os = o;
  try {
    localStorage.setItem(OS_KEY, o);
  } catch {
    /* private mode: keep it for this visit */
  }
  if (anchor && before !== undefined) {
    const shift = anchor.getBoundingClientRect().top - before;
    if (shift) window.scrollTo({ top: window.scrollY + shift, behavior: "instant" });
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  // Another tab changed it: follow along.
  const onStorage = (e: StorageEvent) => {
    if (e.key !== OS_KEY) return;
    document.documentElement.dataset.os = isOs(e.newValue) ? e.newValue : detectOs();
    l();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

/** The reader's system; null while the static HTML hydrates (CSS has already drawn the right state). */
export function useOs(): Os | null {
  return useSyncExternalStore(subscribe, current, () => null);
}
