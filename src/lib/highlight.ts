import "server-only";
import { createHighlighter, type Highlighter } from "shiki";

// Runs at build time only: code is highlighted into static HTML, so readers download no highlighter.
// Both themes are baked in as CSS variables (--shiki-light / --shiki-dark); globals.css picks one
// based on the site theme, so code follows light and dark mode with no JavaScript.
const THEMES = { light: "github-light-default", dark: "github-dark-default" } as const;
const LANGS = ["bash", "go", "json", "yaml", "python", "typescript", "tsx", "javascript", "toml", "diff", "dockerfile", "powershell"];
const ALIAS: Record<string, string> = { sh: "bash", shell: "bash", zsh: "bash", ts: "typescript", js: "javascript", yml: "yaml", py: "python", ps1: "powershell", pwsh: "powershell" };

let highlighter: Promise<Highlighter> | null = null;

function getHighlighter() {
  highlighter ??= createHighlighter({ themes: [THEMES.light, THEMES.dark], langs: LANGS });
  return highlighter;
}

/** Returns highlighted <pre> HTML, or null for plain text and unknown languages. */
export async function highlight(code: string, lang: string): Promise<string | null> {
  const id = ALIAS[lang] ?? lang;
  if (!id || id === "text" || !LANGS.includes(id)) return null;
  const h = await getHighlighter();
  return h.codeToHtml(code, { lang: id, themes: THEMES, defaultColor: false });
}
