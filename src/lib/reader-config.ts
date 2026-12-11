// Reader preferences: shared by the client store (reader-prefs.ts) and the pre-paint script in
// layout.tsx (a server component), so a returning reader's text never jumps on load.

export type ReaderPrefs = {
  /** Body text size in px; 0 follows the screen (18px, 19px from 1280px wide). */
  size: number;
  width: "narrow" | "normal" | "wide";
  leading: "tight" | "normal" | "loose";
  font: "serif" | "sans";
  /** Fade the header, sidebar and outline away while reading down the page. */
  focus: boolean;
};

export const READER_KEY = "shelf:reader";
/** Light-mode variant: warm paper instead of white. Kept apart from shelf:theme so dark mode can come and go. */
export const PAPER_KEY = "shelf:paper";

export const DEFAULT_PREFS: ReaderPrefs = { size: 0, width: "normal", leading: "normal", font: "serif", focus: true };

export const SIZES = [16, 17, 18, 19, 20, 22, 24];
export const WIDTHS: Record<ReaderPrefs["width"], string> = { narrow: "34rem", normal: "40rem", wide: "46rem" };
export const LEADINGS: Record<ReaderPrefs["leading"], string> = { tight: "1.55", normal: "1.7", loose: "1.85" };

/** Applies prefs to <html>. The same logic, minified, runs before first paint (READER_SCRIPT). */
export function applyPrefs(p: ReaderPrefs, root: HTMLElement = document.documentElement) {
  if (p.size) root.style.setProperty("--reader-size", `${p.size}px`);
  else root.style.removeProperty("--reader-size");
  root.style.setProperty("--reader-measure", WIDTHS[p.width] ?? WIDTHS.normal);
  root.style.setProperty("--reader-leading", LEADINGS[p.leading] ?? LEADINGS.normal);
  root.dataset.readerFont = p.font;
}

export const READER_SCRIPT = `try{var r=Object.assign(${JSON.stringify(DEFAULT_PREFS)},JSON.parse(localStorage.getItem("${READER_KEY}")||"{}")),s=document.documentElement.style,W=${JSON.stringify(WIDTHS)},L=${JSON.stringify(LEADINGS)};if(r.size)s.setProperty("--reader-size",r.size+"px");s.setProperty("--reader-measure",W[r.width]||W.normal);s.setProperty("--reader-leading",L[r.leading]||L.normal);document.documentElement.dataset.readerFont=r.font;if(localStorage.getItem("${PAPER_KEY}")==="1"&&!document.documentElement.classList.contains("dark"))document.documentElement.classList.add("paper")}catch(e){}`;
