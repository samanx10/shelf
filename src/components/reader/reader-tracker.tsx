"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { getProgress, saveBookmark, savePosition, timeLeft, type Position } from "@/lib/progress";
import type { OutlineItem } from "@/lib/types";
import { Bookmark, Check, CornerDownLeft, X } from "lucide-react";
import { Button } from "@/components/skins/button-depth";
import { cutWords } from "@/lib/text";

type Props = {
  book: string;
  chapter: string;
  chapterTitle: string;
  chapterLabel: string;
  minutes: number;
  outline: OutlineItem[];
};

const TOP = 96; // px under the sticky header where "the line you are reading" sits

export function flashAnchor(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ block: "start", behavior: "smooth" });
  el.removeAttribute("data-flash");
  void el.offsetWidth; // restart the animation
  el.setAttribute("data-flash", "");
  window.setTimeout(() => el.removeAttribute("data-flash"), 2600);
}

/** Saves where you are as you read, draws the progress bar and the "On this page" rail. */
export function ReaderTracker({ book, chapter, chapterTitle, chapterLabel, minutes, outline }: Props) {
  const [active, setActive] = useState<string>(outline[0]?.id ?? "");
  const [currentAnchor, setCurrentAnchor] = useState<string>(outline[0]?.id ?? "");
  const [currentSection, setCurrentSection] = useState<string>(outline[0]?.text ?? chapterTitle);
  const [pct, setPct] = useState(0);
  const [resume, setResume] = useState<Position | null>(null);
  const [bookmarked, setBookmarked] = useState(false);
  const saved = useRef(false);
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  // The rail lives in the page grid; find it once the DOM exists.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setSlot(document.getElementById("outline-slot")), []);

  // On arrival: honour #anchor links, otherwise offer to jump back to the saved spot.
  useEffect(() => {
    const hash = decodeURIComponent(location.hash.slice(1));
    if (hash) {
      window.setTimeout(() => flashAnchor(hash), 60);
      return;
    }
    const last = getProgress().recent.find((r) => r.book === book && r.chapter === chapter);
    // localStorage is only readable after mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (last && last.pct > 0.04 && last.anchor) setResume(last);
  }, [book, chapter]);

  useEffect(() => {
    const onFlash = (e: Event) => flashAnchor((e as CustomEvent<string>).detail);
    window.addEventListener("reader:flash", onFlash);
    return () => window.removeEventListener("reader:flash", onFlash);
  }, []);

  useEffect(() => {
    const article = document.getElementById("chapter-body");
    if (!article) return;
    let frame = 0;
    let timer = 0;

    const measure = () => {
      frame = 0;
      const rect = article.getBoundingClientRect();
      const total = rect.height - window.innerHeight + TOP;
      const p = Math.min(1, Math.max(0, (TOP - rect.top) / Math.max(1, total)));
      setPct(p);

      const anchors = article.querySelectorAll<HTMLElement>("[data-anchor]");
      let current: HTMLElement | null = null;
      let section: HTMLElement | null = null;
      for (const el of anchors) {
        if (el.getBoundingClientRect().top - TOP > 8) break;
        current = el;
        if (el.hasAttribute("data-section")) section = el;
      }
      if (section) setActive(section.id);
      else if (outline[0]) setActive(outline[0].id);
      const anchorEl = current ?? anchors[0];
      if (anchorEl) {
        setCurrentAnchor(anchorEl.id);
        setCurrentSection(section?.textContent ?? outline[0]?.text ?? chapterTitle);
        const bookmark = getProgress().bookmark;
        setBookmarked(bookmark?.book === book && bookmark.chapter === chapter && bookmark.anchor === anchorEl.id);
      }

      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (!current && p < 0.01) return; // still on the title: nothing worth saving yet
        if (!anchorEl) return;
        saved.current = true;
        savePosition({
          book,
          chapter,
          chapterTitle,
          chapterLabel,
          anchor: anchorEl.id,
          section: section?.textContent ?? outline[0]?.text ?? chapterTitle,
          snippet: cutWords(anchorEl.textContent ?? "", 160),
          pct: p,
          at: Date.now(),
          minutes,
        });
      }, 400);
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    measure();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [book, chapter, chapterTitle, chapterLabel, minutes, outline]);

  // Hide the resume offer once the reader has scrolled on their own.
  useEffect(() => {
    if (resume && pct > 0.03 && saved.current) setResume(null);
  }, [pct, resume]);

  const sections = outline.filter((o) => o.level === 2);

  const bookmarkLine = () => {
    const anchorEl = document.getElementById(currentAnchor);
    if (!anchorEl) return;
    saveBookmark({
      book,
      chapter,
      chapterTitle,
      chapterLabel,
      anchor: currentAnchor,
      section: currentSection,
      snippet: cutWords(anchorEl.textContent ?? "", 160),
      pct,
      at: Date.now(),
      minutes,
    });
    setBookmarked(true);
  };

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-40 h-[3px]" aria-hidden>
        <div className="h-full bg-linear-to-r from-sk-hue-700 to-sk-accent transition-[width] duration-150" style={{ width: `${pct * 100}%` }} />
      </div>

      {slot &&
        createPortal(
          <nav aria-label="On this page" className="text-sm">
            <p className="eyebrow mb-3">On this page</p>
            <ul className="border-l border-sk-border">
              {sections.map((o) => (
                <li key={o.id}>
                  <a
                    href={`#${o.id}`}
                    aria-current={active === o.id ? "location" : undefined}
                    className={`-ml-px block border-l-2 py-1.5 pr-2 pl-3 leading-snug transition-colors ${
                      active === o.id
                        ? "border-sk-accent font-medium text-sk-ink"
                        : "border-transparent text-sk-muted hover:border-sk-border-strong hover:text-sk-ink"
                    }`}
                  >
                    {o.text}
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-sk-muted tabular-nums">{timeLeft(minutes, pct)}</p>
          </nav>,
          slot,
        )}

      {resume && (
        <div className="fixed inset-x-0 bottom-4 z-40 flex justify-center px-4" role="status">
          <div className="flex w-full max-w-xl items-center gap-3 rounded-[16px] border border-sk-border bg-sk-overlay/95 py-2 pr-2 pl-4 shadow-sk-popover backdrop-blur">
            <div className="min-w-0 flex-1 text-sm">
              <p className="font-medium text-sk-ink">Pick up where you stopped</p>
              <p className="truncate text-sk-muted">
                {resume.section}
                <span className="hidden min-[480px]:inline"> · {timeLeft(resume.minutes ?? minutes, resume.pct)}</span>
              </p>
            </div>
            <Button
              size="sm"
              icon={<CornerDownLeft />}
              onClick={() => {
                flashAnchor(resume.anchor);
                setResume(null);
              }}
            >
              Jump back
            </Button>
            <Button variant="ghost" size="sm" icon={<X />} aria-label="Dismiss" onClick={() => setResume(null)} />
          </div>
        </div>
      )}

      {/* One floating control at a time: while "Jump back" is offered, the bookmark steps aside. */}
      {!resume && (
        <div className="reader-float fixed right-4 bottom-4 z-40 sm:right-6" role="status" aria-live="polite">
          <Button
            variant={bookmarked ? "secondary" : "ghost"}
            size="sm"
            icon={bookmarked ? <Check /> : <Bookmark />}
            onClick={bookmarkLine}
            aria-label={bookmarked ? "Bookmarked" : "Bookmark this line"}
            className="bg-sk-floor/80 backdrop-blur"
          >
            <span className="hidden sm:inline">{bookmarked ? "Bookmarked" : "Bookmark this line"}</span>
          </Button>
        </div>
      )}
    </>
  );
}
