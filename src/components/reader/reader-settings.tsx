"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ALargeSmall, Minus, Plus, RotateCcw } from "lucide-react";
import {
  DEFAULT_PREFS,
  SIZES,
  currentTheme,
  resetPrefs,
  setPrefs,
  setTheme,
  useReaderPrefs,
  type PageTheme,
  type ReaderPrefs,
} from "@/lib/reader-prefs";
import { OS_LIST, OS_NAMES, setOs, useOs } from "@/lib/platform";

/** One row of mutually exclusive choices, as radio buttons (arrow keys move between them). */
function Segmented<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T;
  options: { value: T; label: ReactNode; title?: string }[];
  onChange: (v: T) => void;
}) {
  const id = useId();
  return (
    <div role="radiogroup" aria-labelledby={id} className="space-y-1.5">
      <p id={id} className="text-xs font-medium text-sk-muted">
        {label}
      </p>
      <div className="grid auto-cols-fr grid-flow-col gap-1 rounded-[10px] bg-sk-well p-1 ring-1 ring-sk-hairline">
        {options.map((o) => {
          const on = o.value === value;
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              title={o.title}
              onClick={() => onChange(o.value)}
              onKeyDown={(e) => {
                const i = options.findIndex((x) => x.value === value);
                const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
                if (!step) return;
                e.preventDefault();
                const next = options[(i + step + options.length) % options.length];
                onChange(next.value);
                (e.currentTarget.parentElement?.children[options.indexOf(next)] as HTMLElement | undefined)?.focus();
              }}
              className={`h-8 rounded-[7px] text-[13px] font-medium transition-colors duration-100 ${
                on ? "bg-sk-raised text-sk-ink shadow-sk-card ring-1 ring-sk-border" : "text-sk-muted hover:text-sk-ink"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function usePageTheme(): [PageTheme, (t: PageTheme) => void] {
  const [theme, set] = useState<PageTheme>("light");
  useEffect(() => {
    const sync = () => set(currentTheme());
    sync();
    window.addEventListener("shelf:theme", sync);
    return () => window.removeEventListener("shelf:theme", sync);
  }, []);
  return [theme, setTheme];
}

/** "Aa" in the reader header: text size, line width, spacing, typeface, page colour and focus mode. */
export function ReaderSettings() {
  const prefs = useReaderPrefs();
  const os = useOs();
  const [open, setOpen] = useState(false);
  const [theme, changeTheme] = usePageTheme();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  // Light dismiss: Esc or a click outside closes it and returns focus to the button.
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        button.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const effectiveSize = prefs.size || 19;
  const sizeIndex = SIZES.indexOf(effectiveSize);
  const bump = (dir: 1 | -1) => {
    const i = sizeIndex < 0 ? SIZES.indexOf(19) : sizeIndex;
    const next = SIZES[Math.min(SIZES.length - 1, Math.max(0, i + dir))];
    setPrefs({ size: next });
  };
  const isDefault = (Object.keys(DEFAULT_PREFS) as (keyof ReaderPrefs)[]).every((k) => prefs[k] === DEFAULT_PREFS[k]);

  return (
    <div ref={root} className="relative shrink-0">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        aria-label="Reading settings"
        title="Reading settings"
        onClick={() => setOpen((o) => !o)}
        className={`grid size-8 place-items-center rounded-[10px] ring-1 transition-colors ${
          open ? "bg-sk-raised text-sk-ink ring-sk-border-strong" : "bg-sk-well text-sk-ink ring-sk-border hover:bg-sk-hover"
        }`}
      >
        <ALargeSmall className="size-[18px]" aria-hidden />
      </button>

      {open && (
        <div
          id={panelId}
          role="dialog"
          aria-label="Reading settings"
          className="settings-pop fixed inset-x-4 top-16 z-50 origin-top-right sm:absolute sm:inset-x-auto sm:top-[calc(100%+8px)] sm:right-0 sm:w-[19rem] space-y-4 rounded-[16px] border border-sk-border bg-sk-overlay p-4 text-sk-ink shadow-sk-popover"
        >
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-sk-muted">Text size</p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => bump(-1)}
                disabled={sizeIndex === 0}
                aria-label="Smaller text"
                className="grid size-8 place-items-center rounded-[10px] bg-sk-well ring-1 ring-sk-hairline hover:bg-sk-hover disabled:opacity-40"
              >
                <Minus className="size-4" aria-hidden />
              </button>
              <p className="flex-1 text-center font-serif text-sk-ink tabular-nums" aria-live="polite">
                <span style={{ fontSize: Math.min(effectiveSize, 22) }}>Aa</span>
                <span className="ml-2 font-sans text-xs text-sk-muted">{effectiveSize}px</span>
              </p>
              <button
                type="button"
                onClick={() => bump(1)}
                disabled={sizeIndex === SIZES.length - 1}
                aria-label="Larger text"
                className="grid size-8 place-items-center rounded-[10px] bg-sk-well ring-1 ring-sk-hairline hover:bg-sk-hover disabled:opacity-40"
              >
                <Plus className="size-4" aria-hidden />
              </button>
            </div>
          </div>

          <Segmented
            label="Typeface"
            value={prefs.font}
            onChange={(font) => setPrefs({ font })}
            options={[
              { value: "serif", label: <span className="font-serif">Serif</span> },
              { value: "sans", label: <span className="font-sans">Sans</span> },
            ]}
          />
          {/* On a phone the column is already the screen's width. */}
          <div className="hidden sm:block">
            <Segmented
              label="Line width"
              value={prefs.width}
              onChange={(width) => setPrefs({ width })}
              options={[
                { value: "narrow", label: "Narrow" },
                { value: "normal", label: "Normal" },
                { value: "wide", label: "Wide" },
              ]}
            />
          </div>
          <Segmented
            label="Line spacing"
            value={prefs.leading}
            onChange={(leading) => setPrefs({ leading })}
            options={[
              { value: "tight", label: "Tight" },
              { value: "normal", label: "Normal" },
              { value: "loose", label: "Loose" },
            ]}
          />
          <Segmented
            label="Page"
            value={theme}
            onChange={changeTheme}
            options={[
              { value: "light", label: <span className="flex items-center justify-center gap-1.5"><i className="size-3 rounded-full bg-white ring-1 ring-black/15" />Light</span> },
              { value: "paper", label: <span className="flex items-center justify-center gap-1.5"><i className="size-3 rounded-full bg-[#f3ead7] ring-1 ring-black/15" />Paper</span> },
              { value: "dark", label: <span className="flex items-center justify-center gap-1.5"><i className="size-3 rounded-full bg-[#18181b] ring-1 ring-white/25" />Dark</span> },
            ]}
          />
          <Segmented
            label="Your system (for commands)"
            value={os ?? "macos"}
            onChange={(o) => setOs(o)}
            options={OS_LIST.map((o) => ({ value: o, label: OS_NAMES[o] }))}
          />

          <label className="flex cursor-pointer items-start gap-3 border-t border-sk-hairline pt-4">
            <input
              type="checkbox"
              checked={prefs.focus}
              onChange={(e) => setPrefs({ focus: e.target.checked })}
              className="mt-0.5 size-4 accent-(--sk-accent)"
            />
            <span className="text-sm">
              <span className="font-medium">Focus mode</span>
              <span className="block text-sk-muted">Menus fade while you read and come back when you scroll up.</span>
            </span>
          </label>

          {!isDefault && (
            <button type="button" onClick={resetPrefs} className="flex items-center gap-1.5 text-xs font-medium text-sk-muted hover:text-sk-ink">
              <RotateCcw className="size-3.5" aria-hidden /> Back to defaults
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/**
 * Focus mode: after a deliberate scroll down into the chapter, the header, sidebar, outline and
 * floating buttons fade away. Scrolling up, pointing at an edge, pressing Tab or reaching the end
 * brings them back. Off when the reader turns it off in settings.
 */
export function FocusMode() {
  const { focus } = useReaderPrefs();
  useEffect(() => {
    const root = document.documentElement;
    if (!focus) {
      delete root.dataset.reading;
      return;
    }
    let lastY = window.scrollY;
    let travel = 0; // distance scrolled in the current direction
    let frame = 0;
    const set = (on: boolean) => {
      if (on) root.dataset.reading = "";
      else delete root.dataset.reading;
    };
    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const y = window.scrollY;
        const dy = y - lastY;
        lastY = y;
        travel = Math.sign(dy) === Math.sign(travel) ? travel + dy : dy;
        const nearEnd = y + window.innerHeight > document.documentElement.scrollHeight - 900;
        if (y < 240 || nearEnd || travel < -12) set(false);
        else if (travel > 64 && !document.querySelector("[aria-modal='true'], [role='dialog']")) set(true);
      });
    };
    const onPointer = (e: PointerEvent) => {
      if (!("reading" in root.dataset) || e.pointerType !== "mouse") return;
      const sidebar = parseFloat(getComputedStyle(root).getPropertyValue("--sidebar-w")) || 0;
      if (e.clientY < 72 || e.clientX < sidebar + 24 || e.clientX > window.innerWidth - 300) set(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab" || e.key === "Escape") set(false);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("keydown", onKey);
      cancelAnimationFrame(frame);
      set(false);
    };
  }, [focus]);
  return null;
}
