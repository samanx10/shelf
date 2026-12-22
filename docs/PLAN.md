# Shelf: the books as a website

Plan and build record for turning the bookforge books into a free reading site. Written 2026-12-09.
Status: **prototype ready for review** (Phase 0 below). Nothing is deployed yet.

- Books: *How to Think in the AI Era* (`~/inCoding/books/how-to-think-in-the-ai-era`) and
  *From Zero to Envoy Gateway Contributor* (`~/inCoding/books/envoy-gateway-book`).
- Added 2026-12-21: *Kubernetes from Zero* (rewritten 2026-12-22 as *Kubernetes from Zero to Hero*: 55 days
  following the CKA-2024 course roadmap, each day a chapter plus a step-by-step lab page, kind `lab` in
  bookforge, shown indented under its day on the site) (`~/inCoding/books/kubernetes-from-zero`, slug `kubernetes`, hue
  **ocean** 215, cover motif "wheel"). A 15-day beginner book that links into the Envoy book with
  site-relative links (`/envoy-gateway/day08-.../`); those open in the same tab on the site and print as plain
  text in the PDF. Its spec is `kubernetes-from-zero/SPEC.md`. `SHELF[].next` picks the book recommended at
  the end of each book (Kubernetes -> Envoy Gateway -> How to Think -> Kubernetes).
- Site: `~/inCoding/books/books-site` (this repo).
- Exporter: `~/inCoding/books/bookforge/export_web.py`.

---

## 1. Goals, in priority order

1. **Presentation and navigation first.** Anyone can open the site, see what each book is, start reading in
   one click, and always know where they are (book, part, chapter, section, % through).
2. **Pick up where you left off, without an account.** The site remembers your place to the paragraph.
   A returning reader gets one big **Continue** button.
3. **"Continue from…?"** If you read part of a book elsewhere (PDF, another device), type a sentence you
   remember and jump to that exact paragraph.
4. **Fast, indexable, cheap.** Every page is plain HTML on a CDN, ranks in search engines, costs about nothing.
5. **Reproducible.** One command rebuilds the site from the Markdown. The PDF and the site never disagree.

## 2. Architecture decision: static site, not runtime fetching from S3 or a database

The suggestion was Next.js with the book content in a database or S3, fetched at runtime. Recommendation:
**keep Next.js, but build every page at build time (static export) and serve it from a CDN.** The content
lives in git as Markdown, exactly as it does today.

| | Runtime fetch (S3 / DB) | Static export (chosen) |
|---|---|---|
| Speed | Each page waits for S3/DB, then renders | HTML already built, served from the nearest CDN edge |
| SEO / indexing | Fine only with SSR, and SSR needs a server | Full HTML for every chapter; ideal for crawlers |
| Cost | Server or functions + storage + egress | Free tier on Cloudflare (unlimited bandwidth) |
| Moving parts | App server, bucket, credentials, cache rules | A folder of files |
| Content updates | Upload to bucket | Edit Markdown, push, CI rebuilds (about 1 minute) |
| Offline / resilience | Breaks if the API is down | Works anywhere the CDN works; PWA-able later |

Why runtime fetching gives nothing here: the books change a few times a month and are the same for every
reader. Nothing is per-user on the server (progress lives in the browser). A database earns its place only
when there is user data to store; There will be no accounts (decided 2026-12-09), so there is no database.

What would change the decision: tens of books with frequent edits by non-developers (then a headless CMS
plus incremental rebuilds), or paywalled content (then SSR with auth).

### The pipeline

```text
content/*.md  ──bookforge/export_web.py──▶  books-site/content/<book>/        (JSON + SVG)
(one parser,                                  book.json       metadata, parts, outline
 same as PDF)                                 chapters/*.json block tree with stable ids (p1, p2, …)
                                              search.json     one record per paragraph
                                              diagrams/*.svg  drawn by the PDF's own renderer
                         │
                         ▼
        npm run build  (scripts/prepare-content.mjs copies diagrams + search to public/books/)
                         │
                         ▼
        out/  43 static HTML pages + assets  ──▶  Cloudflare (Workers static assets or Pages)
```

Key choices:

- **The exporter imports `bookforge.py` itself** (`load_book`, `load_chapters`, `render_diagram`). One parser
  means a callout, table or diagram that works in the PDF works on the web, and `bookforge --lint` guards both.
- **Diagrams are SVG**, rendered by the same matplotlib code as the PDF with text as outlines
  (`svg.fonttype = "path"`), so they are pixel-identical, sharp at any zoom, and need no fonts.
  321 diagrams, about 17 MB raw, gzip/brotli to roughly a quarter, lazy-loaded.
- **Stable anchors.** Every paragraph and callout gets an id (`p42`) and every heading a slug. Bookmarks,
  search results and shared links all point to these.
- **Search is client-side** with MiniSearch: each book's `search.json` (about 150 to 200 KB compressed) loads the
  first time the palette opens, then search is instant and works offline. Pagefind is the fallback if the
  library grows past roughly 10 books.

## 3. Tech stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js 16.5 (App Router), React 19.3, TypeScript | `output: "export"`; `cacheComponents` and `partialPrefetching` must stay off (not supported with export) |
| Styling | Tailwind CSS 4.3, shadcn (base-nova) | |
| Components | Skins UI: `background-silk`, `button-depth`, `card-depth`, `progress-depth` | Installed with `npx shadcn@latest add https://skinsui.dev/r/<name>.json` |
| Fonts | Geist (UI), Literata (reading), Geist Mono | `next/font`, self-hosted at build |
| Icons | lucide-react | |
| Search | minisearch | prefix + light fuzzy, AND across words |
| Progress | `localStorage` via `useSyncExternalStore` | key `shelf:v1` |
| Content | bookforge (Python 3.9, matplotlib) | `export_web.py` |
| Hosting | Cloudflare Workers static assets (or Pages) | free; custom domain; brotli; HTTP/3 |
| CI | GitHub Actions | Python + Node, export, build, deploy |

Local tweak to note: the Skins UI `button-depth.tsx` and `background-silk.tsx` came without a
`"use client"` directive, which fails when used from a Server Component (an `onClick` crosses the boundary).
The local copies have it added. This is worth fixing upstream in skins-ui.

## 4. Visual design

**Direction: "night library, paper pages."** The landing page is dark and atmospheric (Skins UI silk
background, a slow WebGL field that holds still under reduced motion). The reading pages are calm and light,
like paper, with a dark mode one click away. Inspiration taken from design.here: near-black grounds,
hairline borders, small mono uppercase eyebrow labels, large tight headings. Not taken: its acid-lime accent,
which suits a studio site better than a place to read for an hour.

- **One hue per book.** Every Skins UI token is derived from a single hue angle (`[data-hue]` in
  `globals.css`), so buttons, cards, progress bars and callouts all follow the book you are in:
  How to Think = **ember** (warm orange, hue 42), Envoy Gateway = **violet** (295), library = **midnight** (272).
- **Depth everywhere it matters**: primary actions are depth buttons (colour falling into a deep shade of
  itself), book covers are depth cards. Secondary actions use the depth `secondary` variant.
- **Typography**: Literata 18 px / 1.75 for reading (made for long screen reading), measure capped at
  42 rem (about 70 characters). Geist for headings and interface.
- **Callouts** keep the PDF's meanings with web colours: Big idea (book hue), Remember (sticky-note
  yellow), Analogy (teal), Pause and predict (dashed), Common mistake (red), Try it (green),
  AI prompt and In the code (dark terminal), Quote (pull quote).
- **Diagrams** sit on a white plate in both themes (they were drawn for paper); click to enlarge.
- **Accessibility**: focus rings on everything, `aria-current` in navigation, reduced motion respected,
  colour contrast checked against the book hue, skip-to-content (Phase 1).

## 5. Information architecture and navigation

```text
/                         Library: silk hero, Continue card, the two books, what makes them different
/<book>/                  Book home: title, your progress, Continue / "Type a sentence you remember",
                          parts with every chapter (status ring, minutes, first sections)
/<book>/<chapter>/        Reader: chapter list (left), the text (centre), On this page (right)
/<book>/<chapter>/#p42    Any paragraph, linkable
```

Reader layout: three columns on wide screens; the left list becomes a **Chapters** drawer below 1024 px; the
right outline shows from 1280 px. A 3 px progress bar runs along the top. Previous and next chapter cards
and **Mark as finished** close every chapter.

Always-available: **Continue from… (⌘K, Ctrl+K or /)** in the header.

## 6. "Pick up where you left off": how it works

- While you read, the reader finds the paragraph at the top of the screen and saves
  `{book, chapter, anchor, section, snippet, pct, time}` (debounced, about 400 ms after scrolling stops).
- Library and book pages show a **Continue** card: chapter, section, % through, the first words of the
  paragraph (so you recognise the spot), and a depth **Continue** button that opens that paragraph and
  makes it glow for a moment.
- Opening a chapter you were part-way through, from anywhere, shows a small **"You were 38% through:
  Jump back"** bar at the bottom.
- **Continue from…?** palette: empty, it lists your recent places across both books. Type a phrase you
  remember ("reconcile loop", "slow elevator") and it lists chapters and exact passages, with the words
  highlighted. Enter opens the passage and highlights it. Scope chips: All books / one book.
- Chapter status everywhere: empty ring (not started), filling ring (in progress), check (finished; auto
  at 92% or by the button). Book cards show % read.
- Privacy: nothing leaves the browser. Clearing site data resets progress (export/import of progress is planned).

## 7. Phases

Each phase ends with a review by you before the next starts.

**Phase 0: prototype (done, awaiting your feedback)**
Exporter; static Next.js site with library, book and reader pages for both books; silk hero; depth
buttons and cards; per-book hues; dark mode; saved position, Continue card, Jump back; ⌘K palette with
full-text passage search; recall cards you tap to reveal; diagram lightbox; mobile drawer.

**Phase 1: polish the reading experience**
- Syntax highlighting for code blocks (Shiki at build time, zero client JS), copy button.
- Reader settings: text size, serif or sans, light / sepia / dark, width.
- *Pause and predict* as an interaction: the next paragraph stays blurred until "I've guessed".
- Keyboard: `[` `]` previous/next chapter, `j` `k` next/previous section.
- Skip link, focus management in dialogs, full keyboard pass, Lighthouse 100/100/100/100 target.
- Dark versions of the diagrams (render a second SVG set with a dark bookforge theme).

**Phase 2: SEO and sharing**
- `sitemap.xml`, `robots.txt`, canonical URLs, JSON-LD (`Book`, `Chapter`, `BreadcrumbList`).
- Open Graph images per chapter generated at build (title, book hue).
- "Copy link to this paragraph" on hover; "Download the PDF" on each book page (the bookforge PDF).

**Phase 3: learning features**
- Recall cards with spaced repetition (Again / Good / Easy, stored locally), a "Review today" page.
- Highlights and notes on any paragraph (local), an export of your notes as Markdown.
- Offline reading: PWA with a service worker that caches a whole book on request.

**Phase 4: (dropped) accounts and sync**
Decided 2026-12-09: no sign-in, ever. Progress, highlights and cards stay in the browser. Moving to a new device
will be handled by an export/import of progress as a file or a share link, not by accounts.

**Phase 5: launch**
Domain, Cloudflare deploy, Web Analytics (cookie-free), CI on every push.

## 8. Reproducible build

Prerequisites: Python 3.9 with `bookforge/.venv` (see `bookforge/README.md`), Node 24+, npm 11.

```bash
# 1. Export the books (re-run after any edit to content/*.md)
cd ~/inCoding/books/bookforge
.venv/bin/python bookforge.py ../how-to-think-in-the-ai-era --lint
.venv/bin/python export_web.py ../how-to-think-in-the-ai-era ../books-site/content/how-to-think --slug how-to-think
.venv/bin/python export_web.py ../envoy-gateway-book ../books-site/content/envoy-gateway --slug envoy-gateway
.venv/bin/python bookforge.py ../kubernetes-from-zero --lint
.venv/bin/python export_web.py ../kubernetes-from-zero ../books-site/content/kubernetes --slug kubernetes

# 2. Build the site (prebuild copies diagrams and search indexes into public/books/)
cd ../books-site
npm ci
npm run build          # -> out/ : static HTML for every page

# 3. Preview
npx serve out -l 4321  # http://localhost:4321

# Development with hot reload
npm run dev
```

Diagram SVGs are cached by a hash of the diagram JSON, theme and engine version, so re-exports only draw
what changed. Stale SVGs are deleted.

Deployment (Phase 5), once a Cloudflare account is connected:

```bash
npx wrangler deploy    # wrangler.jsonc: { "assets": { "directory": "./out" } }
```

CI (Phase 5): one GitHub Actions job: set up Python, install `bookforge/requirements.txt`, run both
exports with `--lint` first, `npm ci && npm run build`, deploy `out/`. This needs bookforge, both books
and the site in one repository. **Recommended: make `~/inCoding/books` a single git monorepo.**
Today none of those folders are under git except `books-site`.

### Repository layout

```text
books-site/
  content/<book>/            exporter output (committed, so the site builds without Python)
  docs/PLAN.md               this file
  scripts/prepare-content.mjs
  src/app/                   page.tsx (library), [book]/page.tsx, [book]/[chapter]/page.tsx
  src/components/reader/     blocks (Markdown blocks to HTML), diagram, recall-cards, reader-tracker, …
  src/components/search/     command-palette (Continue from…)
  src/components/skins/      Skins UI components (installed by shadcn)
  src/lib/                   content.ts (build-time loaders), progress.ts (localStorage), books.ts, types.ts
```

## 9. Costs

| Item | Cost |
|---|---|
| Cloudflare static hosting, bandwidth, TLS, CDN | $0 |
| Domain | about $10 a year |

## 10. Open questions for you

1. Site name and domain. "Shelf" is a placeholder.
2. Should the library page stay dark (silk) and the reader light, or should both follow the system theme?
3. Book hues: ember for *How to Think*, violet for *Envoy Gateway*. Keep, or other colours?
4. Offer the PDF downloads on the site?
