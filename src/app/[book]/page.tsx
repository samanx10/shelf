import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowRight, BookOpen } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { HeroActions } from "@/components/continue-card";
import { BookProgressPanel, ChapterStatus, UpNext } from "@/components/book-progress";
import { getBook } from "@/lib/content";
import { BOILERPLATE_SECTIONS, SHELF, chapterChip, countable, groupOf, shelfEntry } from "@/lib/books";
import { aboutHours } from "@/lib/text";
import type { ChapterMeta } from "@/lib/types";

export function generateStaticParams() {
  return SHELF.map((b) => ({ book: b.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[book]">): Promise<Metadata> {
  const { book } = await params;
  const b = await getBook(book);
  return b ? { title: b.title, description: b.subtitle } : {};
}

export default async function BookPage({ params }: PageProps<"/[book]">) {
  const { book: slug } = await params;
  const book = await getBook(slug);
  const entry = shelfEntry(slug);
  if (!book || !entry) notFound();

  const chapters = countable(book.chapters);
  const groups: { name: string; blurb?: string; chapters: ChapterMeta[] }[] = [];
  for (const c of book.chapters) {
    const name = groupOf(c);
    const last = groups.at(-1);
    if (last && last.name === name) last.chapters.push(c);
    else groups.push({ name, blurb: book.parts.find((p) => p.full === c.part)?.blurb, chapters: [c] });
  }

  return (
    <div data-hue={entry.hue}>
      <SiteHeader>
        <span className="hidden truncate text-sk-muted sm:inline">/ {entry.short}</span>
      </SiteHeader>

      <main id="content">
        <section className="on-dark relative isolate overflow-hidden bg-linear-to-b from-sk-hue-800 to-sk-hue-deep text-white">
          <div className="pointer-events-none absolute inset-0 -z-10 bg-radial-[ellipse_70%_80%_at_85%_0%] from-sk-hue-500/40 to-transparent" />
          <div className="mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 md:grid-cols-[minmax(0,1fr)_18rem] md:items-end md:py-24">
            <div>
              <p className="eyebrow">
                {chapters.length} {entry.unit}s, {aboutHours(book.words)}, {book.parts.length} parts
              </p>
              <h1 className="mt-4 text-[40px] leading-[1.1] font-semibold tracking-[-0.02em] text-balance">{book.title}</h1>
              <p className="mt-4 max-w-2xl text-base text-pretty text-white/75 sm:text-xl sm:leading-relaxed">{book.subtitle}</p>
              <div className="mt-8">
                <HeroActions book={slug} first={book.chapters[0].slug} />
              </div>
            </div>
            <div className="rounded-[16px] bg-white/8 p-6 ring-1 ring-white/12 backdrop-blur">
              <BookProgressPanel book={slug} chapters={chapters} unit={entry.unit} />
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-6xl space-y-12 px-4 py-16 sm:px-6">
          <UpNext
            book={slug}
            chapters={book.chapters
              .filter((c) => c.kind !== "appendix")
              .map((c) => ({
                slug: c.slug,
                label: c.label,
                title: c.title,
                minutes: c.minutes,
                preview: c.outline
                  .filter((o) => o.level === 2 && !BOILERPLATE_SECTIONS.has(o.text))
                  .slice(0, 3)
                  .map((o) => o.text)
                  .join(" · "),
              }))}
          />
          {groups.map((g) => (
            <section key={g.name} aria-labelledby={`g-${g.name}`}>
              <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
                <h2 id={`g-${g.name}`} className="shrink-0 text-base font-semibold tracking-tight text-sk-ink">
                  {g.name}
                </h2>
                {g.blurb && <p className="text-sm text-sk-muted">{g.blurb}</p>}
              </div>
              <ol className="divide-y divide-sk-hairline overflow-hidden rounded-[16px] border border-sk-border bg-sk-surface shadow-sk-card">
                {g.chapters.map((c) => {
                  const chip = chapterChip(c);
                  const preview = c.outline
                    .map((o) => o.text)
                    .filter((t) => !BOILERPLATE_SECTIONS.has(t))
                    .slice(0, 3)
                    .join(" · ");
                  return (
                    <li key={c.slug}>
                      <Link
                        href={`/${slug}/${c.slug}/`}
                        className={`group flex items-center gap-4 py-4 pr-4 transition-colors hover:bg-sk-hover sm:pr-6 ${
                          c.kind === "lab" ? "pl-8 sm:pl-14" : "pl-4 sm:pl-6"
                        }`}
                      >
                        <span
                          className={`grid size-10 shrink-0 place-items-center rounded-[10px] font-semibold tabular-nums ${
                            c.kind === "lab"
                              ? "border border-sk-accent-border text-xs text-sk-accent-text"
                              : "bg-sk-accent-subtle text-sm text-sk-accent-subtle-fg"
                          }`}
                        >
                          {chip ?? <BookOpen className="size-4" aria-hidden />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-base font-medium">{c.title}</span>
                          <span className="mt-1 line-clamp-2 text-sm text-sk-muted sm:line-clamp-1">{preview}</span>
                          <span className="mt-1 block text-sm text-sk-muted sm:hidden">{c.minutes} min</span>
                        </span>
                        <span className="hidden shrink-0 text-sm text-sk-muted tabular-nums sm:inline">{c.minutes} min</span>
                        <ChapterStatus book={slug} chapter={c.slug} />
                        <ArrowRight className="hidden size-4 shrink-0 text-sk-muted transition-transform group-hover:translate-x-0.5 sm:block" aria-hidden />
                      </Link>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
