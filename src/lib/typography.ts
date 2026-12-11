import "server-only";
import { smartQuotes } from "../../scripts/smart-quotes.mjs";
import type { Block, Book, Chapter, Span } from "./types";

// Build-time typography pass over the exported content: typographer's quotes everywhere except code.

const q = (t: string) => smartQuotes(t);

function spans(list: Span[]): Span[] {
  let before = " ";
  return list.map((s) => {
    const t = s.c ? s.t : (smartQuotes(s.t, before));
    before = s.t.slice(-1) || before;
    return t === s.t ? s : { ...s, t };
  });
}

function block(b: Block): Block {
  switch (b.k) {
    case "h":
    case "p":
      return { ...b, s: spans(b.s) };
    case "list":
      return { ...b, items: b.items.map((item) => item.map(block)) };
    case "table":
      return { ...b, rows: b.rows.map((row) => row.map(spans)) };
    case "callout":
      return { ...b, children: b.children.map(block) };
    case "quote":
      return { ...b, s: spans(b.s), cite: spans(b.cite) };
    case "diagram":
      return { ...b, caption: q(b.caption) };
    case "cards":
      return { ...b, cards: b.cards.map((c) => ({ q: q(c.q), a: q(c.a) })) };
    default:
      return b;
  }
}

export function typesetChapter(c: Chapter): Chapter {
  return {
    ...c,
    title: q(c.title),
    fullTitle: q(c.fullTitle),
    outline: c.outline.map((o) => ({ ...o, text: q(o.text) })),
    epigraph: c.epigraph ? (block(c.epigraph) as Chapter["epigraph"]) : null,
    blocks: c.blocks.map(block),
  };
}

export function typesetBook(b: Book): Book {
  return {
    ...b,
    title: q(b.title),
    subtitle: q(b.subtitle),
    parts: b.parts.map((p) => ({ ...p, name: q(p.name), full: q(p.full), blurb: q(p.blurb) })),
    chapters: b.chapters.map((c) => ({ ...c, title: q(c.title), fullTitle: q(c.fullTitle), outline: c.outline.map((o) => ({ ...o, text: q(o.text) })) })),
  };
}
