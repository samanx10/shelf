# Shelf design audit (December 2026)

Goal: readers who stay, come back, and enjoy the reading itself. The bar is a site that could win an Awwwards honour.

Method: the production build ran locally at commit 733b273. I captured 17 screens at 1440 and 390 widths, in light and dark, in empty and returning states: home, book page, chapter top, middle and end, diagrams, code, the ⌘K palette and the 404. I also took a few measurements in the browser. Each finding below names the screenshot it comes from. The screenshots are in `scratchpad/audit/` on the Windows machine; they are not in the repo.

## What this was judged against

| Source | What it contributed |
|---|---|
| **impeccable** (pbakaus/impeccable), "Read" mode and critique rubric | On a reading surface the world owns the *frame* (masthead, rail, chapter openers) and the reading column stays calm. Cognitive-load checklist, Nielsen scoring. |
| **Emil Kowalski**, emil-design-eng skill, "Great animations" | Animation frequency rule, easing, durations under 300ms, keep delight for rare moments |
| **Rauno Freiberg**, "Invisible details of interaction design", interfaces.rauno.me | Keystroke handling, focus, interruptibility, hover gating |
| **Vercel Web Interface Guidelines** | Typographic correctness, `::selection`, tabular numbers, no layout shift, deep links |
| **Butterick, Practical Typography**; **iA**, "The web is all typography" | Measure 45–90 characters, 120–145% line height, curly quotes, no glare |
| **Refactoring UI**, **Linear**'s redesign write-up | Hierarchy through weight and grey before size, fewer borders, restrained accent |
| **Craig Mod**, "A simpler page", ebooks essays; **Readwise Reader** | Reader settings, resume, time left, highlights, quiet chrome |
| **taste-skill**, **ui-ux-pro-max** | Breakpoint checks, one-system rule, AI-slop tells |
| **Awwwards jury weights** | Design 40%, Usability 30%, Creativity 20%, Content 10% |

## Verdict

Shelf is clean, consistent and usable. Its *reading column* is already good: Literata at 19px, a 640px measure, 1.7 line height and a calm ground. What it lacks is **feeling**. Nothing on the site is memorable, the reading never rewards the reader, and the books have no visual identity. It reads as a well-built docs site, not as a place people love being. My estimate on the Awwwards weights:

| Criterion (weight) | Now | Why |
|---|---|---|
| Design (40%) | 6/10 | Tidy, but generic. The covers are plain gradient rectangles, the diagrams ignore the book palette, and chapter openers have no ceremony. |
| Usability (30%) | 7/10 | Strong resume and search, but there are real bugs (below) and progress is described in confusing language. |
| Creativity (20%) | 4/10 | No signature move anywhere |
| Content (10%) | 8/10 | Real books with real diagrams, which is the site's biggest asset |

The gap to close: **one signature move, a reading experience that rewards finishing, and a fix for the bugs that break trust.**

---

## P0: broken or trust-breaking (fix first)

1. **"Jump back" and "Bookmark at this line" overlap on phones.** The toast covers the bookmark button and the two labels collide (screens 12, 13). On a phone, only one floating control should be visible at a time. Fold Bookmark into the toast, or stack them.
2. **⌘K swallows the first keystrokes.** I typed "thinking" straight after ⌘K and the box received "ing" (screen 16). Focus the input synchronously when the palette opens, or buffer keys typed before it mounts (Rauno: never lose input).
3. **Diagrams are light-grey slabs in dark mode** (screen 08). Every diagram glares in the middle of a dark page. Export each SVG with `currentColor` and CSS-variable fills, or ship a dark variant.
4. ~~**Every client-side navigation fetches a 404.**~~ *Corrected after checking:* the 404s only happen in builds made on Windows. There, Next 16 writes prefetch payloads as nested folders (`__next.$d$book/__PAGE__.txt`) instead of dotted files. Mac and Cloudflare builds are correct. On the live site each prefetch costs one 307 redirect, because `$` is re-encoded as `%24`, and then the file is served. `scripts/flatten-segments.mjs` fixes Windows builds and does nothing anywhere else.
5. **Straight quotes throughout.** One chapter has 100 straight `"`, 37 straight `'` and zero curly quotes. This is the most visible typographic tell on a reading site (Butterick, Vercel). Run SmartyPants-style conversion in `export_web.py`. Leave code untouched.

## P1: the reading experience (the main lever for time on site)

6. **No reader settings.** Kindle, Apple Books and Readwise all let readers set text size, line width, line spacing, a paper/sepia theme and serif or sans. Add one small "Aa" popover in the reader header, saved locally. Of everything here, this does the most for long sessions.
7. **Chapter openers have no ceremony** (screen 03). The opener is a 40px sans title and "19 min read · 12 sections", then straight into body text. The part name and chapter number are nearly invisible. impeccable's Read mode says this is exactly where the book's world should commit: a large chapter numeral, the part in the book's colour, the epigraph and the opening map set as a designed spread. Do it once per chapter and keep it calm.
8. **Progress language is confusing.**
   - The right rail says "0% through this section" (screen 03).
   - The home card says "100% through this chapter" while the book page says "0 of 15 chapters finished" (screens 09, 10).
   - The toast says "You were 100% through" while the reader is at the top (screen 08).
   - "Section", "chapter" and "day" are used interchangeably.

   Use one word per unit, and express progress as **time left**: "12 min left in this chapter", "4 h 10 min left in the book". Readwise found that readers act on time left, not percent.
9. **Too much chrome around the text on desktop** (screens 03, 04).
   - Competing for attention: the left chapter list (dense, wrapping titles, mono numbers), a 12-item right outline, a floating bookmark, a top progress bar and the header.
   - Fix: add a **focus mode**. Chrome fades after a few seconds of reading downward and returns on scroll-up, pointer movement or key press.
   - Craig Mod: chrome should step back while reading.
10. **Recall cards feel like a form** (screen 07). "Tap to reveal the answer" appears six times and "Card 5" labels every card. Make them a deck: one card at a time, flip, then "Knew it / Not yet", with answers feeding a spaced-review queue (see 22). This turns the book's best idea into the site's best interaction.
11. **Finishing a chapter is an anticlimax** (screen 07). A grey "Section finished" box and two prev/next boxes. This is the rare moment Emil says to spend delight on:
   - a short, earned completion state: a checkmark draw and the part progress filling;
   - "You've now finished 5 of 15";
   - the next chapter's opening line and its time, as one primary button.
12. **Diagrams don't belong to the book** (screens 03, 05, 15). Rainbow nodes (pink, teal, amber, blue, purple) look like default Mermaid output and clash with the ember and violet book hues. Restyle the diagram renderer with each book's hue ramp plus one neutral, a single stroke weight, and the site's fonts. Diagrams appear on every page, so this is the biggest single visual upgrade.
13. **Dark mode reading is harsh** (screen 08). The text is pure white on near-black. Use about #E6E4DF and add a touch of line height and tracking in dark mode (impeccable, iA).

## P2: home and book pages (first impression and wayfinding)

14. **The home hero says and shows nothing specific** (screen 01). A big generic headline sits on an empty half-screen of silk. There is no action and no glimpse of the product, while the books, which *are* the product, sit below it as small rows.
   - Show the product instead: two real typographic covers at size, or a real page with a diagram, angled on the silk.
   - Write a headline that only Shelf could use.
15. **The covers are placeholders.** Each is a plain gradient with 11px text. The covers carry each book's identity everywhere (home, book page, share images, search). Design one typographic cover per book: title set large, the book's mark or a diagram motif, a spine and paper texture.
16. **"How reading here works" is template filler** (screens 01, 11). Three equal columns of features. Replace it with one live demo, such as typing a remembered sentence and jumping to it, or cut it.
17. **Destructive actions sit too close to primary ones** (screens 09, 11).
   - "Reset" sits inside the Continue card, beside the main button.
   - "Reset all data" sits in the footer, misaligned with the rest of the footer.
   - Both should move into a small settings menu, with confirmation or undo (Nielsen: error prevention).
18. **The book page is a wall of 19 identical rows** (screen 02). Every row has the same weight, mono numbers in tinted squares, and previews joined with "·".
   - Make "Next up" the one highlighted row.
   - Show progress per part and fold finished parts.
   - Give each part opener a little identity.
   - Cut the previews to one line.
19. **The silk hero ends in a hard horizontal cut** (screens 01, 09), and the bright fold at top right washes out the header controls. Fade the bottom of the hero into the page ground.
20. **Awkward button copy.** "Continue How to finish this book" (screen 10) should be "Continue: How to finish this book" or "Resume reading".

## P3: polish signals reviewers notice

21. Style `::selection`, scrollbars and the text caret in the book's hue. Use tabular numbers for minutes and percentages. Add `text-wrap: pretty` to body paragraphs and `hanging-punctuation` for quotes.
22. Palette: the search input draws a hard rectangular focus box inside the rounded dialog (screen 16). Matches are highlighted mid-word ("noth**ing**"); highlight whole words or word starts instead.
23. Sidebar: the Envoy book title truncates to "From Zero to Envoy Gateway ...". Part names wrap to two lines, and mono chapter numbers add noise. Shorten the titles, or let the list breathe at a wider default width.
24. Motion audit (Emil's frequency rule): the palette, theme switch and sidebar toggle are used many times a day, so they should open instantly. Keep animation for the drawer, the lightbox and completion.

---

## The signature move (pick one; this is what Creativity is scored on)

- **A. Chapter spreads.** Each chapter opens on a full-width spread in its book's colour: a huge numeral, the part name, the epigraph, and the chapter map diagram redrawn in the book palette. It is designed like a print chapter opener and calm below the fold. It reuses what the books already have (maps, epigraphs) and gives every chapter a "moment".
- **B. The living margin.** The right rail turns into a real book margin. It shows the current section, a small map of the chapter's diagram with "you are here", and your bookmarks and notes alongside the paragraph they belong to. Craig Mod and Edward Tufte territory, and rarely seen on the web.
- **C. Covers as objects.** Typographic covers with a spine and paper grain that tilt slightly under the pointer on the home page. Opening a book animates the cover into the book page's header (view transition).

My recommendation is **A, with C's covers**. Both come from the content the books already have, and together they give Shelf an identity in every screenshot.

## Retention features (what brings people back)

| Feature | Why it works | Effort |
|---|---|---|
| **"Cards due today" on home** (spaced review from recall-card answers) | Gives the reader a reason to return tomorrow, and it is the books' own method | Medium |
| **Time left** everywhere instead of percent | Readers commit to "12 min" more readily than to "38%" | Small |
| **Highlights and notes**, exportable | Readers who have invested something come back to it (Readwise, Kindle) | Medium |
| **Share a passage** as a link that opens at the exact paragraph, with a generated quote image | Growth loop; "Continue from…" anchors already exist | Small–medium |
| **Gentle reading streak** ("3 days this week"), never guilt | Light habit cue. No source I read backs it, so it is optional. | Small |
| **Keyboard reading**: J/K for next and previous section, N/P for chapters | Rewards power readers | Small |
| **Offline** (PWA) | Lets people read on flights and commutes | Small |

## Suggested order

1. P0 bugs 1–5 (about a day).
2. Reader settings (6), time-left progress (8), dark-mode text (13), focus mode (9).
3. Diagram restyle (12), then chapter spreads (7 / signature A).
4. Recall deck, completion moment and "cards due" (10, 11, retention).
5. Covers, home hero and book page (14–18).
6. P3 polish pass.

---

## Status (implemented, not yet pushed)

| # | Item | State |
|---|---|---|
| 1 | Jump back and Bookmark overlap | Done: the bookmark steps aside while Jump back shows, and is icon-only on phones |
| 2 | ⌘K loses keystrokes | Done: overlays focus in the same frame, and keys typed early are buffered |
| 3 | Dark-mode diagrams | Done: lightness is inverted and hue kept; on paper the diagram blends into the page |
| 4 | Prefetch 404 | Windows builds only; fixed by `scripts/flatten-segments.mjs` |
| 5 | Straight quotes | Done: typographer's quotes at build time, code untouched |
| 6 | Reader settings | Done: size, typeface, width, spacing, page (light, paper, dark), focus mode |
| 7 | Chapter openers | Done: the chapter spread (signature move A) |
| 8 | Progress language | Done: time left everywhere |
| 9 | Focus mode | Done (setting, on by default) |
| 10 | Recall deck | Done: deck, Knew it / Not yet, spaced schedule |
| 11 | Chapter end | Done: check draw, n of N, Up next card |
| 12 | Diagram palette | **Open.** Needs a bookforge renderer change and a re-render of 321 diagrams |
| 13 | Dark text | Done |
| 14 | Home hero | Done: both covers stand on the silk |
| 15 | Covers | Done: typographic CSS covers with a motif per book |
| 16 | "How reading here works" | Kept as is |
| 17 | Reset placement | Left as the owner set it in 733b273 |
| 18 | Book page | Up next card for returning readers; numerals no longer monospace |
| 19 | Silk edge | Fades in dark mode; in light mode a fade turns grey, so the edge stays |
| 20 | Button copy | Done ("Continue: Chapter 4") |
| 21 | Selection colour | Done; scrollbars and caret are still open |
| 22 | Palette focus box and mid-word highlight | Done |
| 23 | Sidebar density | Open |
| Retention | Cards due on home | Done. Highlights, share a passage, J/K keys and PWA are still open |
