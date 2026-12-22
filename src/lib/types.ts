export type Span = { t: string; b?: 1; i?: 1; c?: 1; h?: string };

export type Block =
  | { k: "h"; l: number; id: string; s: Span[] }
  | { k: "p"; id: string; s: Span[] }
  | { k: "list"; o: number; items: Block[][] }
  | { k: "code"; lang: string; text: string }
  | { k: "code-os"; variants: { os: "macos" | "linux" | "windows"; label: string; lang: string; text: string }[] }
  | { k: "table"; rows: Span[][][] }
  | { k: "callout"; id: string; kind: string; children: Block[]; os?: "macos" | "linux" | "windows" }
  | { k: "quote"; id: string; s: Span[]; cite: Span[] }
  | { k: "diagram"; src: string; caption: string; type: string; w: number; h: number }
  | { k: "cards"; cards: { q: string; a: string }[] }
  | { k: "hr" }
  | { k: "unknown"; kind: string; text: string };

export type OutlineItem = { id: string; text: string; level: number };

export type ChapterMeta = {
  slug: string;
  order: number;
  kind: "front" | "chapter" | "lab" | "appendix";
  num: number | string | null;
  label: string;
  title: string;
  fullTitle: string;
  words: number;
  minutes: number;
  part: string | null;
  outline: OutlineItem[];
};

export type Chapter = ChapterMeta & {
  epigraph: Extract<Block, { k: "quote" }> | null;
  blocks: Block[];
};

export type Part = { label: string; name: string; full: string; lo: number; hi: number; blurb: string };

export type Book = {
  slug: string;
  title: string;
  subtitle: string;
  author: string;
  chapterLabel: string;
  theme: string;
  parts: Part[];
  words: number;
  chapters: ChapterMeta[];
};

export type SearchRecord = { c: string; id: string; s: string; t: string };
