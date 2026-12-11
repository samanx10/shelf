import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Clock } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Blocks, Quote } from "@/components/reader/blocks";
import { BookProvider } from "@/components/reader/book-context";
import { ReaderTracker } from "@/components/reader/reader-tracker";
import { ChapterNav } from "@/components/book-progress";
import { MobileChapters } from "@/components/reader/mobile-chapters";
import { ReaderSidebar, SidebarToggle } from "@/components/reader/reader-sidebar";
import { ChapterEnd } from "@/components/reader/chapter-end";
import { FocusMode, ReaderSettings } from "@/components/reader/reader-settings";
import { getBook, getChapter } from "@/lib/content";
import { SHELF, chapterName, countable, shelfEntry } from "@/lib/books";

export async function generateStaticParams() {
  const out: { book: string; chapter: string }[] = [];
  for (const b of SHELF) {
    const book = await getBook(b.slug);
    for (const c of book?.chapters ?? []) out.push({ book: b.slug, chapter: c.slug });
  }
  return out;
}

export async function generateMetadata({ params }: PageProps<"/[book]/[chapter]">): Promise<Metadata> {
  const { book, chapter } = await params;
  const [b, c] = await Promise.all([getBook(book), getChapter(book, chapter)]);
  if (!b || !c) return {};
  const intro = c.blocks.find((x) => x.k === "p");
  return {
    title: `${c.label ? c.label + " · " : ""}${c.title}`,
    description: intro && intro.k === "p" ? intro.s.map((s) => s.t).join("").slice(0, 160) : b.subtitle,
  };
}

export default async function ChapterPage({ params }: PageProps<"/[book]/[chapter]">) {
  const { book: slug, chapter: chSlug } = await params;
  const [book, chapter] = await Promise.all([getBook(slug), getChapter(slug, chSlug)]);
  const entry = shelfEntry(slug);
  if (!book || !chapter || !entry) notFound();

  const idx = book.chapters.findIndex((c) => c.slug === chSlug);
  const prev = book.chapters[idx - 1];
  const next = book.chapters[idx + 1];
  const other = SHELF.find((b) => b.slug !== slug)!;
  const otherBook = next ? null : await getBook(other.slug);
  const sections = chapter.outline.filter((o) => o.level === 2).length;

  return (
    <BookProvider slug={slug}>
      <div data-hue={entry.hue}>
        <SiteHeader wide actions={<ReaderSettings />}>
          <SidebarToggle />
          <Link href={`/${slug}/`} className="hidden shrink-0 text-sk-muted hover:text-sk-ink md:inline">
            / {entry.short}
          </Link>
          <span className="hidden truncate text-sk-muted lg:inline">/ {chapterName(chapter)}</span>
          <MobileChapters book={slug} bookTitle={book.title} chapters={book.chapters} current={chSlug} hue={entry.hue} />
        </SiteHeader>

        <div className="reader-grid mx-auto max-w-[90rem] px-4 sm:px-6">
          <ReaderSidebar bookHref={`/${slug}/`} bookTitle={book.title}>
            <ChapterNav book={slug} chapters={book.chapters} current={chSlug} />
          </ReaderSidebar>

          <main id="content" className="min-w-0 py-12 sm:py-16 lg:px-12">
            {/* The chapter spread: the one place the book's colour and type take the stage. */}
            <header className="chapter-opener mx-auto max-w-(--reader-measure)">
              {chapter.num !== null && (
                <span className="opener-num" aria-hidden>
                  {chapter.num}
                </span>
              )}
              {(chapter.label || chapter.part) && (
                <p className="opener-kicker">
                  {chapter.label && <span className="text-sk-accent-text">{chapter.label}</span>}
                  {chapter.label && chapter.part && <span className="opener-rule" aria-hidden />}
                  {chapter.part && <span>{chapter.part}</span>}
                </p>
              )}
              <h1 className="opener-title">{chapter.title}</h1>
              <p className="opener-meta">
                <Clock className="size-4" aria-hidden /> {chapter.minutes} min read
                <span aria-hidden>·</span> {sections} sections
              </p>
              {chapter.epigraph && (
                <div className="book-prose opener-epigraph">
                  <Quote block={chapter.epigraph} />
                </div>
              )}
            </header>

            <article id="chapter-body" className="book-prose mx-auto mt-12 max-w-(--reader-measure)">
              <Blocks blocks={chapter.blocks} />
            </article>

            <footer className="mx-auto mt-16 max-w-(--reader-measure)">
              <ChapterEnd
                book={slug}
                chapter={chSlug}
                unit={chapter.kind === "chapter" ? entry.unit : "section"}
                countable={countable(book.chapters)}
                prev={prev ? { href: `/${slug}/${prev.slug}/`, title: prev.label ? `${prev.label}: ${prev.title}` : prev.title } : null}
                next={
                  next
                    ? {
                        href: `/${slug}/${next.slug}/`,
                        kicker: "Up next",
                        label: next.label,
                        title: next.title,
                        minutes: next.minutes,
                        preview: next.outline.filter((o) => o.level === 2).slice(0, 3).map((o) => o.text),
                      }
                    : {
                        href: `/${other.slug}/`,
                        hue: other.hue,
                        kicker: "You reached the end of the book. Next on the shelf",
                        label: "",
                        title: other.title,
                        minutes: Math.round(otherBook?.chapters.reduce((m, c) => m + c.minutes, 0) ?? 0),
                        preview: [other.pitch],
                      }
                }
              />
            </footer>
          </main>

          <aside id="outline-slot" data-scroll className="rail sticky top-14 hidden h-[calc(100dvh-3.5rem)] overflow-y-auto py-12 xl:block" />
        </div>
        <ReaderTracker
          book={slug}
          chapter={chSlug}
          chapterTitle={chapter.title}
          chapterLabel={chapter.label}
          minutes={chapter.minutes}
          outline={chapter.outline}
        />
        <FocusMode />
        <SiteFooter wide />
      </div>
    </BookProvider>
  );
}
