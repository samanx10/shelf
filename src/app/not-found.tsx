import { ArrowRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/skins/button-depth";
import { SHELF } from "@/lib/books";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="content" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <p className="eyebrow">Page not found</p>
        <h1 className="mt-4 text-[40px] leading-[1.1] font-semibold tracking-[-0.02em]">That page is not on the shelf.</h1>
        <p className="mt-4 max-w-xl text-base text-sk-muted">
          The link may be old. Open one of the books, or search for the passage you were looking for.
        </p>
        <div className="mt-8 flex flex-col gap-2 sm:flex-row">
          {SHELF.map((b) => (
            <Button key={b.slug} href={`/${b.slug}/`} variant="secondary" size="lg" iconRight={<ArrowRight />}>
              {b.title}
            </Button>
          ))}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
