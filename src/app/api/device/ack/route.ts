// The button of the alarm box. Answers with the new screen, so that the sound
// stops, or moves to the next patient, without waiting for the next question.
import { trialScreen } from "@/lib/box";
import { getDb } from "@/server/db";
import { acknowledge, doctorOfBox } from "@/server/device";
import { codeOf, langOf, reply, screenFor } from "../answer";
import { timed } from "@/server/metrics";

export const POST = timed("device/ack", async (request) => {
  const body = await request.json().catch(() => null);
  const lang = langOf(request);
  if (body?.alert === "test") return reply(trialScreen("seen", 3, lang));
  const code = codeOf(request);
  if (!code) return reply({ error: "Send the code of the box in the header X-Device-Key." }, 401);
  try {
    const db = await getDb();
    const doctor = await doctorOfBox(db, code);
    if (!doctor) return reply({ error: "This box is not linked to a doctor." }, 403);
    if (!(await acknowledge(db, doctor, body?.alert))) return reply({ error: "Send back the field alert, unchanged." }, 400);
    return reply(await screenFor(db, doctor, lang));
  } catch (error) {
    console.error("The button of the alarm box failed:", error);
    return reply({ error: "unavailable" }, 503);
  }
});
