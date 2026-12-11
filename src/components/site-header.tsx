"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Library, Moon, Search, Sun } from "lucide-react";
import { openPalette } from "./search/command-palette";
import { isMac } from "@/lib/text";
import { lightVariant, setTheme } from "@/lib/reader-prefs";

/**
 * Light/dark toggle, always in the header on every page and screen size.
 * Until the reader picks one, the site follows the system setting (and keeps following it).
 */
function ThemeToggle({ onDark }: { onDark: boolean }) {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    // The pre-paint script in layout.tsx already set the class; mirror it once mounted.
    const sync = () => setDark(document.documentElement.classList.contains("dark"));
    sync();
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      const saved = localStorage.getItem("shelf:theme");
      if (saved === "light" || saved === "dark") return; // an explicit choice wins over the system
      document.documentElement.classList.toggle("dark", mq.matches);
      document.documentElement.classList.toggle("paper", !mq.matches && lightVariant() === "paper");
      sync();
    };
    mq.addEventListener("change", onChange);
    window.addEventListener("shelf:theme", sync); // the reader settings panel can change it too
    return () => {
      mq.removeEventListener("change", onChange);
      window.removeEventListener("shelf:theme", sync);
    };
  }, []);

  // Back from dark mode, the reader's light variant (white or paper) returns.
  const flip = () => setTheme(dark ? lightVariant() : "dark");

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      title={dark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={flip}
      className={`grid size-8 shrink-0 place-items-center rounded-[10px] transition-colors ${
        onDark ? "bg-white/12 ring-1 ring-white/20" : "bg-sk-well ring-1 ring-sk-border"
      }`}
    >
      {dark ? (
        <Sun className={`size-4 ${onDark ? "text-white" : "text-sk-ink"}`} aria-hidden />
      ) : (
        <Moon className={`size-4 ${onDark ? "text-white" : "text-sk-ink"}`} aria-hidden />
      )}
    </button>
  );
}

function SearchTrigger({ onDark }: { onDark: boolean }) {
  const [mac, setMac] = useState(true);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMac(isMac()), []);
  return (
    <button
      type="button"
      onClick={() => openPalette()}
      aria-label="Search, or continue from a passage"
      className={`flex h-8 shrink-0 items-center gap-2 rounded-[10px] px-2.5 text-sm transition-colors sm:w-64 ${
        onDark
          ? "bg-white/10 text-white/75 ring-1 ring-white/15 hover:bg-white/15 hover:text-white"
          : "bg-sk-surface text-sk-muted shadow-sk-card hover:text-sk-ink"
      }`}
    >
      <Search className="size-4 shrink-0" aria-hidden />
      <span className="hidden flex-1 text-left sm:inline">Continue from…</span>
      <kbd className="hidden rounded-[6px] px-1.5 font-sk-mono text-xs opacity-75 ring-1 ring-current/25 sm:inline">{mac ? "⌘ K" : "Ctrl K"}</kbd>
    </button>
  );
}

/**
 * Scroll-linked morph for the home header: at the top it is a full-width bar on the silk; over the first
 * 160px of scroll it eases into a floating, frosted rounded rectangle. Progress lives in one CSS variable (--p) that
 * the stylesheet interpolates, written at most once per frame.
 */
function useScrollMorph() {
  const ref = useRef<HTMLElement>(null);
  const [floating, setFloating] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    let last = -1;
    const update = () => {
      frame = 0;
      const p = Math.min(1, Math.max(0, window.scrollY / 160));
      const rounded = Math.round(p * 100) / 100;
      if (rounded === last) return;
      last = rounded;
      el.style.setProperty("--p", String(rounded));
      setFloating(rounded >= 0.5);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return { ref, floating };
}

function HeaderBar({
  children,
  actions,
  onDark,
  className = "",
}: {
  children?: ReactNode;
  actions?: ReactNode;
  onDark: boolean;
  className?: string;
}) {
  return (
    <div className={`mx-auto flex items-center gap-3 px-4 sm:px-6 ${className}`}>
      <Link href="/" className="flex shrink-0 items-center gap-2 rounded-[10px] text-base font-semibold tracking-tight">
        <Library className="size-5" aria-hidden />
        <span>Shelf</span>
      </Link>
      <div className="flex min-w-0 flex-1 items-center gap-2 text-sm">{children}</div>
      {actions}
      <SearchTrigger onDark={onDark} />
      <ThemeToggle onDark={onDark} />
    </div>
  );
}

/** Home only: fixed, and morphs from a flat bar into a floating pill as the page scrolls. */
export function MorphHeader() {
  const { ref, floating } = useScrollMorph();
  return (
    <header ref={ref} className="morph-nav fixed inset-x-0 top-0 z-40">
      <HeaderBar onDark={!floating} className={`morph-bar ${floating ? "text-sk-ink" : "text-white"}`} />
    </header>
  );
}

/**
 * The one header. `wide` aligns it with the three-column reader; otherwise it uses the page container.
 * `onDark` is for headers that sit on the silk.
 */
export function SiteHeader({
  children,
  actions,
  wide = false,
  onDark = false,
}: {
  children?: ReactNode;
  /** Extra controls just before search, e.g. the reader's text settings. */
  actions?: ReactNode;
  wide?: boolean;
  onDark?: boolean;
}) {
  return (
    <header
      className={`site-header sticky top-0 z-30 ${
        onDark ? "text-white" : "border-b border-sk-hairline bg-sk-floor/85 text-sk-ink backdrop-blur-xl"
      }`}
    >
      <HeaderBar onDark={onDark} actions={actions} className={`h-14 ${wide ? "max-w-[90rem]" : "max-w-6xl"}`}>
        {children}
      </HeaderBar>
    </header>
  );
}
