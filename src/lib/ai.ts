import { demoAnswer } from "./demo";

// Fanar (Qatar, QCRI): OpenAI-compatible API.
const URL = "https://api.fanar.qa/v1/chat/completions";
const MODEL = "Fanar";
const SYSTEM_PROMPT =
  "Tu es l'assistant d'information d'un patient suivi à domicile. Réponds en français simple, en quelques phrases. " +
  "Tu informes et sensibilises : tu ne poses pas de diagnostic et tu ne modifies pas de traitement. " +
  "En cas de symptôme inquiétant, dis de contacter un médecin. " +
  "Le patient vit en Tunisie. Pour une douleur à la poitrine, une difficulté à respirer, un malaise ou une confusion, " +
  "commence par dire d'appeler immédiatement le SAMU au 190. Ne cite aucun autre numéro d'urgence.";
const TIMEOUT_MS = 10000;

export type Source = "live" | "saved";

// Saved answers arrive word by word so they look like a live reply.
async function* typed(text: string) {
  for (const word of text.split(" ")) {
    await new Promise((resolve) => setTimeout(resolve, 30));
    yield word + " ";
  }
}

async function askFanar(prompt: string): Promise<string | null> {
  const key = process.env.FANAR_API_KEY;
  if (process.env.DEMO_MODE === "true" || !key) return null;
  try {
    const response = await fetch(URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: prompt },
        ],
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!response.ok) throw new Error(`Fanar answered ${response.status}`);
    const data = await response.json();
    return data.choices?.[0]?.message?.content?.trim() || null;
  } catch (error) {
    console.error("AI call failed, using a saved answer:", error);
    return null;
  }
}

// onSource is called before the first words, so the screen can show which it is.
export async function* generate(prompt: string, onSource: (source: Source) => void): AsyncGenerator<string> {
  const live = await askFanar(prompt);
  onSource(live ? "live" : "saved");
  yield* typed(live ?? demoAnswer(prompt));
}
