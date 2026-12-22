import { connection } from "next/server";
import { writeReport } from "@/lib/writing";
import { forDoctor } from "@/server/ai-request";
import { getDb } from "@/server/db";
import { listReports, saveReport } from "@/server/patients";
import { currentUser } from "@/server/session";
import { timed } from "@/server/metrics";

export const maxDuration = 60;

export const GET = timed("reports", async (request) => {
  await connection();
  const user = await currentUser().catch(() => null);
  if (!user) return Response.json({ error: 401 }, { status: 401 });
  const reports = await listReports(await getDb(), user, new URL(request.url).searchParams.get("patient") ?? "");
  return reports ? Response.json(reports, { headers: { "Cache-Control": "no-store" } }) : Response.json({ error: 404 }, { status: 404 });
});

export const POST = timed("reports", (request) =>
  forDoctor(request, async ({ db, doctor, id, lang, facts }) => saveReport(db, doctor, id, { ...(await writeReport(facts, lang)), hour: facts.hour }, lang)));
