"use server";

import { redirect } from "next/navigation";
import { getDict, isLang, type Lang } from "@/i18n";
import { validateAccount, type FieldError } from "@/lib/profile";
import { DEMO_PATIENTS } from "@/lib/roster";
import { allowAttempt, checkLogin, createSandboxUser, createUser, deleteUser, type Role } from "./accounts";
import { getDb } from "./db";
import { createFile, joinWithCode, sandboxNameForCode } from "./patients";
import { currentUser, signIn, signOut, visitorAddress } from "./session";

export type FormProblem = FieldError | "login" | "taken" | "tooMany" | "code" | "confirm" | "unavailable";
export type AuthState = {
  errors: { name?: FormProblem; email?: FormProblem; password?: FormProblem; form?: FormProblem };
  values: { name: string; email: string; role: Role; code: string };
};

const langOf = (value: unknown): Lang => (isLang(value) ? value : "fr");
const MINUTES = 15;

function read(form: FormData) {
  const text = (key: string) => String(form.get(key) ?? "").trim();
  const role: Role = text("role") === "patient" ? "patient" : "doctor";
  return {
    lang: langOf(form.get("lang")),
    password: String(form.get("password") ?? ""),
    values: { name: text("name"), email: text("email").slice(0, 300), role, code: text("code").slice(0, 40) },
  };
}

function unavailable(error: unknown): FormProblem {
  console.error("Database problem:", error);
  return "unavailable";
}

async function tryLogin(email: string, password: string) {
  const db = await getDb();
  const from = await visitorAddress();
  const allowed =
    (await allowAttempt(db, `login:${from}`, 100, MINUTES)) &&
    (await allowAttempt(db, `login:${from}:${email.toLowerCase()}`, 10, MINUTES));
  if (!allowed) return "tooMany" as const;
  const user = password.length <= 200 ? await checkLogin(db, email, password) : null;
  if (!user) return "login" as const;
  await signIn(user);
  return user;
}

export async function login(_: AuthState, form: FormData): Promise<AuthState> {
  const { lang, password, values } = read(form);
  const result = await tryLogin(values.email, password).catch(unavailable);
  if (typeof result === "string") return { errors: { form: result }, values };
  redirect(`/${lang}/${result.role}`);
}

async function trySignup(values: AuthState["values"], password: string) {
  const db = await getDb();
  if (!(await allowAttempt(db, `signup:${await visitorAddress()}`, 40, MINUTES))) return "tooMany" as const;
  const user = await createUser(db, { ...values, password });
  if (!user) return "taken" as const;
  await signIn(user);
  // A wrong code is not lost: the patient's first screen asks for it again.
  if (user.role === "patient" && values.code) await joinWithCode(db, user, values.code);
  return user;
}

export async function signup(_: AuthState, form: FormData): Promise<AuthState> {
  const { lang, password, values } = read(form);
  const errors = validateAccount({ ...values, password });
  if (Object.keys(errors).length > 0) return { errors, values };
  const result = await trySignup(values, password).catch(unavailable);
  if (typeof result === "string") return { errors: { form: result }, values };
  redirect(`/${lang}/${result.role}`);
}

export async function logout() {
  await signOut();
}

/** A private copy of the demo for each visitor, with its own three patients. */
export async function startDemo(form: FormData) {
  const lang = langOf(form.get("lang"));
  // Back to a demo already open: its patient's phone stays connected.
  const current = await currentUser();
  if (current?.sandbox && current.role === "doctor") redirect(`/${lang}/doctor`);
  const db = await getDb();
  if (!(await allowAttempt(db, `demo:${await visitorAddress()}`, 100, MINUTES))) redirect(`/${lang}/login`);
  const words = getDict(lang).demoPatients;
  const doctor = await createSandboxUser(db, words.doctor, "doctor");
  for (const { id, age, scenario } of DEMO_PATIENTS) await createFile(db, doctor, { ...words[id], age }, scenario);
  await signIn(doctor);
  redirect(`/${lang}/doctor`);
}

export async function openDemoLink(form: FormData) {
  const lang = langOf(form.get("lang"));
  const code = String(form.get("code") ?? "").slice(0, 40);
  const db = await getDb();
  const name = await sandboxNameForCode(db, code);
  if (!name) redirect(`/${lang}/join/${encodeURIComponent(code)}`);
  const patient = await createSandboxUser(db, name, "patient");
  await joinWithCode(db, patient, code);
  await signIn(patient);
  redirect(`/${lang}/patient`);
}

export async function join(code: string): Promise<FormProblem | null> {
  const user = await currentUser();
  if (!user) return "code";
  const db = await getDb();
  if (!(await allowAttempt(db, `join:${user.id}`, 10, MINUTES))) return "tooMany";
  return (await joinWithCode(db, user, String(code).slice(0, 40))) ? null : "code";
}

export async function deleteAccount(password: string): Promise<FormProblem | null> {
  const user = await currentUser();
  if (!user) return null;
  const db = await getDb();
  if (!user.sandbox) {
    if (!(await allowAttempt(db, `delete:${user.id}`, 10, MINUTES))) return "tooMany";
    if (!(await checkLogin(db, user.email, String(password).slice(0, 200)))) return "confirm";
  }
  await deleteUser(db, user);
  await signOut();
  return null;
}
