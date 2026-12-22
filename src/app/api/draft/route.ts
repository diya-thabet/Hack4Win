// Prepares a message for the patient. The doctor edits and sends it.
import { writeDraft } from "@/lib/writing";
import { forDoctor } from "@/server/ai-request";
import { timed } from "@/server/metrics";

export const maxDuration = 60;

export const POST = timed("draft", (request) => forDoctor(request, ({ facts, lang }) => writeDraft(facts, lang)));
