// Shared by the two addresses of the alarm box.
import { isLang, type Lang } from "@/i18n";
import { screenOf, unpairedScreen, type Screen } from "@/lib/box";
import type { User } from "@/server/accounts";
import type { Db } from "@/server/db";
import { boxPatients } from "@/server/device";

export const codeOf = (request: Request) => request.headers.get("x-device-key")?.trim() ?? "";

export function langOf(request: Request): Lang {
  const lang = new URL(request.url).searchParams.get("lang");
  return isLang(lang) ? lang : "fr";
}

/** Plain letters only, and a known length: easy to read for a small chip. */
export function reply(body: Screen | { error: string }, status = 200) {
  const text = JSON.stringify(body);
  return new Response(text, { status, headers: { "Content-Type": "application/json", "Content-Length": String(text.length), "Cache-Control": "no-store" } });
}

export async function screenFor(db: Db, doctor: User | null, lang: Lang) {
  return doctor ? screenOf(await boxPatients(db, doctor), lang) : unpairedScreen(lang);
}
