import Anthropic from "@anthropic-ai/sdk";
import { demoAnswer } from "./demo";

// Change these two on hackathon night to match the idea.
const MODEL = "claude-opus-5-5";
const SYSTEM_PROMPT =
  "You are the assistant inside a hackathon demo. Answer in the user's language, in short, clear sentences.";

// How long to wait for the first words before showing a saved answer.
// TODO (team): choose this value. Short = the demo never feels stuck, but a
// real answer may be thrown away. Long = more real answers, more awkward silence.
// The model thinks before its first words, so leave room for that.
const FIRST_WORDS_TIMEOUT_MS = 8000;

export type Source = "live" | "saved";

// Saved answers arrive word by word so they look like a live reply.
async function* typed(text: string) {
  for (const word of text.split(" ")) {
    await new Promise((resolve) => setTimeout(resolve, 40));
    yield word + " ";
  }
}

// onSource is called before the first words, so the screen can show which it is.
export async function* generate(
  prompt: string,
  onSource: (source: Source) => void,
): AsyncGenerator<string> {
  function saved() {
    onSource("saved");
    return typed(demoAnswer(prompt));
  }

  if (process.env.DEMO_MODE === "true") {
    yield* saved();
    return;
  }

  const abort = new AbortController();
  const timer = setTimeout(() => abort.abort(), FIRST_WORDS_TIMEOUT_MS);
  let started = false;

  try {
    const client = new Anthropic();
    const stream = client.beta.messages.stream(
      {
        model: MODEL,
        max_tokens: 16000,
        system: SYSTEM_PROMPT,
        messages: [{ role: "user", content: prompt }],
        output_config: { effort: "low" }, // fastest replies for a live demo
        // If a safety filter refuses, the API retries on another model.
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
      },
      { signal: abort.signal },
    );

    for await (const event of stream) {
      if (
        event.type === "content_block_delta" &&
        event.delta.type === "text_delta"
      ) {
        clearTimeout(timer);
        if (!started) onSource("live");
        started = true;
        yield event.delta.text;
      }
    }
    if (!started) yield* saved();
  } catch (error) {
    console.error("AI call failed, using a saved answer:", error);
    if (!started) yield* saved();
  } finally {
    clearTimeout(timer);
  }
}
