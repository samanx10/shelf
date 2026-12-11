"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import { Button } from "@/components/skins/button-depth";
import {
  SIDEBAR_DEFAULT, SIDEBAR_MAX, SIDEBAR_MIN, SIDEBAR_SNAP, setSidebar, toggleSidebar, useSidebar,
} from "@/lib/sidebar";
import { isMac } from "@/lib/text";

function useShortcutLabel() {
  const [mac, setMac] = useState(true);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMac(isMac()), []);
  return mac ? "⌘B" : "Ctrl+B";
}

/**
 * ⌘B / Ctrl+B toggles the sidebar on wide screens and opens the chapter drawer on small ones.
 * Mounted once per reader page (by SidebarToggle, which is always in the header).
 */
function useSidebarShortcut() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== "b" || !(e.metaKey || e.ctrlKey) || e.shiftKey || e.altKey) return;
      if ((e.target as HTMLElement)?.closest("input, textarea, [contenteditable]")) return;
      e.preventDefault();
      if (matchMedia("(min-width: 1024px)").matches) toggleSidebar();
      else window.dispatchEvent(new Event("chapters:open"));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

/** Header button: always visible on reader pages from 1024px, shows or hides the sidebar. */
export function SidebarToggle() {
  const { open } = useSidebar();
  const key = useShortcutLabel();
  useSidebarShortcut();
  // The wrapper does the hiding: the button's own inline-flex would override a "hidden" class.
  return (
    <span className="hidden shrink-0 lg:inline-flex">
    <Button
      variant="ghost"
      size="sm"
      icon={open ? <PanelLeftClose /> : <PanelLeftOpen />}
      aria-label={open ? `Hide sidebar (${key})` : `Show sidebar (${key})`}
      aria-expanded={open}
      aria-controls="reader-sidebar"
      title={`${open ? "Hide" : "Show"} sidebar · ${key}`}
      onClick={toggleSidebar}
    />
    </span>
  );
}

/** The left sidebar: collapsible, and resizable by dragging (or with the arrow keys on its edge). */
export function ReaderSidebar({ bookHref, bookTitle, children }: { bookHref: string; bookTitle: string; children: ReactNode }) {
  const { open, width } = useSidebar();
  const aside = useRef<HTMLElement>(null);
  const key = useShortcutLabel();

  const startDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const handle = e.currentTarget;
    handle.setPointerCapture(e.pointerId);
    const left = aside.current?.getBoundingClientRect().left ?? 0;
    document.documentElement.classList.add("sidebar-resizing");
    // Remember the width from before the drag, so a drag that snaps it shut reopens at that width.
    const startWidth = width;
    let last = width;
    let closed = false;
    const move = (ev: PointerEvent) => {
      const w = ev.clientX - left;
      closed = w < SIDEBAR_SNAP;
      if (closed) {
        setSidebar({ open: false, width: startWidth }, false);
      } else {
        last = w;
        setSidebar({ open: true, width: w }, false);
      }
    };
    const up = () => {
      document.documentElement.classList.remove("sidebar-resizing");
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);
      handle.removeEventListener("pointercancel", up);
      setSidebar(closed ? { open: false, width: startWidth } : { open: true, width: last }); // persist
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
    handle.addEventListener("pointercancel", up);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 48 : 16;
    if (e.key === "ArrowLeft") setSidebar({ width: width - step });
    else if (e.key === "ArrowRight") setSidebar({ width: width + step });
    else if (e.key === "Home") setSidebar({ width: SIDEBAR_MIN });
    else if (e.key === "End") setSidebar({ width: SIDEBAR_MAX });
    else if (e.key === "Enter") toggleSidebar();
    else return;
    e.preventDefault();
  };

  return (
    <aside
      ref={aside}
      id="reader-sidebar"
      aria-label="Book contents"
      inert={!open}
      className="reader-sidebar sticky top-14 hidden h-[calc(100dvh-3.5rem)] lg:block"
    >
      <div data-scroll className="rail h-full overflow-y-auto py-8 pr-4 pl-0.5">
        <div className="flex items-center justify-between gap-2 pr-1">
          <Link href={bookHref} className="min-w-0 truncate rounded-[10px] px-2 text-sm font-semibold hover:text-sk-accent-text">
            {bookTitle}
          </Link>
        </div>
        {children}
      </div>
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label={`Resize sidebar. Arrow keys to resize, Enter to hide (${key})`}
        aria-valuemin={SIDEBAR_MIN}
        aria-valuemax={SIDEBAR_MAX}
        aria-valuenow={width}
        tabIndex={0}
        onPointerDown={startDrag}
        onKeyDown={onKeyDown}
        onDoubleClick={() => setSidebar({ open: true, width: SIDEBAR_DEFAULT })}
        title="Drag to resize · double-click to reset"
        className="sidebar-handle"
      />
    </aside>
  );
}
