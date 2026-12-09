"use client";

import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Library, Monitor, Moon, Search, Sun } from "lucide-react";
import { openPalette } from "./search/command-palette";
import { Button } from "@/components/skins/button-depth";
import { isMac } from "@/lib/text";

type Theme = "light" | "dark" | "system";
const NEXT: Record<Theme, Theme> = { light: "dark", dark: "system", system: "light" };
const LABEL: Record<Theme, string> = { light: "Light", dark: "Dark", system: "System" };

function applyTheme(t: Theme) {
  const dark = t === "dark" || (t === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.classList.toggle("dark", dark);
}

function ThemeSwitch({ onDark }: { onDark: boolean }) {
  const [theme, setTheme] = useState<Theme>("system");
  useEffect(() => {
    const saved = (localStorage.getItem("shelf:theme") as Theme | null) ?? "system";
    // Reads the saved choice once on mount (localStorage is not available on the server).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(saved);
    const mq = matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => (localStorage.getItem("shelf:theme") ?? "system") === "system" && applyTheme("system");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  const Icon = theme === "light" ? Sun : theme === "dark" ? Moon : Monitor;
  const next = NEXT[theme];
  return (
    <Button
      variant="ghost"
      size="sm"
      icon={<Icon />}
      aria-label={`Theme: ${LABEL[theme]}. Switch to ${LABEL[next]}`}
      title={`Theme: ${LABEL[theme]}`}
      className={onDark ? "text-white hover:not-data-disabled:from-white/10 hover:not-data-disabled:to-white/15" : ""}
      onClick={() => {
        setTheme(next);
        localStorage.setItem("shelf:theme", next);
        applyTheme(next);
      }}
    />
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
      className={`flex h-8 items-center gap-2 rounded-[10px] px-2.5 text-sm transition-colors sm:w-64 ${
        onDark
          ? "bg-white/10 text-white/75 ring-1 ring-white/15 hover:bg-white/15 hover:text-white"
          : "bg-sk-surface text-sk-muted shadow-sk-card hover:text-sk-ink"
      }`}
    >
      <Search className="size-4 shrink-0" aria-hidden />
      <span className="hidden flex-1 text-left sm:inline">Continue from…</span>
      <kbd className="hidden rounded-[6px] px-1.5 font-sk-mono text-xs opacity-75 ring-1 ring-current/25 sm:inline">{mac ? "⌘K" : "Ctrl K"}</kbd>
    </button>
  );
}

/**
 * The one header. `wide` aligns it with the three-column reader; otherwise it uses the page container.
 * `onDark` is for the home hero, where it sits on the silk.
 */
export function SiteHeader({ children, wide = false, onDark = false }: { children?: ReactNode; wide?: boolean; onDark?: boolean }) {
  return (
    <header
      className={`sticky top-0 z-30 ${
        onDark ? "text-white" : "border-b border-sk-hairline bg-sk-floor/85 text-sk-ink backdrop-blur-xl"
      }`}
    >
      <div className={`mx-auto flex h-14 items-center gap-3 px-4 sm:px-6 ${wide ? "max-w-[90rem]" : "max-w-6xl"}`}>
        <Link href="/" className="flex shrink-0 items-center gap-2 rounded-[6px] text-base font-semibold tracking-tight">
          <Library className="size-5" aria-hidden />
          <span>Shelf</span>
        </Link>
        <div className="flex min-w-0 flex-1 items-center gap-2 text-sm">{children}</div>
        <SearchTrigger onDark={onDark} />
        <ThemeSwitch onDark={onDark} />
      </div>
    </header>
  );
}
