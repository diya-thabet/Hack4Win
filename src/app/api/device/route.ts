// The alarm box asks this every two seconds: must I ring, and what do I show?
// `?test=ringing&level=2` answers with an invented patient, without a code.
import { connection } from "next/server";
import { trialScreen } from "@/lib/box";
import { getDb } from "@/server/db";
import { doctorOfBox } from "@/server/device";
import { codeOf, langOf, reply, screenFor } from "./answer";
import { timed } from "@/server/metrics";

export const GET = timed("device", async (request) => {
  await connection();
  const { searchParams } = new URL(request.url);
  const lang = langOf(request);
  const test = searchParams.get("test");
  if (test) return reply(trialScreen(test, Number(searchParams.get("level") ?? 3), lang));
  const code = codeOf(request);
  if (!code) return reply({ error: "Send the code of the box in the header X-Device-Key." }, 401);
  try {
    const db = await getDb();
    return reply(await screenFor(db, await doctorOfBox(db, code), lang));
  } catch (error) {
    console.error("The alarm box got no answer:", error);
    return reply({ error: "unavailable" }, 503);
  }
});
