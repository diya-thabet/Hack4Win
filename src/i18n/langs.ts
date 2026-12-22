export const LANGS = ["fr", "en", "ar"] as const;
export type Lang = (typeof LANGS)[number];
export const LANG_NAMES: Record<Lang, string> = { fr: "Français", en: "English", ar: "العربية" };
export const isLang = (value: unknown): value is Lang => LANGS.includes(value as Lang);
export const dirOf = (lang: string) => (lang === "ar" ? "rtl" : "ltr");

export const APP_NAME = "MedTwin AI"; // the chatbot, and the face of the logo, is Epicurus
