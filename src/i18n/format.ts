import type { Lang } from "./langs";

/** Puts values in a sentence: fill("{n} h", { n: 12 }) gives "12 h". */
export function fill(text: string, values: Record<string, string | number>) {
  return text.replace(/\{(\w+)\}/g, (whole, key) => String(values[key] ?? whole));
}

// Arabic as written in Tunisia: Latin digits.
const LOCALES: Record<Lang, string> = { fr: "fr-FR", en: "en-GB", ar: "ar-TN-u-nu-latn" };

export const formatNumber = (value: number, lang: Lang) => value.toLocaleString(LOCALES[lang], { maximumFractionDigits: 1 });

export const formatDate = (iso: string, lang: Lang) =>
  new Date(iso).toLocaleString(LOCALES[lang], { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

export const formatTime = (iso: string, lang: Lang) =>
  new Date(iso).toLocaleTimeString(LOCALES[lang], { hour: "2-digit", minute: "2-digit" });
