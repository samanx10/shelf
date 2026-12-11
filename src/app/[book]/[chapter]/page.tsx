import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowLeft, ArrowRight, Clock, PartyPopper } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Blocks, Quote } from "@/components/reader/blocks";
import { BookProvider } from "@/components/reader/book-context";
import { ReaderTracker } from "@/components/reader/reader-tracker";
import { ChapterNav } from "@/components/book-progress";
import { MobileChapters } from "@/components/reader/mobile-chapters";
import { ReaderSidebar, SidebarToggle } from "@/components/reader/reader-sidebar";
import { MarkDone } from "@/components/reader/mark-done";
import { FocusMode, ReaderSettings } from "@/components/reader/reader-settings";
import { getBook, getChapter } from "@/lib/content";
import { SHELF, chapterName, shelfEntry } from "@/lib/books";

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

const NAV_CARD =
  "group flex flex-col gap-1 rounded-[16px] border p-4 transition-[border-color,box-shadow] hover:shadow-sk-raised sm:p-6";

export default async function ChapterPage({ params }: PageProps<"/[book]/[chapter]">) {
  const { book: slug, chapter: chSlug } = await params;
  const [book, chapter] = await Promise.all([getBook(slug), getChapter(slug, chSlug)]);
  const entry = shelfEntry(slug);
  if (!book || !chapter || !entry) notFound();

  const idx = book.chapters.findIndex((c) => c.slug === chSlug);
  const prev = book.chapters[idx - 1];
  const next = book.chapters[idx + 1];
  const other = SHELF.find((b) => b.slug !== slug)!;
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
            <header className="mx-auto max-w-(--reader-measure)">
              {chapter.part && <p className="eyebrow">{chapter.part}</p>}
              {chapter.label && <p className="mt-4 text-sm font-semibold text-sk-accent-text">{chapter.label}</p>}
              <h1 className="mt-1 text-[40px] leading-[1.1] font-semibold tracking-[-0.02em] text-balance">{chapter.title}</h1>
              <p className="mt-4 flex items-center gap-2 text-sm text-sk-muted">
                <Clock className="size-4" aria-hidden /> {chapter.minutes} min read · {sections} sections
              </p>
              {chapter.epigraph && (
                <div className="book-prose mt-8">
                  <Quote block={chapter.epigraph} />
                </div>
              )}
            </header>

            <article id="chapter-body" className="book-prose mx-auto mt-12 max-w-(--reader-measure)">
              <Blocks blocks={chapter.blocks} />
            </article>

            <footer className="mx-auto mt-16 max-w-(--reader-measure) space-y-4">
              <MarkDone book={slug} chapter={chSlug} unit={chapter.kind === "chapter" ? entry.unit : "section"} />
              <nav className="grid gap-4 sm:grid-cols-2" aria-label="Previous and next">
                {prev ? (
                  <Link href={`/${slug}/${prev.slug}/`} className={`${NAV_CARD} border-sk-border bg-sk-surface hover:border-sk-border-strong`}>
                    <span className="flex items-center gap-1.5 text-sm text-sk-muted">
                      <ArrowLeft className="size-4" aria-hidden /> Previous
                    </span>
                    <span className="text-base font-medium">{prev.label ? `${prev.label} · ${prev.title}` : prev.title}</span>
                  </Link>
                ) : (
                  <span className="hidden sm:block" />
                )}
                {next ? (
                  <Link
                    href={`/${slug}/${next.slug}/`}
                    className={`${NAV_CARD} border-sk-accent-border bg-sk-accent-subtle text-sk-accent-subtle-fg hover:border-sk-accent`}
                  >
                    <span className="flex items-center gap-1.5 text-sm font-medium">
                      Next <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                    </span>
                    <span className="text-base font-semibold text-sk-ink">{next.label ? `${next.label} · ${next.title}` : next.title}</span>
                  </Link>
                ) : (
                  <Link
                    href={`/${other.slug}/`}
                    data-hue={other.hue}
                    className={`${NAV_CARD} border-sk-accent-border bg-sk-accent-subtle text-sk-accent-subtle-fg hover:border-sk-accent`}
                  >
                    <span className="flex items-center gap-1.5 text-sm font-medium">
                      <PartyPopper className="size-4" aria-hidden /> You reached the end of the book
                    </span>
                    <span className="text-base font-semibold text-sk-ink">Next up: {other.title}</span>
                  </Link>
                )}
              </nav>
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
