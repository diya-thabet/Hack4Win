// What the alarm box shows. Its small screen has 16 characters per line and
// knows neither accents nor Arabic, so everything is ready to print.
import { fill, formatNumber, getDict, type Lang } from "../i18n";
import type { AlarmState, Level, Reason } from "./alarm";

export type Alarm = { on: boolean; state: AlarmState; level: Level; reason: Reason; alert: string; seenAt: string | null };
type Watched = { name: string; alarm: Alarm | null };

export const WIDTH = 16;
export const POLL_MS = 2000;

const LATIN: Record<string, string> = {
  ا: "a", أ: "a", إ: "i", آ: "a", ى: "a", ة: "a", ء: "", ؤ: "o", ئ: "e", ب: "b", ت: "t", ث: "th", ج: "j", ح: "h", خ: "kh", د: "d", ذ: "dh", ر: "r", ز: "z",
  س: "s", ش: "ch", ص: "s", ض: "d", ط: "t", ظ: "dh", ع: "a", غ: "gh", ف: "f", ق: "k", ك: "k", ل: "l", م: "m", ن: "n", ه: "h", و: "ou", ي: "i",
};

export function ascii(text: string) {
  const latin = [...text].map((letter) => LATIN[letter] ?? letter).join("");
  const plain = latin.replaceAll("œ", "oe").replace(/[’‘]/g, "'").normalize("NFD").replace(/[\u202f\u00a0]/g, " ").replace(/[^\x20-\x7e]/g, "");
  return plain.replace(/(^|\s)[a-z]/g, (start) => (latin === text ? start : start.toUpperCase())).trim();
}

const line = (text: string) => ascii(text).slice(0, WIDTH).trim();

function reasonText(reason: Reason, lang: Lang) {
  const t = getDict(lang);
  if (!reason) return "";
  if (reason === "message") return t.box.lcd.message;
  const { name, unit } = t.vitals[reason.key];
  const full = `${name} ${formatNumber(reason.value, lang)}`;
  return ascii(`${full} ${unit}`).length > WIDTH ? full : `${full} ${unit}`;
}

/** The whole answer to the box. `patients`: every file of its doctor. */
export function screenOf(patients: Watched[], asked: Lang) {
  const lang = asked === "en" ? "en" : "fr"; // no Arabic letters on this screen
  const { lcd } = getDict(lang).box;
  const watched = patients.filter(({ alarm }) => alarm?.on) as { name: string; alarm: Alarm }[];
  const rank = ({ alarm }: { alarm: Alarm }) => (alarm.state === "ringing" ? 10 : 0) + alarm.level;
  const [first] = [...watched].sort((a, b) => rank(b) - rank(a));
  const ringing = watched.filter(({ alarm }) => alarm.state === "ringing").length;

  if (!first || first.alarm.state === "calm")
    return answer("calm", { line1: "MedTwin AI", line2: watched.length ? fill(lcd.calm, { n: watched.length }) : lcd.nobody });

  const { state, level, reason, alert } = first.alarm;
  const label = lcd.levels[level - 1];
  const why = reasonText(reason, lang);
  return answer(state, {
    alert, level, waiting: Math.max(0, ringing - 1), name: ascii(first.name), label: ascii(label), reason: ascii(why),
    line1: first.name,
    line2: state === "seen" ? fill(lcd.seen, { n: level }) : `${label} ${level}/3`,
    line3: why,
    line4: ringing > 1 ? fill(lcd.others, { n: ringing - 1 }) : state === "ringing" ? lcd.press : "",
  });
}

type Fields = { alert?: string; level?: number; waiting?: number; name?: string; label?: string; reason?: string; line1: string; line2: string; line3?: string; line4?: string };

function answer(state: AlarmState | "unpaired", fields: Fields) {
  const { line1, line2, line3 = "", line4 = "", alert = "", level = 0, waiting = 0, name = "", label = "", reason = "" } = fields;
  return {
    state, ring: state === "ringing", alert, level, name, label, reason, waiting,
    line1: line(line1), line2: line(line2), line3: line(line3), line4: line(line4), poll: POLL_MS,
  };
}
export type Screen = ReturnType<typeof answer>;

/** No doctor has typed this box's code yet. */
export function unpairedScreen(lang: Lang) {
  const { lcd } = getDict(lang === "en" ? "en" : "fr").box;
  return answer("unpaired", { line1: lcd.unpaired1, line2: lcd.unpaired2 });
}

/** Invented answers, to build the box before anything else is ready. */
export function trialScreen(state: string, level: number, lang: Lang) {
  const alarm: Alarm = {
    on: true, state: state === "ringing" || state === "seen" ? state : "calm", level: level === 1 || level === 2 ? level : 3,
    reason: { key: "spo2", value: 84 }, alert: "test", seenAt: null,
  };
  return state === "unpaired" ? unpairedScreen(lang) : screenOf([{ name: "Patient Test", alarm }], lang);
}
