import { ArrowRight, Clock, Layers, Shapes } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { SilkHero } from "@/components/silk-hero";
import { ContinueCard } from "@/components/continue-card";
import { BookStatus } from "@/components/book-progress";
import { Card } from "@/components/skins/card-depth";
import { ButtonFace } from "@/components/skins/button-depth";
import { getBooks } from "@/lib/content";
import { SHELF, countable } from "@/lib/books";
import { aboutHours } from "@/lib/text";

export default async function Home() {
  const books = await getBooks();

  return (
    <>
      <SilkHero>
        <SiteHeader onDark />
        <div className="mx-auto max-w-6xl px-4 pt-16 pb-32 sm:px-6 sm:pt-24 sm:pb-40">
          <p className="eyebrow">Free books · read anywhere</p>
          <h1 className="mt-4 max-w-3xl text-[40px] leading-[1.05] font-semibold tracking-[-0.02em] text-balance sm:text-[56px]">
            Learn deeply, one visual chapter at a time.
          </h1>
          <p className="mt-6 max-w-xl text-base text-pretty text-white/75 sm:text-xl sm:leading-relaxed">
            Two hand-made books with diagrams on every page and recall cards at the end of every chapter. Your place is saved to the paragraph.
          </p>
        </div>
      </SilkHero>

      <main id="content" className="relative z-10 mx-auto -mt-16 max-w-6xl space-y-12 px-4 pb-24 sm:px-6">
        <ContinueCard />

        <section aria-labelledby="books-heading">
          <h2 id="books-heading" className="sr-only">
            The books
          </h2>
          <div className="grid gap-6 md:grid-cols-2">
            {books.map((b) => {
              const entry = SHELF.find((s) => s.slug === b.slug)!;
              const chapters = countable(b.chapters);
              return (
                <div key={b.slug} data-hue={entry.hue} className="flex">
                  <Card href={`/${b.slug}/`} size="lg" className="on-dark flex w-full flex-col !rounded-[24px] !p-8">
                    <p className="eyebrow">{entry.short}</p>
                    <h3 className="mt-8 text-[28px] leading-tight font-semibold tracking-[-0.02em] text-balance">{b.title}</h3>
                    <p className="mt-3 max-w-md text-base text-white/75">{entry.pitch}</p>
                    <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/75">
                      <li className="flex items-center gap-2">
                        <Layers className="size-4" aria-hidden />
                        {chapters.length} {entry.unit}s
                      </li>
                      <li className="flex items-center gap-2">
                        <Clock className="size-4" aria-hidden />
                        {aboutHours(b.words)}
                      </li>
                      <li className="flex items-center gap-2">
                        <Shapes className="size-4" aria-hidden />
                        {b.parts.length} parts
                      </li>
                    </ul>
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-4 pt-8">
                      <ButtonFace variant="inverse" iconRight={<ArrowRight />}>
                        Open the book
                      </ButtonFace>
                      <BookStatus book={b.slug} chapters={chapters} unit={entry.unit} />
                    </div>
                  </Card>
                </div>
              );
            })}
          </div>
        </section>

        <section aria-labelledby="how-heading" className="border-t border-sk-hairline pt-12">
          <h2 id="how-heading" className="eyebrow">
            How it works
          </h2>
          <div className="mt-6 grid gap-8 sm:grid-cols-3">
            {[
              ["Pick up anywhere", "Your place is saved to the paragraph as you read. Search any sentence you remember to jump straight to it."],
              ["Built to remember", "Every chapter opens with a map and ends with recall cards, because recalling beats rereading."],
              ["Free and private", "No account and no sign-in. Your progress stays in this browser."],
            ].map(([t, d]) => (
              <div key={t}>
                <p className="text-base font-semibold">{t}</p>
                <p className="mt-2 text-sm leading-relaxed text-sk-muted">{d}</p>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
