export const LANGS = ["fr", "en", "ar"] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_NAMES: Record<Lang, string> = { fr: "Français", en: "English", ar: "العربية" };
export const isLang = (value: unknown): value is Lang => LANGS.includes(value as Lang);
export const dirOf = (lang: string) => (lang === "ar" ? "rtl" : "ltr");
