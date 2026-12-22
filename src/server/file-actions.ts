"use server";

// Doctor and patient actions. Arguments come from the browser, so each one is
// cleaned here; the right to touch a file is checked in patients.ts.
import type { ClockAction } from "@/lib/clock";
import { getDict, isLang } from "@/i18n";
import { validateProfile, type ProfileInput } from "@/lib/profile";
import { fill } from "@/i18n/format";
import { isSignal, MOODS, type Mood, type SignalKey } from "@/lib/signals";
import type { User } from "./accounts";
import { allowAttempt } from "./accounts";
import { getDb } from "./db";
import { acknowledge, pairBox, unpairBox, watchPatient } from "./device";
import * as patients from "./patients";
import { newSeed } from "./secrets";
import { currentUser } from "./session";

async function me(): Promise<User> {
  const user = await currentUser();
  if (!user) throw new Error("Not logged in");
  return user;
}

const text = (value: unknown) => (typeof value === "string" ? value : "");

function cleanProfile(input: ProfileInput): ProfileInput | null {
  const profile = {
    name: text(input?.name), age: Number(input?.age), city: text(input?.city), context: text(input?.context), history: text(input?.history),
  };
  return Object.keys(validateProfile(profile)).length === 0 ? profile : null;
}

export async function createPatient(input: ProfileInput, complication: boolean) {
  const profile = cleanProfile(input);
  const user = await me();
  if (!profile) return null;
  return patients.createFile(await getDb(), user, profile, { seed: newSeed(), complication: complication === true });
}

export async function savePatient(id: string, input: ProfileInput) {
  const profile = cleanProfile(input);
  const user = await me();
  return profile ? patients.updateFile(await getDb(), user, text(id), profile) : false;
}

export async function deletePatient(id: string) {
  const user = await me();
  return patients.deleteFile(await getDb(), user, text(id));
}

export async function createInvite(id: string) {
  const user = await me();
  return patients.inviteCode(await getDb(), user, text(id));
}

const CLOCK_ACTIONS = ["start", "pause", "restart", "seek"];

export async function setClock(id: string, action: ClockAction) {
  const user = await me();
  if (!CLOCK_ACTIONS.includes(action?.type)) return null;
  return patients.moveClock(await getDb(), user, text(id), action);
}

export async function send(id: string, message: string) {
  const user = await me();
  return patients.sendMessage(await getDb(), user, text(id), text(message));
}

export async function takeCare(id: string) {
  const user = await me();
  return patients.handleDanger(await getDb(), user, text(id));
}

/** The alarm box: link it, unlink it, choose its patients, answer it. */
export async function linkBox(code: string) {
  const user = await me();
  const db = await getDb();
  return (await allowAttempt(db, `box:${user.id}`, 10, 15)) && pairBox(db, user, text(code));
}

export async function unlinkBox() {
  await unpairBox(await getDb(), await me());
}

export async function watch(id: string, on: boolean) {
  const user = await me();
  return watchPatient(await getDb(), user, text(id), on === true);
}

export async function seen(alert: string) {
  const user = await me();
  return acknowledge(await getDb(), user, text(alert));
}

export async function tellFeeling(id: string, key: SignalKey, lang: string) {
  const user = await me();
  if (!isSignal(key)) return false;
  const { patient, context } = getDict(lang);
  const choices: Record<string, string> = { ...patient.feelings, ...patient.barriers, ...patient.activities };
  const words = MOODS.includes(key as Mood) ? fill(context.mood, { n: Number(key.slice(4)) }) : choices[key];
  return patients.sendSignal(await getDb(), user, text(id), key, words);
}

export async function letAiRead(id: string, allowed: boolean) {
  const user = await me();
  return patients.setAiReads(await getDb(), user, text(id), allowed === true);
}

export async function decide(id: string, decision: string, lang: string) {
  const user = await me();
  return patients.saveDecision(await getDb(), user, text(id), text(decision), isLang(lang) ? lang : "fr");
}

export async function removeReport(id: string) {
  const user = await me();
  return patients.deleteReport(await getDb(), user, text(id));
}

export async function saveReportText(id: string, body: string) {
  const user = await me();
  return patients.editReport(await getDb(), user, text(id), text(body));
}

export async function validateReport(id: string) {
  const user = await me();
  return patients.validateReport(await getDb(), user, text(id));
}
