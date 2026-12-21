import { isLang } from "@/i18n";
import { answer, type ChatMessage } from "@/lib/ai";
import { allowAttempt } from "@/server/accounts";
import { getDb } from "@/server/db";
import { currentUser } from "@/server/session";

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

export async function POST(request: Request) {
  const user = await currentUser().catch(() => null);
  if (!user) return new Response("Log in first.", { status: 401 });
  if (!(await allowAttempt(await getDb(), `chat:${user.id}`, 20, 1))) return new Response("Too many questions.", { status: 429 });

  const body = await request.json().catch(() => null);
  const messages = clean(body);
  if (!messages) return new Response(`Send a question of 1 to ${MAX_LENGTH} characters.`, { status: 400 });

  const { source, words } = await answer(messages, isLang(body.lang) ? body.lang : "fr", user.role);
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
  return new Response(stream, { headers: { "Content-Type": "text/plain; charset=utf-8", "X-Answer-Source": source } });
}
