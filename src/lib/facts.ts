// Everything the AI may know about a patient, computed by code: never the
// name or the city, and never what happens after the current hour.
import { fill, formatNumber, getDict, type Lang } from "../i18n";
import { drivers } from "./explain";
import { KEYS, type Key } from "./patient";
import { level } from "./reading";
import { BARRIERS, FEELINGS, latest, type Barrier, type Feeling, type Signal } from "./signals";
import type { Twin } from "./twin";

type Person = { name: string; age: number; context: string; history: string; signals: Signal[] };

export type Facts = {
  age: number;
  context: string;
  history: string;
  hour: number;
  alertAt: number | null;
  newsAt: number | null;
  news: number;
  changed: number;
  rows: { key: Key; now: number; usual: number; state: ReturnType<typeof level> }[];
  feeling: Signal<Feeling> | null;
  barrier: Signal<Barrier> | null;
  quotes: string[];
};

/** Removes the patient's name from free text. */
export function withoutName(text: string, name: string) {
  const parts = name.split(/[\s.]+/).filter((part) => part.length > 2);
  return parts.reduce((result, part) => result.replaceAll(new RegExp(part.replace(/[\\^$*+?()[\]{}|/]/g, "\\$&"), "giu"), "…"), text);
}

const happened = (at: number, hour: number) => (at >= 0 && at <= hour ? at : null);

export function factsOf(person: Person, twin: Twin, hour: number, patientMessages: string[] = []): Facts {
  const point = twin.points[hour];
  const clean = (text: string) => withoutName(text, person.name);
  return {
    age: person.age,
    context: clean(person.context),
    history: clean(person.history),
    hour,
    alertAt: happened(twin.firstAlert, hour),
    newsAt: happened(twin.firstNews, hour),
    news: point.news.total,
    changed: drivers(point, twin).length,
    rows: KEYS.map((key) => ({ key, now: point.vitals[key], usual: twin.stats[key].mean, state: level(point.z[key]) })),
    feeling: latest(person.signals, FEELINGS, hour),
    barrier: latest(person.signals, BARRIERS, hour),
    quotes: patientMessages.slice(-6).map(clean),
  };
}

/** One measurement in words: "Pouls : 80 /min (d'habitude 62)". */
export function rowText({ key, now, usual, state }: Facts["rows"][number], lang: Lang) {
  const t = getDict(lang);
  const { name, unit } = t.vitals[key];
  return `${name} : ${formatNumber(now, lang)} ${unit} (${fill(t.twin.usually, { n: formatNumber(usual, lang) })}), ${t.levels[state]}`;
}

export function situation(facts: Facts, lang: Lang) {
  const { facts: words } = getDict(lang);
  const alert = facts.alertAt === null ? words.noAlert : fill(words.alert, { n: facts.alertAt, count: facts.changed });
  const score = facts.newsAt === null ? fill(words.score, { n: facts.news }) : fill(words.scoreAlert, { n: facts.news, at: facts.newsAt });
  return `${alert} ${score}`;
}

export function saidText(facts: Facts, lang: Lang) {
  const t = getDict(lang);
  const feeling = facts.feeling ? fill(t.facts.said, { text: t.patient.feelings[facts.feeling.key], n: facts.feeling.hour }) : t.facts.saidNothing;
  return facts.barrier ? `${feeling} ${fill(t.silent.barrier, { text: t.patient.barriers[facts.barrier.key] })}` : feeling;
}

/** The whole file as plain text, for the AI. */
export function factsText(facts: Facts, lang: Lang) {
  const t = getDict(lang);
  const lines = [
    `${fill(t.common.years, { n: facts.age })}. ${t.file.context} : ${facts.context || "-"}. ${t.file.history} : ${facts.history || "-"}.`,
    `${t.twin.seekLabel} : ${facts.hour}.`,
    ...facts.rows.map((row) => `- ${rowText(row, lang)}`),
    situation(facts, lang),
    saidText(facts, lang),
  ];
  if (facts.quotes.length > 0) lines.push(`${t.facts.quotes} ${facts.quotes.map((quote) => `« ${quote.replace(/[«»\n]/g, " ")} »`).join(" ")}`);
  return lines.join("\n");
}
