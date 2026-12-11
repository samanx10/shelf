"use client";

import MiniSearch from "minisearch";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, CornerDownLeft, History, Search, TextQuote, X } from "lucide-react";
import { SHELF } from "@/lib/books";
import { useModal } from "@/components/use-modal";
import { timeAgo, timeLeft, useProgress } from "@/lib/progress";
import type { Book, SearchRecord } from "@/lib/types";

type Doc = SearchRecord & { key: string; book: string };
type Hit = {
  kind: "chapter" | "passage" | "recent";
  book: string;
  chapter: string;
  anchor?: string;
  title: string;
  meta: string;
  snippet?: string;
};

// Loaded once per book on first open, then kept in memory.
const loaded = new Map<string, Promise<{ book: Book; index: MiniSearch<Doc> }>>();

function loadBook(slug: string) {
  let p = loaded.get(slug);
  if (!p) {
    p = Promise.all([
      fetch(`/books/${slug}/book.json`).then((r) => r.json() as Promise<Book>),
      fetch(`/books/${slug}/search.json`).then((r) => r.json() as Promise<SearchRecord[]>),
    ]).then(([book, records]) => {
      const index = new MiniSearch<Doc>({
        idField: "key",
        fields: ["t", "s"],
        storeFields: ["c", "id", "s", "t", "book"],
        searchOptions: { boost: { s: 0.6 }, prefix: true, fuzzy: 0.15, combineWith: "AND" },
      });
      index.addAll(records.map((r) => ({ ...r, key: `${r.c}#${r.id}`, book: slug })));
      return { book, index };
    });
    loaded.set(slug, p);
  }
  return p;
}

export function openPalette(detail?: { scope?: string }) {
  window.dispatchEvent(new CustomEvent("palette:open", { detail }));
}

function snippetFor(text: string, terms: string[]) {
  const lower = text.toLowerCase();
  let at = -1;
  for (const t of terms) {
    at = lower.indexOf(t.toLowerCase());
    if (at >= 0) break;
  }
  // Start and end on word boundaries.
  let start = Math.max(0, at - 60);
  if (start > 0) start = text.indexOf(" ", start) + 1 || start;
  let end = Math.min(text.length, start + 190);
  if (end < text.length) end = text.lastIndexOf(" ", end) > start ? text.lastIndexOf(" ", end) : end;
  return (start > 0 ? "…" : "") + text.slice(start, end).trim() + (end < text.length ? "…" : "");
}

function Highlight({ text, terms }: { text: string; terms: string[] }) {
  if (!terms.length) return <>{text}</>;
  // Mark matches only at the start of a word: "ing" should not light up the middle of "nothing".
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(${terms.map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "giu");
  return (
    <>
      {text.split(re).map((part, i) =>
        i % 2 === 1 ? (
          <mark key={i} className="rounded-sm bg-sk-accent-subtle text-sk-accent-subtle-fg">
            {part}
          </mark>
        ) : (
          <span key={i}>{part}</span>
        ),
      )}
    </>
  );
}

export function CommandPalette() {
  const router = useRouter();
  const pathname = usePathname();
  const progress = useProgress();
  const currentBook = SHELF.find((b) => pathname.startsWith(`/${b.slug}`))?.slug ?? null;

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [scope, setScope] = useState<string>("all");
  const [data, setData] = useState<Record<string, { book: Book; index: MiniSearch<Doc> }>>({});
  const [loading, setLoading] = useState(false);
  const [sel, setSel] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const panel = useModal<HTMLDivElement>(open, () => setOpen(false));
  // Between ⌘K and the input mounting, keys would go to the page. Catch them and type them in.
  const opening = useRef(false);
  useEffect(() => {
    if (!open) opening.current = false;
  }, [open]);

  const show = useCallback(
    (s?: string) => {
      setScope(s ?? currentBook ?? "all");
      setQuery("");
      setSel(0);
      opening.current = true;
      setOpen(true);
    },
    [currentBook],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (opening.current && document.activeElement !== input.current) {
        if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
          e.preventDefault();
          setQuery((q) => q + e.key);
          return;
        }
      } else opening.current = false;
      const typing = (e.target as HTMLElement)?.closest("input, textarea, [contenteditable]");
      if ((e.key === "k" && (e.metaKey || e.ctrlKey)) || (e.key === "/" && !typing)) {
        e.preventDefault();
        show();
      }
    };
    const onOpen = (e: Event) => show((e as CustomEvent<{ scope?: string } | undefined>).detail?.scope);
    window.addEventListener("keydown", onKey);
    window.addEventListener("palette:open", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("palette:open", onOpen);
    };
  }, [show]);

  useEffect(() => {
    if (!open) return;
    const wanted = scope === "all" ? SHELF.map((b) => b.slug) : [scope];
    const missing = wanted.filter((w) => !data[w]);
    if (missing.length) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(true);
      Promise.all(missing.map((m) => loadBook(m).then((d) => [m, d] as const)))
        .then((pairs) => setData((prev) => ({ ...prev, ...Object.fromEntries(pairs) })))
        .finally(() => setLoading(false));
    }
  }, [open, scope, data]);

  const terms = useMemo(() => query.trim().split(/\s+/).filter((t) => t.length > 1), [query]);

  const hits: Hit[] = useMemo(() => {
    const books = Object.entries(data).filter(([slug]) => scope === "all" || slug === scope);
    const q = query.trim();
    if (!q) {
      return progress.recent
        .filter((r) => scope === "all" || r.book === scope)
        .slice(0, 6)
        .map((r) => ({
          kind: "recent" as const,
          book: r.book,
          chapter: r.chapter,
          anchor: r.anchor,
          title: `${r.chapterLabel ? r.chapterLabel + " · " : ""}${r.chapterTitle}`,
          meta: `${timeLeft(r.minutes, r.pct)} · ${r.section} · ${timeAgo(r.at)}`,
          snippet: r.snippet,
        }));
    }
    const lower = q.toLowerCase();
    const chapters: Hit[] = books.flatMap(([slug, { book }]) =>
      book.chapters
        .filter((c) => `${c.label} ${c.title}`.toLowerCase().includes(lower) || String(c.num) === q)
        .map((c) => ({
          kind: "chapter" as const,
          book: slug,
          chapter: c.slug,
          title: `${c.label ? c.label + " · " : ""}${c.title}`,
          meta: `${book.title} · ${c.minutes} min`,
        })),
    );
    const passages: Hit[] = books
      .flatMap(([slug, { book, index }]) =>
        index.search(q).slice(0, 25).map((r) => {
          const ch = book.chapters.find((c) => c.slug === r.c);
          return {
            score: r.score,
            hit: {
              kind: "passage" as const,
              book: slug,
              chapter: r.c as string,
              anchor: r.id as string,
              title: `${ch?.label ? ch.label + " · " : ""}${ch?.title ?? r.c}`,
              meta: r.s as string,
              snippet: snippetFor(r.t as string, terms),
            },
          };
        }),
      )
      .sort((a, b) => b.score - a.score)
      .slice(0, 30)
      .map((x) => x.hit);
    return [...chapters.slice(0, 5), ...passages];
  }, [data, scope, query, terms, progress.recent]);

  useEffect(() => {
    list.current?.querySelector(`[data-i="${sel}"]`)?.scrollIntoView({ block: "nearest" });
  }, [sel]);

  const go = (h: Hit) => {
    setOpen(false);
    const url = `/${h.book}/${h.chapter}/${h.anchor ? `#${h.anchor}` : ""}`;
    const samePage = pathname.replace(/\/$/, "") === `/${h.book}/${h.chapter}`;
    router.push(url);
    if (samePage && h.anchor) {
      window.setTimeout(() => window.dispatchEvent(new CustomEvent("reader:flash", { detail: h.anchor })), 50);
    }
  };

  if (!open) return null;

  const scopes = [{ slug: "all", short: "All books" }, ...SHELF.map((b) => ({ slug: b.slug, short: b.short }))];

  return (
    <div
      data-hue={SHELF.find((b) => b.slug === (scope === "all" ? currentBook : scope))?.hue ?? "graphite"}
      className="fixed inset-0 z-[60] flex items-start justify-center bg-black/50 px-3 pt-[8vh] backdrop-blur-[2px] sm:pt-[12vh]"
      onMouseDown={() => setOpen(false)}
    >
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Continue from"
        onMouseDown={(e) => e.stopPropagation()}
        className="flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded-[16px] border border-sk-border bg-sk-overlay text-sk-ink shadow-sk-modal"
      >
        <div className="flex items-center gap-3 border-b border-sk-hairline px-4">
          <Search className="size-5 shrink-0 text-sk-muted" aria-hidden />
          <input
            ref={input}
            data-autofocus
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSel(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") setOpen(false);
              else if (e.key === "ArrowDown") {
                e.preventDefault();
                setSel((s) => Math.min(hits.length - 1, s + 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setSel((s) => Math.max(0, s - 1));
              } else if (e.key === "Enter" && hits[sel]) go(hits[sel]);
            }}
            placeholder="Type a phrase you remember, a topic or a chapter…"
            className="palette-input h-14 flex-1 bg-transparent text-base outline-none placeholder:text-sk-muted focus-visible:outline-none"
            aria-label="Search the books"
          />
          <button type="button" onClick={() => setOpen(false)} className="grid size-8 place-items-center rounded-[10px] text-sk-muted hover:bg-sk-hover" aria-label="Close">
            <X className="size-4" />
          </button>
        </div>

        <div className="flex gap-1.5 border-b border-sk-hairline px-4 py-2">
          {scopes.map((s) => (
            <button
              key={s.slug}
              type="button"
              onClick={() => {
                setScope(s.slug);
                setSel(0);
              }}
              className={`rounded-[10px] px-3 py-1 text-xs font-medium transition ${
                scope === s.slug ? "bg-sk-accent-subtle text-sk-accent-subtle-fg ring-1 ring-sk-accent-border" : "text-sk-muted hover:bg-sk-hover hover:text-sk-ink"
              }`}
            >
              {s.short}
            </button>
          ))}
        </div>

        <ul ref={list} className="flex-1 overflow-y-auto p-2" role="listbox">
          {!query.trim() && (
            <li className="eyebrow px-3 pt-2 pb-2">
              {hits.length ? "Continue where you left off" : "Nothing read yet. Search for anything you want to learn."}
            </li>
          )}
          {query.trim() && loading && <li className="px-3 py-6 text-center text-sm text-sk-muted">Loading the books…</li>}
          {query.trim() && !loading && hits.length === 0 && (
            <li className="px-3 py-8 text-center text-sm text-sk-muted">
              {scope === "all" ? (
                "No match. Try fewer or different words."
              ) : (
                <>
                  Nothing in {SHELF.find((b) => b.slug === scope)?.short}.{" "}
                  <button
                    type="button"
                    onClick={() => {
                      setScope("all");
                      setSel(0);
                    }}
                    className="font-medium text-sk-accent-text underline underline-offset-4"
                  >
                    Search all books
                  </button>
                </>
              )}
            </li>
          )}
          {hits.map((h, i) => {
            const Icon = h.kind === "recent" ? History : h.kind === "chapter" ? BookOpen : TextQuote;
            const prev = hits[i - 1];
            const header = query.trim() && h.kind !== prev?.kind ? (h.kind === "chapter" ? "Chapters" : "Passages") : null;
            return (
              <li key={`${h.kind}-${h.book}-${h.chapter}-${h.anchor ?? ""}-${i}`} role="presentation">
                {header && <p className="eyebrow px-3 pt-4 pb-2">{header}</p>}
                <button
                  type="button"
                  role="option"
                  aria-selected={sel === i}
                  data-i={i}
                  onMouseMove={() => setSel(i)}
                  onClick={() => go(h)}
                  className={`flex w-full items-start gap-3 rounded-[10px] px-3 py-2.5 text-left ${sel === i ? "bg-sk-hover" : ""}`}
                >
                  <Icon className="mt-0.5 size-4 shrink-0 text-sk-muted" aria-hidden />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium">{h.title}</span>
                    <span className="block truncate text-sm text-sk-muted">
                      {scope === "all" && <span>{SHELF.find((b) => b.slug === h.book)?.short} · </span>}
                      {h.meta}
                    </span>
                    {h.snippet && (
                      <span className="mt-1 line-clamp-2 block font-serif text-sm leading-snug text-sk-muted">
                        <Highlight text={h.snippet} terms={terms} />
                      </span>
                    )}
                  </span>
                  {sel === i && <CornerDownLeft className="mt-0.5 hidden size-4 shrink-0 text-sk-muted sm:block" aria-hidden />}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="hidden items-center justify-between border-t border-sk-hairline px-4 py-2 text-xs text-sk-muted sm:flex">
          <span>↑↓ to move · Enter to open · Esc to close</span>
          <span>Opens at the exact paragraph</span>
        </div>
      </div>
    </div>
  );
}
