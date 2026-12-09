// Shared by the client store (sidebar.ts) and the pre-paint script in layout.tsx (a server component).

export const SIDEBAR_MIN = 208;
export const SIDEBAR_MAX = 420;
export const SIDEBAR_DEFAULT = 256;
/** Dragging narrower than this closes the sidebar. */
export const SIDEBAR_SNAP = 150;

export const KEY_OPEN = "shelf:sidebar";
export const KEY_WIDTH = "shelf:sidebar-w";

/** Pre-paint script for layout.tsx, so the reader never sees the sidebar jump. */
export const SIDEBAR_SCRIPT = `try{var o=localStorage.getItem("${KEY_OPEN}")!=="closed",w=+localStorage.getItem("${KEY_WIDTH}")||${SIDEBAR_DEFAULT};w=Math.min(${SIDEBAR_MAX},Math.max(${SIDEBAR_MIN},w));document.documentElement.style.setProperty("--sidebar-w",o?w+"px":"0px");document.documentElement.dataset.sidebar=o?"open":"closed"}catch(e){}`;
