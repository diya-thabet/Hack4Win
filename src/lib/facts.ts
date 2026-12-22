// Everything the AI may know about a patient, computed by code: never the
// name or the city, and never what happens after the current hour.
import { fill, formatNumber, getDict, type Lang } from "../i18n";
import { drivers } from "./explain";
import { KEYS, type Key } from "./patient";
import { level } from "./reading";
import { waitingEmotion, type Emotion } from "./empathy";
import { plain } from "./emergency";
import { ACTIVITIES, BARRIERS, FEELINGS, latest, LOW_MOOD, MOODS, type Activity, type Barrier, type Feeling, type Signal } from "./signals";
import type { Twin } from "./twin";

type Person = { name: string; age: number; context: string; history: string; signals: Signal[] };

export type Facts = {
  age: number;
  context: string;
  history: string;
  hour: number;
  alertAt: number | null;
  /** Measurements at a dangerous level that raised the alert at once. */
  danger: Key[];
  newsAt: number | null;
  news: number;
  changed: number;
  rows: { key: Key; now: number; usual: number; state: ReturnType<typeof level> }[];
  feeling: Signal<Feeling> | null;
  barrier: Signal<Barrier> | null;
  activity: Signal<Activity> | null;
  mood: number | null;
  /** An emotion the patient wrote that nobody has answered yet. */
  waiting: { emotion: Emotion; quote: string } | null;
  decisions: { hour: number; text: string }[];
  quotes: string[];
};

type Said = { id: string; from: "doctor" | "patient"; text: string };
type Around = { messages?: Said[]; decisions?: { hour: number; text: string }[] };

/** Removes the patient's name from free text. */
export function withoutName(text: string, name: string) {
  const parts = name.split(/[\s.]+/).filter((part) => part.length > 2);
  return parts.reduce((result, part) => result.replaceAll(new RegExp(part.replace(/[\\^$*+?()[\]{}|/]/g, "\\$&"), "giu"), "…"), text);
}

const happened = (at: number, hour: number) => (at >= 0 && at <= hour ? at : null);

export function factsOf(person: Person, twin: Twin, hour: number, { messages = [], decisions = [] }: Around = {}): Facts {
  const point = twin.points[hour];
  const clean = (text: string) => withoutName(text, person.name);
  const mood = latest(person.signals, MOODS, hour);
  const waiting = waitingEmotion(messages);
  return {
    age: person.age,
    context: clean(person.context),
    history: clean(person.history),
    hour,
    alertAt: happened(twin.firstAlert, hour),
    danger: happened(twin.firstAlert, hour) === null ? [] : twin.danger,
    newsAt: happened(twin.firstNews, hour),
    news: point.news.total,
    changed: drivers(point, twin).length,
    rows: KEYS.map((key) => ({ key, now: point.vitals[key], usual: twin.stats[key].mean, state: level(point.z[key]) })),
    feeling: latest(person.signals, FEELINGS, hour),
    barrier: latest(person.signals, BARRIERS, hour),
    activity: latest(person.signals, ACTIVITIES, hour),
    mood: mood && Number(mood.key.slice(4)),
    waiting: waiting && { emotion: waiting.emotion, quote: clean(waiting.quote) },
    decisions: decisions.filter((decision) => decision.hour <= hour).slice(-5).map((decision) => ({ ...decision, text: clean(decision.text) })),
    quotes: messages.filter(({ from }) => from === "patient").slice(-6).map(({ text }) => clean(text)),
  };
}

/** One measurement in words: "Pouls : 80 /min (d'habitude 62)". */
export function rowText({ key, now, usual, state }: Facts["rows"][number], lang: Lang) {
  const t = getDict(lang);
  const { name, unit } = t.vitals[key];
  return `${name} : ${formatNumber(now, lang)} ${unit} (${fill(t.twin.usually, { n: formatNumber(usual, lang) })}), ${t.levels[state]}`;
}

export const names = (keys: Key[], lang: Lang) => keys.map((key) => getDict(lang).vitals[key].name).join(getDict(lang).common.comma);

function alertText(facts: Facts, lang: Lang) {
  const words = getDict(lang).facts;
  if (facts.alertAt === null) return words.noAlert;
  return facts.danger.length > 0
    ? fill(words.danger, { n: facts.alertAt, what: names(facts.danger, lang) })
    : fill(words.alert, { n: facts.alertAt, count: facts.changed });
}

export function situation(facts: Facts, lang: Lang) {
  const { facts: words } = getDict(lang);
  const alert = alertText(facts, lang);
  const score = facts.newsAt === null ? fill(words.score, { n: facts.news }) : fill(words.scoreAlert, { n: facts.news, at: facts.newsAt });
  return `${alert} ${score}`;
}

export function saidText(facts: Facts, lang: Lang) {
  const t = getDict(lang);
  const feeling = facts.feeling ? fill(t.facts.said, { text: t.patient.feelings[facts.feeling.key], n: facts.feeling.hour }) : t.facts.saidNothing;
  return facts.barrier ? `${feeling} ${fill(t.silent.barrier, { text: t.patient.barriers[facts.barrier.key] })}` : feeling;
}

export const GROUPS = ["person", "body", "voice", "mind", "care"] as const;
export type Factor = { id: number; group: (typeof GROUPS)[number]; text: string };
export type Link = { text: string; from: number[] };

/**
 * The source of truth: every fact the AI receives has a number, so what it
 * writes can be traced back. Links between facts are found by code, not by AI.
 */
export function contextOf(facts: Facts, lang: Lang): { factors: Factor[]; links: Link[] } {
  const t = getDict(lang);
  const words = t.context;
  const factors: Factor[] = [];
  const add = (group: Factor["group"], text: string) => factors.push({ id: factors.length + 1, group, text }); // returns its number

  add("person", fill(t.common.years, { n: facts.age }));
  const context = add("person", `${t.file.context} : ${facts.context || "-"}`);
  const history = add("person", `${t.file.history} : ${facts.history || "-"}`);
  const rows = new Map(facts.rows.map((row) => [row.key, add("body", rowText(row, lang))]));
  const alert = add("body", alertText(facts, lang));
  add("body", facts.newsAt === null ? fill(t.facts.score, { n: facts.news }) : fill(t.facts.scoreAlert, { n: facts.news, at: facts.newsAt }));
  const feeling = add("voice", facts.feeling ? fill(t.facts.said, { text: t.patient.feelings[facts.feeling.key], n: facts.feeling.hour }) : t.facts.saidNothing);
  const barrier = facts.barrier && add("voice", fill(t.silent.barrier, { text: t.patient.barriers[facts.barrier.key] }));
  const activity = facts.activity && add("voice", fill(words.activity, { text: t.patient.activities[facts.activity.key] }));
  if (facts.quotes.length > 0) add("voice", `${t.facts.quotes} ${facts.quotes.map((quote) => `« ${quote.replace(/[«»\n]/g, " ")} »`).join(" ")}`);
  const mood = facts.mood === null ? null : add("mind", fill(words.mood, { n: facts.mood }));
  const waiting = facts.waiting && add("mind", fill(words.waiting, { emotion: t.listen.emotions[facts.waiting.emotion], text: facts.waiting.quote }));
  for (const { hour, text } of facts.decisions) add("care", fill(words.decided, { n: hour, text }));

  const links: Link[] = [];
  const link = (text: string, ...from: (number | null | undefined)[]) => links.push({ text, from: from.filter((id) => id != null) });
  const state = (key: Key) => facts.rows.find((row) => row.key === key)!.state;
  if (facts.alertAt !== null) {
    if (facts.feeling?.key === "well") link(words.links.silent, feeling, alert);
    if (barrier) link(words.links.delay, barrier, alert);
    const faster = (["hr", "rr"] as const).filter((key) => state(key) === "high").map((key) => rows.get(key));
    if (activity && facts.activity && (faster.length > 0 || facts.activity.key === "usual")) link(words.links[facts.activity.key], activity, ...faster, alert);
    if (/hypertens|ضغط/.test(plain(facts.history)) && state("sbp") === "low") link(words.links.pressure, history, rows.get("sbp"));
    if (/opera|surg|جراح|عملي/.test(plain(facts.context)) && state("temp") === "high") link(words.links.surgery, context, rows.get("temp"));
  }
  if (mood && facts.mood !== null && facts.mood >= LOW_MOOD) link(words.links.mood, mood, barrier);
  // Good news deserves a word too, but it does not come before the measurements.
  if (waiting && facts.waiting?.emotion !== "progress") link(words.links.waiting, waiting);
  return { factors, links };
}

/** The whole file as numbered text, for the AI. */
export function factsText(facts: Facts, lang: Lang) {
  const { factors, links } = contextOf(facts, lang);
  const { hourNow, linksTitle } = getDict(lang).context;
  return [
    fill(hourNow, { n: facts.hour }),
    ...factors.map(({ id, text }) => `[${id}] ${text}`),
    ...(links.length > 0 ? [linksTitle, ...links.map(({ text, from }) => `- ${text} ${from.map((id) => `[${id}]`).join("")}`)] : []),
  ].join("\n");
}

/** Keeps only citations that exist, and lists what each number refers to. */
export function withSources(text: string, facts: Facts, lang: Lang) {
  const { factors } = contextOf(facts, lang);
  const t = getDict(lang).context;
  const cited = new Set<number>();
  const clean = text
    .replace(/\(\s*((?:\[[\d\s,;]+\][\s,;]*)+)\)/g, "$1") // "([4])" becomes "[4]"
    .replace(/\[\s*(\d+(?:\s*[,;]\s*\d+)+)\s*\]/g, (_, list: string) => list.split(/[,;]/).map((id) => `[${id.trim()}]`).join(""))
    .replace(/\s*\[(\d+)\]/g, (_, id: string) => {
      if (!factors.some((factor) => factor.id === Number(id))) return "";
      cited.add(Number(id));
      return ` [${id}]`;
    });
  if (cited.size === 0) return `${clean}\n\n*${t.noSource}*`;
  const list = factors.filter(({ id }) => cited.has(id)).map(({ id, text: fact }) => `- **[${id}]** ${fact}`);
  return `${clean}\n\n**${fill(t.sources, { n: cited.size, total: factors.length })}**\n\n${list.join("\n")}`;
}
