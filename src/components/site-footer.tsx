import Link from "next/link";
import { Library } from "lucide-react";
import { SHELF } from "@/lib/books";

export function SiteFooter({ wide = false }: { wide?: boolean }) {
  return (
    <footer className="border-t border-sk-hairline">
      <div className={`mx-auto grid gap-8 px-4 py-12 text-sm sm:grid-cols-3 sm:px-6 ${wide ? "max-w-[90rem]" : "max-w-6xl"}`}>
        <div>
          <Link href="/" className="inline-flex items-center gap-2 font-semibold">
            <Library className="size-5" aria-hidden /> Shelf
          </Link>
          <p className="mt-2 max-w-xs text-sk-muted">Free, visual books. No account; your progress stays in this browser.</p>
        </div>
        <nav aria-label="Books">
          <p className="eyebrow">Books</p>
          <ul className="mt-3 space-y-2">
            {SHELF.map((b) => (
              <li key={b.slug}>
                <Link href={`/${b.slug}/`} className="text-sk-muted hover:text-sk-ink">
                  {b.title}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <p className="eyebrow">Reading here</p>
          <ul className="mt-3 space-y-2 text-sk-muted">
            <li>Your place is saved to the paragraph.</li>
            <li>Search any sentence you remember.</li>
            <li>Works in light and dark.</li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
