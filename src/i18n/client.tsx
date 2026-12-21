"use client";

import { createContext, useContext } from "react";
import { fill, formatNumber } from "./format";
import type { Dict } from "./fr";
import type { Lang } from "./langs";

type Value = { lang: Lang; t: Dict };
const Words = createContext<Value | null>(null);

export function WordsProvider({ lang, t, children }: Value & { children: React.ReactNode }) {
  return <Words value={{ lang, t }}>{children}</Words>;
}

/** t: the words. n: a number as written in this language. to: a link inside it. */
export function useWords() {
  const value = useContext(Words);
  if (!value) throw new Error("useWords needs WordsProvider");
  const { lang, t } = value;
  return { lang, t, fill, n: (x: number) => formatNumber(x, lang), to: (path: string) => `/${lang}${path}` };
}
