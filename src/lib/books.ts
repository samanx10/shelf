import type { ChapterMeta } from "./types";

// Presentation settings per book. Content comes from content/<slug>/ (see content.ts).
export const SHELF = [
  {
    slug: "how-to-think",
    hue: "ember",
    title: "How to Think in the AI Era",
    short: "How to Think",
    cover: "How to Think",
    pitch: "Sharper thinking, deeper focus and better judgment when machines do the busywork.",
    unit: "chapter",
    motif: "rings",
    next: "kubernetes",
  },
  {
    slug: "kubernetes",
    hue: "ocean",
    title: "Kubernetes from Zero to Hero",
    short: "Kubernetes",
    // A soft hyphen lets the word break on the small cover, where it is wider than the cover.
    cover: "Kuber\u00ADnetes",
    pitch: "From your first container to building, securing and fixing real clusters, ready for the CKA. 55 days, a lab every day.",
    unit: "day",
    motif: "wheel",
    next: "envoy-gateway",
  },
  {
    slug: "envoy-gateway",
    hue: "violet",
    title: "From Zero to Envoy Gateway Contributor",
    short: "Envoy Gateway",
    cover: "Envoy Gateway",
    pitch: "From networking basics to your first merged pull request, one hour a day for 15 days.",
    unit: "day",
    motif: "lanes",
    next: "how-to-think",
  },
] as const;

export type ShelfSlug = (typeof SHELF)[number]["slug"];

export function shelfEntry(slug: string) {
  return SHELF.find((b) => b.slug === slug);
}

/** The book recommended when a reader finishes this one (Kubernetes leads into Envoy Gateway). */
export function nextOnShelf(slug: string) {
  const next = shelfEntry(slug)?.next;
  return SHELF.find((b) => b.slug === next) ?? SHELF.find((b) => b.slug !== slug)!;
}

/** The heading a chapter is listed under: its part, or "Start here" / "Appendices". */
export function groupOf(c: ChapterMeta): string {
  return c.part ?? (c.kind === "front" ? "Start here" : c.kind === "appendix" ? "Appendices" : "");
}

/** Only numbered chapters (or days) count towards "N of 15 finished". */
export function countable(chapters: ChapterMeta[]): string[] {
  return chapters.filter((c) => c.kind === "chapter").map((c) => c.slug);
}

/** "Chapter 4", "Day 3", "Appendix B", or the title for front matter. */
export function chapterName(c: Pick<ChapterMeta, "label" | "title">): string {
  return c.label || c.title;
}

/** Two-digit ornament for lists only: "04", "B". */
export function chapterChip(c: Pick<ChapterMeta, "kind" | "num">): string | null {
  if (c.kind === "chapter") return String(c.num).padStart(2, "0");
  if (c.kind === "appendix") return String(c.num ?? "");
  if (c.kind === "lab") return "Lab";
  return null;
}

/** Section names that open every chapter and say nothing about it in a preview. */
export const BOILERPLATE_SECTIONS = new Set(["At a glance", "Today's plan"]);
