// Straight quotes to typographer's quotes ("x" -> “x”, it's -> it’s). Shared by the build-time
// content loader (src/lib/content.ts) and prepare-content.mjs (search index). Code is never touched:
// callers skip code spans and code blocks.
const OPENERS = /[\s([{\u2014\u2013/-]/;
const WORD = /[\p{L}\p{N}]/u;

/** `before` is the character that precedes `text` (e.g. the end of the previous span). */
export function smartQuotes(text, before = " ") {
  if (!text || (!text.includes('"') && !text.includes("'"))) return text;
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    const prev = i ? text[i - 1] : before;
    const next = text[i + 1] ?? " ";
    const opening = prev === "" || OPENERS.test(prev);
    if (c === '"') out += opening ? "\u201c" : "\u201d";
    else if (c === "'") {
      if (WORD.test(prev) && WORD.test(next)) out += "\u2019"; // it's, don't
      else if (opening && /\d/.test(next)) out += "\u2019"; // '90s
      else out += opening ? "\u2018" : "\u2019";
    } else out += c;
  }
  return out;
}
