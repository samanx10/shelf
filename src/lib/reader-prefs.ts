"use client";

import { useSyncExternalStore } from "react";
import { DEFAULT_PREFS, PAPER_KEY, READER_KEY, applyPrefs, type ReaderPrefs } from "./reader-config";

export * from "./reader-config";

let cached: ReaderPrefs | null = null;
const listeners = new Set<() => void>();

function read(): ReaderPrefs {
  if (cached) return cached;
  try {
    cached = { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem(READER_KEY) || "{}") };
  } catch {
    cached = DEFAULT_PREFS;
  }
  return cached!;
}

export function setPrefs(patch: Partial<ReaderPrefs>) {
  const next = { ...read(), ...patch };
  cached = next;
  try {
    localStorage.setItem(READER_KEY, JSON.stringify(next));
  } catch {
    /* private mode: keep it for this visit */
  }
  applyPrefs(next);
  listeners.forEach((l) => l());
}

export function resetPrefs() {
  setPrefs(DEFAULT_PREFS);
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

export function useReaderPrefs(): ReaderPrefs {
  return useSyncExternalStore(subscribe, read, () => DEFAULT_PREFS);
}

// ---------- Page theme: light, paper or dark ----------

export type PageTheme = "light" | "paper" | "dark";

export function currentTheme(): PageTheme {
  const root = document.documentElement;
  if (root.classList.contains("dark")) return "dark";
  return root.classList.contains("paper") ? "paper" : "light";
}

/** Sets the page theme and tells every theme control (header switch, settings panel) to redraw. */
export function setTheme(t: PageTheme) {
  const root = document.documentElement;
  root.classList.toggle("dark", t === "dark");
  try {
    localStorage.setItem("shelf:theme", t === "dark" ? "dark" : "light");
    if (t !== "dark") localStorage.setItem(PAPER_KEY, t === "paper" ? "1" : "0");
  } catch {
    /* ignore */
  }
  root.classList.toggle("paper", t === "paper");
  window.dispatchEvent(new Event("shelf:theme"));
}

/** Returning from dark mode restores the reader's light variant (white or paper). */
export function lightVariant(): PageTheme {
  try {
    return localStorage.getItem(PAPER_KEY) === "1" ? "paper" : "light";
  } catch {
    return "light";
  }
}
