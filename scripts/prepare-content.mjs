// Copies the browser-side parts of content/<book>/ (diagrams, search index, book.json) into
// public/books/<book>/ so they are served as static files. Runs before `dev` and `build`.
import { cp, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { smartQuotes } from "./smart-quotes.mjs";

const root = process.cwd();
const content = path.join(root, "content");
const out = path.join(root, "public", "books");

await rm(out, { recursive: true, force: true });
for (const slug of await readdir(content)) {
  const dir = path.join(content, slug);
  if (!(await stat(dir)).isDirectory()) continue;
  const dest = path.join(out, slug);
  await mkdir(dest, { recursive: true });
  await cp(path.join(dir, "diagrams"), path.join(dest, "diagrams"), { recursive: true });
  // The search index carries passage text shown in results: give it the same curly quotes as the pages.
  const records = JSON.parse(await readFile(path.join(dir, "search.json"), "utf8"));
  const smart = (r) => ({ ...r, s: smartQuotes(r.s), t: smartQuotes(r.t) });
  const index = records.map(smart);
  await writeFile(path.join(dest, "search.json"), JSON.stringify(index));
  const book = JSON.parse(await readFile(path.join(dir, "book.json"), "utf8"));
  const titled = (o) => ({ ...o, title: smartQuotes(o.title), fullTitle: smartQuotes(o.fullTitle), outline: (o.outline ?? []).map((x) => ({ ...x, text: smartQuotes(x.text) })) });
  await writeFile(path.join(dest, "book.json"), JSON.stringify({ ...book, title: smartQuotes(book.title), subtitle: smartQuotes(book.subtitle), chapters: book.chapters.map(titled) }));
  console.log(`prepared public/books/${slug}`);
}
