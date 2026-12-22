// Kept out of the main dictionary: only the manual loads these long texts.
import type { GuideText } from "../../lib/guide";
import type { Lang } from "../langs";
import { ar } from "./ar";
import { en } from "./en";
import { fr } from "./fr";

export const GUIDE: Record<Lang, GuideText> = { fr, en, ar };
