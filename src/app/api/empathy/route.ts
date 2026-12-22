// Reads the conversation with a doctor's own patient. Nothing is stored: it is
// a mirror for the doctor, not a grade someone else could see.
import { withoutName } from "@/lib/facts";
import { listenTo } from "@/lib/listening";
import { forDoctor } from "@/server/ai-request";
import { findFile, listMessages } from "@/server/patients";
import { timed } from "@/server/metrics";

export const maxDuration = 60;

export const POST = timed("empathy", (request) =>
  forDoctor(request, async ({ db, doctor, id, lang }) => {
    const file = await findFile(db, doctor, id);
    const name = file?.name ?? "";
    const messages = (await listMessages(db, doctor, id)) ?? [];
    return listenTo(messages.map((message) => ({ ...message, text: withoutName(message.text, name) })), lang, file?.aiReads);
  }));
