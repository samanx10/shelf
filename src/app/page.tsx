import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MorphHeader } from "@/components/site-header";
import { BookCover } from "@/components/book-cover";
import { SiteFooter } from "@/components/site-footer";
import { SilkHero } from "@/components/silk-hero";
import { ContinueCard, DueReviews } from "@/components/continue-card";
import { BookStatus } from "@/components/book-progress";
import { getBooks } from "@/lib/content";
import { SHELF, countable } from "@/lib/books";
import { aboutHours } from "@/lib/text";

/*
 * Reading order of the page, by weight:
 *   1. the headline on the silk
 *   2. Continue (returning readers only), the one filled button on the page
 *   3. the two books, quiet rows where the title leads and colour lives only on the small cover
 *   4. how it works, plain text
 */
export default async function Home() {
  const books = await getBooks();
  // Names for "recall cards due", keyed "book/chapter".
  const titles: Record<string, { name: string; hue: string }> = {};
  for (const b of books) {
    const hue = SHELF.find((s) => s.slug === b.slug)!.hue;
    for (const c of b.chapters)
      titles[`${b.slug}/${c.slug}`] = {
        name: c.label ? `${c.label}: ${c.title}` : c.title,
        hue,
      };
  }

  return (
    <>
      <MorphHeader />
      <SilkHero>
        <div className="mx-auto grid max-w-6xl items-end gap-12 px-4 pt-36 pb-28 sm:px-6 sm:pt-44 sm:pb-36 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <h1 className="max-w-3xl text-[44px] leading-[1.02] font-semibold tracking-[-0.03em] text-balance sm:text-[64px]">
              Learn deeply, one visual chapter at a time.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-pretty text-white/70">
              Two free books, a diagram on every page, and your place saved as
              you read.
            </p>
          </div>
          {/* The product itself: both books, standing on the silk. */}
          <div className="hero-shelf hidden lg:flex">
            {books.map((b) => {
              const entry = SHELF.find((s) => s.slug === b.slug)!;
              return (
                <Link
                  key={b.slug}
                  href={`/${b.slug}/`}
                  data-hue={entry.hue}
                  aria-label={`Open ${b.title}`}
                >
                  <BookCover
                    title={b.title}
                    short={entry.short}
                    motif={b.slug === "envoy-gateway" ? "lanes" : "rings"}
                    size="lg"
                  />
                </Link>
              );
            })}
          </div>
        </div>
        <div className="silk-fade" aria-hidden />
      </SilkHero>

      <main
        id="content"
        className="relative z-10 mx-auto -mt-14 max-w-6xl px-4 pb-24 sm:px-6"
      >
        <ContinueCard />
        <DueReviews titles={titles} />

        <section aria-labelledby="books-heading" className="mt-10 first:mt-0">
          <h2 id="books-heading" className="sr-only">
            The books
          </h2>
          <ul className="grid gap-4 md:grid-cols-2">
            {books.map((b) => {
              const entry = SHELF.find((s) => s.slug === b.slug)!;
              const chapters = countable(b.chapters);
              return (
                <li key={b.slug} data-hue={entry.hue} className="flex min-w-0">
                  <Link
                    href={`/${b.slug}/`}
                    className="group flex w-full min-w-0 gap-4 sm:gap-5 rounded-[20px] border border-sk-border bg-sk-raised p-4 shadow-sk-card transition-[translate,box-shadow] duration-(--sk-motion-base) ease-sk-out hover:-translate-y-0.5 hover:shadow-sk-raised motion-reduce:transition-none sm:p-5"
                  >
                    {/* The cover: the only colour on the row. */}
                    <BookCover
                      title={b.title}
                      short={entry.short}
                      motif={b.slug === "envoy-gateway" ? "lanes" : "rings"}
                      size="sm"
                    />

                    <div className="flex min-w-0 flex-1 flex-col">
                      <h3 className="text-lg leading-snug font-semibold tracking-tight text-balance text-sk-ink sm:text-xl">
                        {b.title}
                      </h3>
                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-sk-muted">
                        {entry.pitch}
                      </p>
                      <div className="mt-auto flex items-end justify-between gap-3 pt-4">
                        <div className="min-w-0 text-sm">
                          <BookStatus
                            book={b.slug}
                            chapters={chapters}
                            unit={entry.unit}
                          />
                          <p className="text-sk-faint">
                            {chapters.length} {entry.unit}s,{" "}
                            {aboutHours(b.words)}
                          </p>
                        </div>
                        <ArrowRight
                          aria-hidden
                          className="size-5 shrink-0 text-sk-faint transition-[translate,color] duration-(--sk-motion-base) ease-sk-out group-hover:translate-x-0.5 group-hover:text-sk-accent-text motion-reduce:transition-none"
                        />
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <section aria-labelledby="how-heading" className="mt-24">
          <h2 id="how-heading" className="text-lg font-semibold tracking-tight">
            How reading here works
          </h2>
          <dl className="mt-6 grid gap-x-10 gap-y-6 sm:grid-cols-3">
            {[
              [
                "Pick up anywhere",
                "Your place is saved to the paragraph. Search any sentence you remember to jump back to it.",
              ],
              [
                "Built to remember",
                "Every chapter opens with a map and ends with recall cards, because recalling beats rereading.",
              ],
              [
                "Free and private",
                "No account and no sign-in. Your progress stays in this browser.",
              ],
            ].map(([t, d]) => (
              <div key={t}>
                <dt className="text-sm font-medium text-sk-ink">{t}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-sk-muted">
                  {d}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
