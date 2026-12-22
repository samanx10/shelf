"use client";

import { useSyncExternalStore } from "react";

// Reading progress lives in localStorage: no account, no server, works offline.
// (Optional sync across devices is a later phase; see docs/PLAN.md.)

export type Position = {
  book: string;
  chapter: string;
  chapterTitle: string;
  chapterLabel: string;
  anchor: string; // id of the paragraph or heading at the top of the screen
  section: string; // nearest ## heading
  snippet: string; // first words of that paragraph, to recognise the spot
  pct: number; // 0..1 through the chapter
  at: number; // epoch ms
  minutes?: number; // the chapter's reading time, for "12 min left" (older saves lack it)
};

export type ChapterProgress = { pct: number; done: boolean; at: number };

export type ProgressState = {
  v: 1;
  last: Record<string, Position>; // per book
  recent: Position[]; // newest first, one per chapter
  chapters: Record<string, ChapterProgress>; // "book/chapter"
  bookmark: Position | null;
  /** Recall-card reviews, "book/chapter#i": Leitner box and when it is next due. */
  cards?: Record<string, CardReview>;
};

export type CardReview = { box: number; due: number };

const KEY = "shelf:v1";
const EMPTY: ProgressState = { v: 1, last: {}, recent: [], chapters: {}, bookmark: null };

let cached: ProgressState | null = null;

// Chapters a rewrite removed. Saved places and marks that point at them would send the
// reader to a missing page, so they are dropped when progress is loaded.
const RETIRED: Record<string, string[]> = {
  // Kubernetes went from 15 days to 55 days (December 2026).
  kubernetes: [
    "day01-containers-from-scratch",
    "day02-why-kubernetes-first-cluster",
    "day03-pods-and-yaml",
    "day04-deployments-and-rollouts",
    "day05-services-and-dns",
    "day06-configmaps-and-secrets",
    "day07-health-checks-and-resources",
    "day08-storage-and-stateful-apps",
    "day09-workloads-and-scheduling",
    "day10-ingress-and-gateway-api",
    "day11-security-basics",
    "day12-packaging-kustomize-helm",
    "day13-debugging-and-observability",
    "day14-extending-kubernetes",
    "day15-capstone-and-road-ahead",
  ],
};

const retired = (book: string, chapter: string) => RETIRED[book]?.includes(chapter) ?? false;
const live = (p: Position | null | undefined) => !!p && !retired(p.book, p.chapter);
const liveKey = (key: string) => {
  const [book, rest = ""] = key.split("/");
  return !retired(book, rest.split("#")[0]);
};

function dropRetired(s: ProgressState): ProgressState {
  return {
    ...s,
    last: Object.fromEntries(Object.entries(s.last).filter(([, p]) => live(p))),
    recent: s.recent.filter(live),
    chapters: Object.fromEntries(Object.entries(s.chapters).filter(([k]) => liveKey(k))),
    bookmark: live(s.bookmark) ? s.bookmark : null,
    cards: s.cards && Object.fromEntries(Object.entries(s.cards).filter(([k]) => liveKey(k))),
  };
}
const listeners = new Set<() => void>();

function read(): ProgressState {
  if (cached) return cached;
  try {
    const raw = localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as ProgressState) : null;
    cached = parsed && parsed.v === 1 ? dropRetired({ ...parsed, bookmark: parsed.bookmark ?? null }) : EMPTY;
  } catch {
    cached = EMPTY;
  }
  return cached;
}

function write(next: ProgressState) {
  cached = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    /* private mode or full storage: keep it in memory */
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cached = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** Reads straight from storage (use in effects; hooks may still hold the server snapshot). */
export function getProgress(): ProgressState {
  return read();
}

export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function savePosition(pos: Position) {
  const s = read();
  const key = `${pos.book}/${pos.chapter}`;
  const prev = s.chapters[key];
  const pct = Math.max(prev?.pct ?? 0, pos.pct);
  write({
    ...s,
    last: { ...s.last, [pos.book]: pos },
    recent: [pos, ...s.recent.filter((r) => !(r.book === pos.book && r.chapter === pos.chapter))].slice(0, 8),
    // Reaching the end of a chapter marks it finished (it can be undone on the page).
    chapters: { ...s.chapters, [key]: { pct, done: prev?.done || pct >= 0.98, at: pos.at } },
  });
}

export function saveBookmark(pos: Position) {
  write({ ...read(), bookmark: pos });
}

export function clearBookmark() {
  write({ ...read(), bookmark: null });
}

export async function resetSiteData() {
  cached = EMPTY;
  listeners.forEach((l) => l());

  try {
    localStorage.clear();
    sessionStorage.clear();
  } catch {
    // Storage can be unavailable in private browsing or a restricted iframe.
  }

  if (typeof indexedDB !== "undefined" && indexedDB.databases) {
    const databases = await indexedDB.databases();
    await Promise.all(
      databases
        .filter((database): database is IDBDatabaseInfo & { name: string } => Boolean(database.name))
        .map(({ name }) => new Promise<void>((resolve) => {
          const request = indexedDB.deleteDatabase(name);
          request.onsuccess = request.onerror = request.onblocked = () => resolve();
        })),
    );
  }

  if (typeof caches !== "undefined") {
    await Promise.all((await caches.keys()).map((key) => caches.delete(key)));
  }

  if (typeof navigator !== "undefined" && "serviceWorker" in navigator) {
    await Promise.all((await navigator.serviceWorker.getRegistrations()).map((registration) => registration.unregister()));
  }

  document.cookie.split(";").forEach((cookie) => {
    const name = cookie.split("=")[0]?.trim();
    if (name) document.cookie = `${name}=; Max-Age=0; path=/`;
  });
}

export function setChapterDone(book: string, chapter: string, done: boolean) {
  const s = read();
  const key = `${book}/${chapter}`;
  const prev = s.chapters[key] ?? { pct: 0, done: false, at: Date.now() };
  write({ ...s, chapters: { ...s.chapters, [key]: { ...prev, done, at: Date.now() } } });
}

const DAY = 86_400_000;
/** Days until a card returns, by box: knowing it again and again pushes it further out. */
const INTERVALS = [1, 3, 7, 21, 60];

/** Records an answer to a recall card and schedules its next review. */
export function rateCard(book: string, chapter: string, i: number, knew: boolean) {
  const s = read();
  const key = `${book}/${chapter}#${i}`;
  const prev = s.cards?.[key];
  const box = knew ? Math.min((prev?.box ?? -1) + 1, INTERVALS.length - 1) : 0;
  const due = Date.now() + (knew ? INTERVALS[box] : 1) * DAY;
  write({ ...s, cards: { ...s.cards, [key]: { box, due } } });
}

/** Chapters with recall cards due now, most overdue first. */
export function dueReviews(s: ProgressState, now = Date.now()): { book: string; chapter: string; count: number }[] {
  const by = new Map<string, { book: string; chapter: string; count: number; oldest: number }>();
  for (const [key, r] of Object.entries(s.cards ?? {})) {
    if (r.due > now) continue;
    const [path] = key.split("#");
    const [book, chapter] = path.split("/");
    const g = by.get(path) ?? { book, chapter, count: 0, oldest: r.due };
    g.count++;
    g.oldest = Math.min(g.oldest, r.due);
    by.set(path, g);
  }
  return [...by.values()].sort((a, b) => a.oldest - b.oldest).map(({ book, chapter, count }) => ({ book, chapter, count }));
}

export function lastAnywhere(s: ProgressState): Position | null {
  return s.recent[0] ?? null;
}

export function finishedCount(s: ProgressState, book: string, chapters: string[]): number {
  return chapters.filter((c) => s.chapters[`${book}/${c}`]?.done).length;
}

export function bookPercent(s: ProgressState, book: string, chapters: string[]): number {
  if (!chapters.length) return 0;
  const sum = chapters.reduce((acc, c) => {
    const p = s.chapters[`${book}/${c}`];
    return acc + (p?.done ? 1 : Math.min(p?.pct ?? 0, 1));
  }, 0);
  return Math.round((sum / chapters.length) * 100);
}

/** Reading time left, e.g. "12 min left"; readers act on time, not on percentages. */
export function timeLeft(minutes: number | undefined, pct: number): string {
  if (pct >= 0.98) return "Finished";
  if (!minutes) return `${Math.round(pct * 100)}% read`;
  const left = Math.max(1, Math.round(minutes * (1 - pct)));
  if (left < 60) return `${left} min left`;
  const h = Math.floor(left / 60);
  const m = left % 60;
  return m ? `${h} h ${m} min left` : `${h} h left`;
}

export function timeAgo(at: number): string {
  const m = Math.round((Date.now() - at) / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} h ago`;
  const d = Math.round(h / 24);
  return d === 1 ? "yesterday" : `${d} days ago`;
}
