// The assistant. Order matters: danger first (no AI), then Fanar, then a saved
// answer so the screen never stays empty.
import { getDict, type Lang } from "../i18n";
import { savedAnswer } from "./demo";
import { isEmergency } from "./emergency";

// Fanar (Qatar, QCRI): OpenAI-compatible API, strong in Arabic.
const URL = "https://api.fanar.qa/v1/chat/completions";
const MODEL = "Fanar";
const TIMEOUT_MS = 10000;

export type ChatMessage = { role: "user" | "assistant"; content: string };
export type Source = "live" | "saved" | "safety";
type Reader = "patient" | "doctor";

const LANGUAGE: Record<Lang, string> = { fr: "français", en: "anglais", ar: "arabe standard simple" };
const READER: Record<Reader, string> = {
  patient: "Tu es l'assistant d'information d'un patient suivi à domicile en Tunisie.",
  doctor: "Tu aides un médecin en Tunisie à expliquer des notions médicales à ses patients avec des mots simples.",
};

export function systemPrompt(lang: Lang, reader: Reader) {
  return (
    `${READER[reader]} Réponds toujours en ${LANGUAGE[lang]}, avec des mots simples, en quelques phrases, sans mise en forme. ` +
    "Tu informes et sensibilises : tu ne poses pas de diagnostic et tu ne modifies pas de traitement. " +
    "En cas de symptôme inquiétant, dis de contacter un médecin. " +
    "Pour une douleur à la poitrine, une difficulté à respirer, un malaise ou une confusion, " +
    "commence par dire d'appeler immédiatement le SAMU au 190. Ne cite aucun autre numéro d'urgence."
  );
}

async function askFanar(messages: ChatMessage[], system: string): Promise<string | null> {
  const key = process.env.FANAR_API_KEY;
  if (process.env.DEMO_MODE === "true" || !key) return null;
  try {
    const response = await fetch(URL, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: MODEL, messages: [{ role: "system", content: system }, ...messages] }),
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

// Answers arrive word by word: easier to follow than a block of text.
async function* typed(text: string): AsyncGenerator<string> {
  for (const word of text.split(" ")) {
    await new Promise((resolve) => setTimeout(resolve, 25));
    yield word + " ";
  }
}

export async function answer(messages: ChatMessage[], lang: Lang, reader: Reader): Promise<{ source: Source; words: AsyncGenerator<string> }> {
  const dict = getDict(lang);
  const question = messages[messages.length - 1].content;
  if (reader === "patient" && isEmergency(question)) return { source: "safety", words: typed(dict.chat.emergency) };
  const live = await askFanar(messages, systemPrompt(lang, reader));
  return { source: live ? "live" : "saved", words: typed(live ?? savedAnswer(question, dict)) };
}
