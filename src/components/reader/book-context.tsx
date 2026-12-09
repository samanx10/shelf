"use client";

import { createContext, useContext, type ReactNode } from "react";

const BookSlug = createContext<string>("");

export function BookProvider({ slug, children }: { slug: string; children: ReactNode }) {
  return <BookSlug.Provider value={slug}>{children}</BookSlug.Provider>;
}

export function useBookSlug() {
  return useContext(BookSlug);
}
