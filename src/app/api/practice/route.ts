// A student answers a frightened patient. No login and nothing saved, so the
// question is fixed here and the number of AI calls is limited for everyone.
import { getDict } from "@/i18n";
import { levelOf, skillsIn } from "@/lib/empathy";
import { placeReply } from "@/lib/listening";
import { allowAttempt } from "@/server/accounts";
import { getDb } from "@/server/db";
import { timed } from "@/server/metrics";

export const maxDuration = 30;

export const POST = timed("practice", async (request) => {
  const body = await request.json().catch(() => null);
  const reply = typeof body?.reply === "string" ? body.reply.trim().slice(0, 300) : "";
  if (!reply) return Response.json({ error: 400 }, { status: 400 });
  let level = levelOf(reply);
  try {
    if (await allowAttempt(await getDb(), "practice", 20, 1)) level = await placeReply(getDict(String(body.lang)).training.listen.says, reply);
  } catch (error) {
    console.error("Practice uses the word rules only:", error);
  }
  return Response.json({ level, skills: skillsIn(reply) });
});
