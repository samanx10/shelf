"use client";

import { useSyncExternalStore } from "react";
import { KEY_OPEN, KEY_WIDTH, SIDEBAR_DEFAULT, SIDEBAR_MAX, SIDEBAR_MIN } from "./sidebar-config";

export { SIDEBAR_DEFAULT, SIDEBAR_MAX, SIDEBAR_MIN, SIDEBAR_SNAP } from "./sidebar-config";

// The reader's left sidebar: open or closed, and how wide. Both are the reader's choice and are remembered.
// The layout reads the CSS variable --sidebar-w (set here and, before first paint, by layout.tsx).

export type SidebarState = { open: boolean; width: number };

const SERVER: SidebarState = { open: true, width: SIDEBAR_DEFAULT };
let state: SidebarState | null = null;
const listeners = new Set<() => void>();

const clamp = (w: number) => Math.min(SIDEBAR_MAX, Math.max(SIDEBAR_MIN, Math.round(w)));

function read(): SidebarState {
  if (state) return state;
  try {
    state = {
      open: localStorage.getItem(KEY_OPEN) !== "closed",
      width: clamp(Number(localStorage.getItem(KEY_WIDTH)) || SIDEBAR_DEFAULT),
    };
  } catch {
    state = SERVER;
  }
  return state;
}

function apply(s: SidebarState) {
  const root = document.documentElement;
  root.style.setProperty("--sidebar-w", s.open ? `${s.width}px` : "0px");
  root.dataset.sidebar = s.open ? "open" : "closed";
}

export function setSidebar(patch: Partial<SidebarState>, persist = true) {
  const next = { ...read(), ...patch };
  next.width = clamp(next.width);
  state = next;
  apply(next);
  if (persist) {
    try {
      localStorage.setItem(KEY_OPEN, next.open ? "open" : "closed");
      localStorage.setItem(KEY_WIDTH, String(next.width));
    } catch {}
  }
  listeners.forEach((l) => l());
}

export function toggleSidebar() {
  setSidebar({ open: !read().open });
}

export function useSidebar(): SidebarState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    read,
    () => SERVER,
  );
}
