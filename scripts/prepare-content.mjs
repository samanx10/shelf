// Copies the browser-side parts of content/<book>/ (diagrams, search index, book.json) into
// public/books/<book>/ so they are served as static files. Runs before `dev` and `build`.
import { cp, mkdir, readdir, rm, stat } from "node:fs/promises";
import path from "node:path";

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
  await cp(path.join(dir, "search.json"), path.join(dest, "search.json"));
  await cp(path.join(dir, "book.json"), path.join(dest, "book.json"));
  console.log(`prepared public/books/${slug}`);
}
