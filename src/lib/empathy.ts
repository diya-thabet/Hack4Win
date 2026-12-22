// Empathy in a conversation, with two published methods:
// - ECCS (Bylund and Makoul, 2002): each emotion a patient shows is an
//   opportunity, and the reply is placed on a scale from 0 to 6.
// - NURSE: five ways to answer an emotion (Name, Understand, Respect, Support,
//   Explore).
// These word rules are instant and work offline; the AI refines them.
import { plain } from "./emergency";

export const EMOTIONS = ["fear", "sadness", "anger", "burden", "cost", "progress"] as const;
export type Emotion = (typeof EMOTIONS)[number];

const FELT: Record<Emotion, RegExp> = {
  fear: /\b(peur|angoiss\w*|inquiet\w*|stresse\w*|anxieu\w*|crains|panique\w*|afraid|scared|worr(y|ied)|anxious|frightened|khayef|khayfa|5ayef|5ayfa|nkhaf|n5af)\b|اخاف|خايف|خائف|خوف|قلق/,
  sadness: /\b(triste|deprim\w*|pleure\w*|decourag\w*|desesper\w*|seul|seule|sad|lonely|alone|hopeless|crying)\b|حزين|وحيد|وحدي|مكتئب|ابكي/,
  anger: /en colere|\bmarre\b|\benerv\w*|injuste|\b(angry|fed up|unfair)\b|غاضب|زهقت|فديت/,
  burden: /derang|embeter|fardeau|\b(bother|burden)|ازعاج|ازعجك|عبء/,
  cost: /\b(cher|chere|coute\w*|argent|payer|costs?|expensive|afford|money|flous)\b|تكلف|غالي|فلوس/,
  progress: /(vais|sens|va) (beaucoup |bien )?mieux|soulage|\b(better|relieved|proud)\b|تحسن|مرتاح/,
};

export function emotionIn(text: string): Emotion | null {
  const clean = plain(text);
  return EMOTIONS.find((emotion) => FELT[emotion].test(clean)) ?? null;
}

export const SKILLS = ["name", "understand", "respect", "support", "explore"] as const;
export type Skill = (typeof SKILLS)[number];

const USED: Record<Skill, RegExp> = {
  name: /je (vois|sais|sens) (que|combien|a quel point)|desole|(doit etre|c est|est) (tres |vraiment )?(dur|difficile|penible)|(i can see|i know) (that|how|this)|\b(i am|i m) (so |very )?sorry|(sounds|must be|is) (really |very )?(hard|tough|difficult)|احس بك|اعرف ان|صعب|اسف|vous (semblez|avez l air|dites|sentez|ressentez|avez peur)|votre (peur|inquietude|tristesse|colere)|avoir peur|j entends|you (seem|sound|look|feel)|you are (worried|afraid|scared|sad|angry)|your (fear|worry|sadness|anger)|being afraid|i hear|تبدو|تشعر|خوفك|قلقك|الخوف|حزنك/,
  understand: /legitime|toutes les raisons|every reason|legitimate|comprends|comprehensible|(c est|est) (tout a fait )?normal|a votre place|understand|makes sense|is normal|natural to|anyone would|افهم|اتفهم|طبيعي|من حقك/,
  respect: /merci|courage|bravo|vous avez (raison|bien fait)|\bthank|brave|you did (well|right)|well done|شكرا|احسنت|شجاع|معك حق/,
  support: /a vos cotes|beside you|by your side|ensemble|(je|nous) (suis|sommes) la|avec vous|compter sur|derangez pas|d etre la|etape par etape|together|(i am|we are) here|with you|count on|not bothering|being here|step by step|معا|معك|بجانبك|لا تزعجني|خطوه بخطوه/,
  explore: /[?؟]/,
};

export function skillsIn(text: string): Skill[] {
  const clean = plain(text);
  return SKILLS.filter((skill) => USED[skill].test(clean));
}

/** ECCS: from this level, the reply counts as empathic. */
export const EMPATHIC = 3;
export const MAX_LEVEL = 6;

/** A careful guess of the ECCS level from the words alone. */
export function levelOf(reply: string) {
  const skills = new Set(skillsIn(reply));
  if (skills.has("understand")) return 5; // says the emotion is legitimate
  const acknowledges = skills.has("name") || skills.has("support");
  if (acknowledges) return skills.has("explore") ? 4 : 3;
  return skills.has("explore") ? 2 : 1;
}

type Said = { id: string; from: "doctor" | "patient"; text: string };
export type Moment = { id: string; emotion: Emotion; quote: string; reply: string | null; level: number | null };

/** What the doctor wrote after this message, before the patient wrote again. */
export function replyTo(messages: Said[], index: number): string | null {
  const start = messages.findIndex(({ from }, i) => i > index && from === "doctor");
  if (start < 0) return null;
  const end = messages.findIndex(({ from }, i) => i > start && from === "patient");
  return messages.slice(start, end < 0 ? undefined : end).map(({ text }) => text).join(" ");
}

export function momentsOf(messages: Said[]): Moment[] {
  return messages.flatMap(({ id, from, text }, i) => {
    const emotion = from === "patient" ? emotionIn(text) : null;
    if (!emotion) return [];
    const reply = replyTo(messages, i);
    return [{ id, emotion, quote: text, reply, level: reply === null ? null : levelOf(reply) }];
  });
}

/** The last emotion nobody has answered yet. */
export const waitingEmotion = (messages: Said[]) => momentsOf(messages).filter(({ reply }) => reply === null).at(-1) ?? null;

/** Calculated by code, never by the AI: the AI only places each reply on the scale. */
export function scoreOf(moments: Moment[]) {
  const levels = moments.flatMap(({ level }) => (level === null ? [] : [level]));
  const mean = levels.length === 0 ? null : levels.reduce((a, b) => a + b, 0) / levels.length;
  return { answered: levels.length, waiting: moments.length - levels.length, empathic: levels.filter((level) => level >= EMPATHIC).length, mean };
}
