/** Cuts text at a word boundary and adds an ellipsis when it was shortened. */
export function cutWords(text: string, max: number): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const at = cut.lastIndexOf(" ");
  return (at > max * 0.6 ? cut.slice(0, at) : cut).replace(/[\s,.;:–-]+$/, "") + "…";
}

/** "about 6 hours" / "about 45 minutes": one duration format everywhere. */
export function aboutHours(words: number, wpm = 230): string {
  const minutes = words / wpm;
  if (minutes < 90) return `about ${Math.max(5, Math.round(minutes / 5) * 5)} minutes`;
  return `about ${Math.round(minutes / 60)} hours`;
}

export function isMac(): boolean {
  return typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
}
