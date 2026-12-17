import { generate, type Source } from "@/lib/ai";

export const maxDuration = 60;

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
  if (!prompt || prompt.length > 4000) {
    return new Response("Send a prompt of 1 to 4000 characters.", {
      status: 400,
    });
  }

  const encoder = new TextEncoder();
  let source: Source = "saved";
  const chunks = generate(prompt, (value) => (source = value));
  // Wait for the first words: only then do we know if the answer is live.
  let next: IteratorResult<string> | null = await chunks.next();
  const stream = new ReadableStream({
    async pull(controller) {
      const { value, done } = next ?? (await chunks.next());
      next = null;
      if (done) controller.close();
      else controller.enqueue(encoder.encode(value));
    },
    async cancel() {
      await chunks.return(undefined);
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Answer-Source": source,
    },
  });
}
