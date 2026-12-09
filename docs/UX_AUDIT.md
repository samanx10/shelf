# UI/UX audit of the prototype (2026-12-09)

Independent audit of the Phase 0 prototype, done in the browser at 1440, 1024, 768 and 390 px wide, in light and
dark mode, with and without saved progress. Source paths are relative to `src/`. Screenshots are on the
Windows machine in the session scratchpad (`audit/`), not in this repo.

Verdict: the reading column is good. The pages around it look like three separately built pages, not one product.
On a chapter page there are 3 container widths, 9 corner radii, 6 uppercase-label styles, about 19 font sizes,
3 progress bars, 5 button styles and 3 focus styles. The depth look appears on only a few buttons, and the
Skins `card-depth` and `progress-depth` components are installed but never used.

## Blocker
- **B1. The chapter drawer is broken below 1024 px.** It opens as a 56 px strip with no list. Cause: it is
  rendered inside the header, and the header's `backdrop-blur` turns the header into the containing block for
  fixed children. Fix: render it into `document.body` with a portal; close on Esc, trap focus, lock scroll, and
  scroll the current chapter into view (`components/reader/mobile-chapters.tsx`, `components/site-header.tsx`).

## Major
- **M1. The Jump back bar overflows on phones.** Fix: `w-full max-w-xl` on the bar and `min-w-0 flex-1` on its
  text (`components/reader/reader-tracker.tsx`).
- **M2. The sidebar starts at the top**, so for later chapters the current one is below the fold. Fix: scroll the
  `aria-current` link to the centre on mount.
- **M3. Three container widths.** `max-w-[90rem]` (header, home, reader) against `max-w-6xl` (book page). Fix:
  use one container everywhere.
- **M4. Five button styles.** "Open the book" is a flat pill, "Jump back" copies the depth classes by hand, the
  header controls are ad hoc, and the Continue pair have mismatched sizes. "Start from the beginning" is murky in
  dark mode. Fix: always use `<Button>`, add an `inverse` (white depth) variant, and give buttons in a group the
  same size.
- **M5. Hand-rolled cards and progress bars.** Fix: use `card-depth` and `progress-depth`, with one bar height.
- **M6. Counts disagree.** "0 of 21 finished" next to "15 chapters"; "~6 hours" against "about 6 hours"; the
  Continue card shows 18% (current position) while the ring shows 52% (furthest point reached); "1% read" after a
  third of a chapter. Fix: count only chapters, use one wording, label the two percentages clearly.
- **M7. A returning reader's main button on the book page is still "Start from the beginning".** Fix: when a
  position is saved, the hero's main button becomes Continue, with "Start over" as a secondary.
- **M8. Labels vary.** "Chapter 4" against "04"; Title Case mixed with sentence case; " - " used as a dash;
  "⌘K" shown on Windows; the "% of this section/day" wording. Fix: one format, normalise titles in the exporter,
  use "·", show "Ctrl K" when not on a Mac.
- **M9. No type, radius or label system.** See the baseline below.
- **M10. Home hero.** The silk fades into a grey band, there is a fourth hue (midnight), and there is no footer.
  Fix: a hard edge (or a fully dark home), with the cards overlapping that edge; silk tinted neutral or in the
  last-read book's hue; add a footer.
- **M11. The search palette ignores the book's hue** (it renders outside `[data-hue]`). Snippets are cut mid-word,
  keyboard hints show on phones, and focus is not restored on close.
- **M12. Diagrams.** All are forced to 100% width, so small diagrams are blown up. The lightbox does not enlarge
  them. Clicking the image closes the lightbox. Images have no width/height. Fix: export intrinsic sizes; inline
  cap of `max-height: 70vh`; lightbox at `min(92vw, 1400px)` with pinch zoom; focus trap and scroll lock.
- **M13. Dark mode.** No `color-scheme` (light scrollbars), white diagram slabs, accent label at 3.85:1, harsh
  #fafafa on #0a0a0a.
- **M14. Contrast.** `--sk-faint` (2.5:1) is used for small text. Fix: use `--sk-muted` for any text.
- **M15. Accessibility.** No `<main>` on chapter pages, no skip link, 3 focus styles; recall cards strike through
  the question when it is revealed.

## Minor
- **m1. Code.** No syntax highlighting or copy button; terminal callouts look like code blocks.
- **m2. Tables** have no plate and are cramped on phones.
- **m3. Recall cards** use serif type for interface text and are vertically centred.
- **m4. "Finished" is ambiguous.** A chapter is auto-marked at 92% scroll even though the copy tells the reader
  to mark it.
- **m5. The end of a book** has no completion state.
- **m6. Next** is not emphasised.
- **m7. The 404 page** is the Next.js default.
- **m8. The phone header** does not show where you are.
- **m9. Book list rows.** The Envoy book's "Today's plan" repeats in every preview; the front matter chip shows
  "·".
- **m10. The Continue card** is 1376 px wide on the home page, and its snippet is cut mid-word.
- **m11. The search landing highlight** is too faint and too short.
- **m12. The theme toggle** has no system option.
- **m13. Reading comfort.** About 77 characters per line; no paper tone; no text-size control.
- **m14. The Envoy book's appendices** sit inside Day 15 (content structure).

## Design-system baseline for the fix pass
- **Layout.** One container `max-w-6xl` with 24/16 px gutters. Reader columns: 16rem, 40rem, 15rem. Spacing
  scale: 4, 8, 12, 16, 24, 32, 48, 64, 96.
- **Type.** Geist for the interface, Literata for prose only, Geist Mono for code and eyebrow labels only.
  Interface sizes: 12, 14, 16, 20, 28, 40, 56. Weights: 400, 500, 600. Display sizes: 56 (home) and 40 (book and
  chapter). Prose 18/1.7 (19 px from 1280 px wide); h2 28; h3 20.
- **Eyebrow label.** Mono 12 px, weight 500, uppercase, 0.08em tracking, `--sk-muted`.
- **Radii.** 6 (inline code), 10 (buttons and rows), 16 (cards, callouts, code, diagrams, tables, palette),
  24 (covers and hero panels); full radius for pills only.
- **Shadows.** Use only `sk-card`, `sk-raised` and `sk-popover`/`sk-modal`.
- **Buttons.** All through `button-depth`: one primary per view; secondary beside it; `inverse` on coloured
  surfaces; ghost for utility buttons. Heights: 40 px default, 48 px for the hero button, 32 px in dense areas.
  On mobile the primary comes first and is full width.
- **Colour.** `data-hue` on every surface, including overlays. No midnight hue and no default blue. Muted is the
  lightest colour allowed for text. Dark mode: `color-scheme: dark`, floor #101012.
- **States.** One focus ring (2 px `--sk-ring`, 2 px offset). Labels: "Chapter 4", "Day 3", "Appendix B";
  "N of 15 chapters finished"; "about 6 hours"; separator "·".

## Fix pass (2026-12-09)

Decisions: light and dark are both first-class (plus a System option). The home page is a dark graphite silk
hero ending on a clean edge, with a light page below in light mode and a dark page in dark mode. The library is
neutral; each book keeps its hue.

Fixed: B1, M1–M15, m2, m3, m4 (reaching the end marks a chapter finished; Undo on the page), m5 (end of book
points to the other book), m6, m7, m8, m9, m10, m11, m12. The design-system baseline above lives at the end of
`src/app/globals.css`. Shared overlay behaviour (Esc, focus trap, scroll lock, focus return) is in
`src/components/use-modal.ts`. Buttons all go through `components/skins/button-depth.tsx`, which now has an
`inverse` variant and `ButtonFace`.

Still open:
- m1: syntax highlighting and a copy button for code.
- m13: a reader text-size control.
- m14: where the Envoy book's appendices sit (content structure).
- Mixed Title Case and sentence case in chapter titles: this comes from the book sources and should be fixed in
  `content/*.md`, not in the site.
