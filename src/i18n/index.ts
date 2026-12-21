import { ar } from "./ar";
import { en } from "./en";
import { fr, type Dict } from "./fr";
import { isLang, type Lang } from "./langs";

export * from "./langs";
export * from "./format";
export type { Dict };

const DICTS: Record<Lang, Dict> = { fr, en, ar };
export const getDict = (lang: string): Dict => DICTS[isLang(lang) ? lang : "fr"];
