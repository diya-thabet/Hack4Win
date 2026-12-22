import { isLang } from "@/i18n";
import { answer, type ChatMessage } from "@/lib/ai";
import { allowAttempt } from "@/server/accounts";
import { getDb } from "@/server/db";
import { listFiles, readFacts, sendMessage } from "@/server/patients";
import { currentUser } from "@/server/session";
import { withoutName } from "@/lib/facts";
import { timed } from "@/server/metrics";

export const maxDuration = 60;

const MAX_LENGTH = 1000;
const HISTORY = 8;

function clean(body: unknown): ChatMessage[] | null {
  const list = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(list) || list.length === 0) return null;
  const messages = list.slice(-HISTORY).map((message) => ({
    role: message?.role === "assistant" ? ("assistant" as const) : ("user" as const),
    content: typeof message?.content === "string" ? message.content.trim().slice(0, 4000) : "",
  }));
  const last = messages[messages.length - 1];
  return last.role === "user" && last.content && last.content.length <= MAX_LENGTH ? messages : null;
}

export const POST = timed("chat", async (request) => {
  const user = await currentUser().catch(() => null);
  if (!user) return new Response("Log in first.", { status: 401 });
  if (!(await allowAttempt(await getDb(), `chat:${user.id}`, 20, 1))) return new Response("Too many questions.", { status: 429 });

  const body = await request.json().catch(() => null);
  const messages = clean(body);
  if (!messages) return new Response(`Send a question of 1 to ${MAX_LENGTH} characters.`, { status: 400 });

  // The browser only names a patient; what is read about them is checked here.
  const db = await getDb();
  const files = await listFiles(db, user);
  const file = user.role === "patient" ? files[0] : files.find(({ id }) => id === body.patient);
  if (user.role === "doctor" && body.patient && !file) return new Response("Not found.", { status: 404 });
  const facts = file ? await readFacts(db, user, file.id) : null;
  const names = files.map(({ name }) => name);
  const safe = messages.map((message) => ({ ...message, content: names.reduce(withoutName, message.content) }));

  const { source, words } = await answer({ messages: safe, lang: isLang(body.lang) ? body.lang : "fr", reader: user.role, facts });
  // A danger said to a machine must reach a human.
  const told = source === "safety" && file ? await sendMessage(db, user, file.id, messages[messages.length - 1].content, true).catch(() => false) : false;
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async pull(controller) {
      const { value, done } = await words.next();
      if (done) controller.close();
      else controller.enqueue(encoder.encode(value));
    },
    async cancel() {
      await words.return(undefined);
    },
  });
  return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8", "X-Answer-Source": source, ...(told && { "X-Doctor-Told": "yes" }) } });
});
