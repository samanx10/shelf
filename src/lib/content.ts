import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { cache } from "react";
import { SHELF } from "./books";
import type { Book, Chapter } from "./types";
import { typesetBook, typesetChapter } from "./typography";

// Runs only at build time (static export): reads the JSON that bookforge/export_web.py wrote.
const ROOT = path.join(process.cwd(), "content");

async function readJson<T>(...parts: string[]): Promise<T> {
  return JSON.parse(await readFile(path.join(ROOT, ...parts), "utf8")) as T;
}

export const getBook = cache(async (slug: string): Promise<Book | null> => {
  if (!SHELF.some((b) => b.slug === slug)) return null;
  return typesetBook(await readJson<Book>(slug, "book.json"));
});

export const getBooks = cache(async (): Promise<Book[]> => {
  const books = await Promise.all(SHELF.map((b) => getBook(b.slug)));
  return books.filter((b): b is Book => b !== null);
});

export const getChapter = cache(async (book: string, chapter: string): Promise<Chapter | null> => {
  const b = await getBook(book);
  if (!b || !b.chapters.some((c) => c.slug === chapter)) return null;
  return typesetChapter(await readJson<Chapter>(book, "chapters", `${chapter}.json`));
});
