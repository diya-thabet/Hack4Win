// The assistant. Order matters: danger first (no AI), then Fanar with the
// patient's file, then a prepared answer so the screen never stays empty.
import { getDict, type Lang } from "../i18n";
import { savedAnswer } from "./demo";
import { isEmergency } from "./emergency";
import type { Facts } from "./facts";
import { askFanar, type ChatMessage } from "./fanar";
import { review } from "./guard";
import { LANGUAGE, rulesFor } from "./writing";

export type { ChatMessage };
export type Source = "live" | "saved" | "safety";
type Reader = "patient" | "doctor";

const READER: Record<Reader, string> = {
  patient:
    "Tu es l'assistant d'un patient suivi à domicile en Tunisie. Tu lui parles avec chaleur : reconnais d'abord ce qu'il ressent, puis explique avec des mots simples. " +
    "Ne le fais pas culpabiliser et ne l'effraie pas. S'il hésite à consulter, demande-lui ce qui le retient.",
  doctor: "Tu es l'assistant d'un médecin en Tunisie. Tu l'aides à lire le dossier d'un patient, à préparer ses questions et à expliquer les choses avec des mots simples.",
};

export function systemPrompt(lang: Lang, reader: Reader, facts?: Facts | null) {
  return (
    `${READER[reader]} Réponds toujours en ${LANGUAGE[lang]}, en quelques phrases ou une courte liste, sans titre. ` +
    "Tu informes et sensibilises : tu ne poses pas de diagnostic et tu ne modifies pas de traitement. " +
    "En cas de symptôme inquiétant, dis de contacter un médecin. " +
    "Pour une douleur à la poitrine, une difficulté à respirer, un malaise ou une confusion, " +
    "commence par dire d'appeler immédiatement le SAMU au 190. Ne cite aucun autre numéro d'urgence." +
    (facts ? `\n\nRéponds à partir du dossier ci-dessous et cite les mesures utiles. ${rulesFor(facts, lang)}` : "")
  );
}

// Answers arrive word by word: easier to follow than a block of text.
async function* typed(text: string): AsyncGenerator<string> {
  for (const word of text.split(" ")) {
    await new Promise((resolve) => setTimeout(resolve, 25));
    yield word + " ";
  }
}

type Asked = { messages: ChatMessage[]; lang: Lang; reader: Reader; facts?: Facts | null };

export async function answer({ messages, lang, reader, facts }: Asked): Promise<{ source: Source; words: AsyncGenerator<string> }> {
  const dict = getDict(lang);
  const question = messages[messages.length - 1].content;
  if (reader === "patient" && isEmergency(question)) return { source: "safety", words: typed(dict.chat.emergency) };
  const live = await askFanar(messages, systemPrompt(lang, reader, facts));
  const checked = live && review(live, { alerting: Boolean(facts && facts.alertAt !== null) }).text;
  return checked ? { source: "live", words: typed(checked) } : { source: "saved", words: typed(savedAnswer(question, lang, facts)) };
}
