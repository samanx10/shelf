// The reader's operating system, for code blocks that differ by platform. Shared by the client store
// (platform.ts) and the pre-paint script in layout.tsx (a server component), so the right commands are
// on screen from the first frame.

export type Os = "macos" | "linux" | "windows";

export const OS_KEY = "shelf:os";
export const OS_LIST: Os[] = ["macos", "linux", "windows"];
export const OS_NAMES: Record<Os, string> = { macos: "macOS", linux: "Linux", windows: "Windows" };

export function isOs(v: unknown): v is Os {
  return v === "macos" || v === "linux" || v === "windows";
}

/** Mac (and iPhone/iPad, whose closest command set is macOS), Windows, otherwise Linux. */
export function detectOs(): Os {
  const n = navigator as Navigator & { userAgentData?: { platform?: string } };
  const p = (n.userAgentData?.platform || n.platform || n.userAgent || "").toLowerCase();
  if (/mac|iphone|ipad/.test(p)) return "macos";
  return p.includes("win") ? "windows" : "linux";
}

/**
 * Sets <html data-os> before first paint: the saved choice, else the detected system. Only a choice the
 * reader makes is saved, so an unchosen value keeps following the device. Same logic as detectOs().
 */
export const OS_SCRIPT = `try{var o=localStorage.getItem("${OS_KEY}");if(!/^(macos|linux|windows)$/.test(o||"")){var n=navigator,p=((n.userAgentData&&n.userAgentData.platform)||n.platform||n.userAgent||"").toLowerCase();o=/mac|iphone|ipad/.test(p)?"macos":p.indexOf("win")>-1?"windows":"linux"}document.documentElement.dataset.os=o}catch(e){}`;
