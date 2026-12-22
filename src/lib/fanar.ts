// Fanar (Qatar, QCRI): OpenAI-compatible API, strong in Arabic.
import { metrics } from "./metrics";

const URL = "https://api.fanar.qa/v1/chat/completions";
const MODEL = "Fanar";

export type ChatMessage = { role: "user" | "assistant"; content: string };

/** Null in demo mode, without a key, or when the call fails: callers have a text ready. */
export async function askFanar(messages: ChatMessage[], system: string, timeoutMs = 20000): Promise<string | null> {
  const key = process.env.FANAR_API_KEY;
  if (process.env.DEMO_MODE === "true" || !key) {
    metrics().aiSkipped.inc();
    return null;
  }
  const done = metrics().ai.startTimer();
  try {
    const response = await fetch(URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: MODEL, temperature: 0.3, messages: [{ role: "system", content: system }, ...messages] }),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (!response.ok) throw new Error(`Fanar answered ${response.status}`);
    const data = await response.json();
    done({ result: "answered" });
    return data.choices?.[0]?.message?.content?.trim() || null;
  } catch (error) {
    done({ result: "failed" });
    console.error("AI call failed, using a saved answer:", error);
    return null;
  }
}
