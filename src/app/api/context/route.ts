import { connection } from "next/server";
import { isLang } from "@/i18n";
import { contextOf } from "@/lib/facts";
import { writeAnalysis } from "@/lib/writing";
import { forDoctor } from "@/server/ai-request";
import { getDb } from "@/server/db";
import { listDecisions, readFacts } from "@/server/patients";
import { currentUser } from "@/server/session";
import { timed } from "@/server/metrics";

export const maxDuration = 60;

/** Everything known about a patient, numbered and linked, with past decisions. */
export const GET = timed("context", async (request) => {
  await connection();
  const user = await currentUser().catch(() => null);
  if (!user) return Response.json({ error: 401 }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("patient") ?? "";
  const lang = searchParams.get("lang");
  const db = await getDb();
  const decisions = await listDecisions(db, user, id);
  const facts = decisions && (await readFacts(db, user, id));
  if (!facts) return Response.json({ error: 404 }, { status: 404 });
  return Response.json({ ...contextOf(facts, isLang(lang) ? lang : "fr"), decisions }, { headers: { "Cache-Control": "no-store" } });
});

export const POST = timed("context", (request) => forDoctor(request, ({ facts, lang }) => writeAnalysis(facts, lang)));
