// Patient files. Every function takes the user and only touches files that
// belong to them: the check is in the query itself.
import { changeClock, readClock, type Clock, type ClockAction } from "../lib/clock";
import { contextOf, factsOf, type Factor, type Facts } from "../lib/facts";
import type { Lang } from "../i18n";
import type { Scenario } from "../lib/patient";
import type { Seen } from "../lib/alarm";
import type { ProfileInput } from "../lib/profile";
import { isEmergency } from "../lib/emergency";
import type { Signal } from "../lib/signals";
import { buildTwin, type Twin } from "../lib/twin";
import type { Role, User } from "./accounts";
import type { Db } from "./db";
import { hashCode, newCode } from "./secrets";

export type PatientFile = ProfileInput & { id: string; scenario: Scenario; clock: Clock; joined: boolean; unread: number; last: string | null; signals: Signal[]; /** The patient lets the AI read their messages. */ aiReads: boolean; /** Words of danger from the patient that no doctor has taken care of yet. */ danger: { text: string; at: string } | null; /** For the doctor only: is the alarm box on for this patient, and what was already seen. */ seen: (Seen & { on: boolean; at: string | null }) | null };
export type Message = { id: string; from: Role; text: string; at: string };

type Row = ProfileInput & {
  id: string;
  scenario: Scenario;
  clock_base: number;
  clock_started: string | number | null;
  joined: boolean;
  unread: number;
  last: string | null;
  signals: Signal[] | null;
  aiReads: boolean;
  danger: PatientFile["danger"];
  seen: PatientFile["seen"];
};

const MINE: Record<Role, string> = { doctor: "patients.doctor_id = $1", patient: "patients.user_id = $1" };

function toFile({ clock_base, clock_started, ...row }: Row): PatientFile {
  return { ...row, signals: row.signals ?? [], clock: { base: clock_base, startedAt: clock_started === null ? null : Number(clock_started) } };
}

const select = (role: Role) => `
  select id, name, age, city, context, history, scenario, clock_base, clock_started, user_id is not null as joined, ai_reads as "aiReads",
    (select count(*)::int from messages m where m.patient_id = patients.id and m.read_at is null and m.sender <> '${role}') as unread,
    (select text from messages m where m.patient_id = patients.id order by m.id desc limit 1) as last,
    (select json_agg(json_build_object('key', signal, 'hour', hour) order by id desc)
     from (select id, signal, hour from messages m where m.patient_id = patients.id and signal is not null order by id desc limit 20) said) as signals,
    (select json_build_object('text', text, 'at', created_at) from messages m
     where m.patient_id = patients.id and m.danger and m.handled_at is null order by id desc limit 1) as danger,
    ${role === "doctor" ? "json_build_object('on', alarm, 'level', alarm_level, 'said', alarm_said, 'at', alarm_at)" : "null"} as seen
  from patients where ${MINE[role]}`;

// Building a twin takes a few milliseconds; a list of patients adds up.
const twins = new Map<string, Twin>();
export function twinOf(scenario: Scenario): Twin {
  const key = JSON.stringify(scenario);
  let twin = twins.get(key);
  if (!twin) {
    if (twins.size > 300) twins.clear();
    twin = buildTwin(scenario);
    twins.set(key, twin);
  }
  return twin;
}

export async function listFiles(db: Db, user: User) {
  return (await db.query<Row>(`${select(user.role)} order by created_at, name`, [user.id])).map(toFile);
}

const UUID = /^[0-9a-f-]{36}$/i;

export async function findFile(db: Db, user: User, id: string): Promise<PatientFile | null> {
  if (!UUID.test(id)) return null;
  const [row] = await db.query<Row>(`${select(user.role)} and id = $2`, [user.id, id]);
  return row ? toFile(row) : null;
}

export async function createFile(db: Db, doctor: User, profile: ProfileInput, scenario: Scenario) {
  if (doctor.role !== "doctor") return null;
  const [row] = await db.query<{ id: string }>(
    `insert into patients (doctor_id, name, age, city, context, history, scenario)
     values ($1, $2, $3, $4, $5, $6, $7) returning id`,
    [doctor.id, profile.name.trim(), profile.age, profile.city, profile.context, profile.history, JSON.stringify(scenario)],
  );
  return row.id;
}

export async function updateFile(db: Db, doctor: User, id: string, profile: ProfileInput) {
  const file = await ownedByDoctor(db, doctor, id);
  if (!file) return false;
  await db.query("update patients set name = $2, age = $3, city = $4, context = $5, history = $6 where id = $1", [
    id, profile.name.trim(), profile.age, profile.city, profile.context, profile.history,
  ]);
  return true;
}

export async function deleteFile(db: Db, doctor: User, id: string) {
  if (!(await ownedByDoctor(db, doctor, id))) return false;
  await db.query("delete from patients where id = $1", [id]);
  return true;
}

async function ownedByDoctor(db: Db, user: User, id: string) {
  return user.role === "doctor" ? findFile(db, user, id) : null;
}

/** A new code replaces the previous one. Null once the patient has joined. */
export async function inviteCode(db: Db, doctor: User, id: string) {
  const file = await ownedByDoctor(db, doctor, id);
  if (!file || file.joined) return null;
  const code = newCode();
  await db.query("update patients set invite_hash = $2 where id = $1", [id, hashCode(code)]);
  return code;
}

/** Links a patient account to the file. A code works only once. */
export async function joinWithCode(db: Db, patient: User, code: string) {
  if (patient.role !== "patient") return false;
  const rows = await db.query(
    `update patients set user_id = $1, invite_hash = null
     where invite_hash = $2 and user_id is null
       and not exists (select 1 from patients mine where mine.user_id = $1) returning id`,
    [patient.id, hashCode(code)],
  );
  return rows.length === 1;
}

/** Who a demo code is for. Only files of a demo doctor can be opened this way. */
export async function sandboxNameForCode(db: Db, code: string) {
  const [row] = await db.query<{ name: string }>(
    `select patients.name from patients join users on users.id = patients.doctor_id
     where invite_hash = $1 and patients.user_id is null and users.sandbox`,
    [hashCode(code)],
  );
  return row?.name ?? null;
}

export async function moveClock(db: Db, doctor: User, id: string, action: ClockAction, now = Date.now()) {
  const file = await ownedByDoctor(db, doctor, id);
  if (!file) return null;
  const clock = changeClock(file.clock, action, now, twinOf(file.scenario).firstAlert);
  await db.query("update patients set clock_base = $2, clock_started = $3 where id = $1", [id, clock.base, clock.startedAt]);
  // What was said about the previous run no longer describes the patient.
  if (action.type === "restart") {
    await db.query("update patients set alarm_level = 0, alarm_at = null where id = $1", [id]);
    await db.query("update messages set signal = null where patient_id = $1", [id]);
    await db.query("update decisions set past = true where patient_id = $1", [id]); // kept, but no longer current
  }
  return clock;
}

export async function listMessages(db: Db, user: User, id: string): Promise<Message[] | null> {
  if (!(await findFile(db, user, id))) return null;
  const rows = await db.query<{ id: string | number; sender: Role; text: string; created_at: Date }>(
    "select id, sender, text, created_at from (select * from messages where patient_id = $1 order by id desc limit 100) latest order by id",
    [id],
  );
  return rows.map((row) => ({ id: String(row.id), from: row.sender, text: row.text, at: new Date(row.created_at).toISOString() }));
}

/** `danger` puts the message at the top of the doctor's screen until they take care of it. */
export async function sendMessage(db: Db, user: User, id: string, text: string, danger = isEmergency(text)) {
  const clean = text.trim().slice(0, 500);
  if (!clean || !(await findFile(db, user, id))) return false;
  await db.query("insert into messages (patient_id, sender, text, danger) values ($1, $2, $3, $4)", [id, user.role, clean, user.role === "patient" && danger]);
  return true;
}

/** The doctor says "I am taking care of it". */
export async function handleDanger(db: Db, doctor: User, id: string) {
  if (!(await ownedByDoctor(db, doctor, id))) return false;
  await db.query("update messages set handled_at = now() where patient_id = $1 and danger and handled_at is null", [id]);
  return true;
}

export async function markRead(db: Db, user: User, id: string) {
  if (!(await findFile(db, user, id))) return;
  await db.query("update messages set read_at = now() where patient_id = $1 and sender <> $2 and read_at is null", [id, user.role]);
}

export const hourOf = (file: PatientFile) => readClock(file.clock, Date.now(), twinOf(file.scenario).firstAlert).hour;

/** How the patient feels, in one tap: a message the twin can be compared with. */
export async function sendSignal(db: Db, patient: User, id: string, key: Signal["key"], text: string) {
  const file = patient.role === "patient" ? await findFile(db, patient, id) : null;
  if (!file) return false;
  await db.query("insert into messages (patient_id, sender, text, signal, hour, danger) values ($1, 'patient', $2, $3, $4, $5)", [id, text.slice(0, 500), key, hourOf(file), isEmergency(text)]);
  return true;
}

/** Only the patient decides whether the AI reads what they write. */
export async function setAiReads(db: Db, patient: User, id: string, allowed: boolean) {
  if (patient.role !== "patient" || !(await findFile(db, patient, id))) return false;
  await db.query("update patients set ai_reads = $2 where id = $1", [id, allowed]);
  return true;
}

/** What the AI may read about this patient, now. Null if the user may not. */
export async function readFacts(db: Db, user: User, id: string): Promise<Facts | null> {
  const file = await findFile(db, user, id);
  if (!file) return null;
  const messages = file.aiReads ? ((await listMessages(db, user, id)) ?? []) : [];
  // Decisions are the doctor's notes: never given to a patient's assistant.
  const decisions = (await listDecisions(db, user, id)) ?? [];
  return factsOf(file, twinOf(file.scenario), hourOf(file), { messages, decisions });
}

/** What the doctor decided, with the facts known at that moment. */
export type Decision = { id: string; hour: number; text: string; facts: Factor[]; at: string };

export async function listDecisions(db: Db, doctor: User, id: string): Promise<Decision[] | null> {
  if (!(await ownedByDoctor(db, doctor, id))) return null;
  const rows = await db.query<Omit<Decision, "at"> & { created_at: Date }>(
    "select id, hour, text, facts, created_at from decisions where patient_id = $1 and not past order by created_at",
    [id],
  );
  return rows.map(({ created_at, ...row }) => ({ ...row, at: new Date(created_at).toISOString() }));
}

export async function saveDecision(db: Db, doctor: User, id: string, text: string, lang: Lang) {
  const clean = text.trim().slice(0, 300);
  const facts = clean && (await ownedByDoctor(db, doctor, id)) ? await readFacts(db, doctor, id) : null;
  if (!facts) return false;
  await db.query("insert into decisions (patient_id, hour, text, facts) values ($1, $2, $3, $4)", [id, facts.hour, clean, JSON.stringify(contextOf(facts, lang).factors)]);
  return true;
}

/** Written with the AI, but only a doctor can make it final: `validated`. */
export type Report = { id: string; hour: number; body: string; source: "live" | "saved"; removed: number; at: string; validated: string | null };
type ReportRow = Omit<Report, "at" | "validated"> & { created_at: Date; validated_at: Date | null };
const REPORT = "reports.id, reports.hour, reports.body, reports.source, reports.removed, reports.created_at, reports.validated_at";
const REPORT_LENGTH = 12000;

const toReport = ({ created_at, validated_at, ...row }: ReportRow): Report => ({
  ...row,
  at: new Date(created_at).toISOString(),
  validated: validated_at && new Date(validated_at).toISOString(),
});

export async function listReports(db: Db, doctor: User, id: string): Promise<Report[] | null> {
  if (!(await ownedByDoctor(db, doctor, id))) return null;
  return (await db.query<ReportRow>(`select ${REPORT} from reports where patient_id = $1 order by created_at desc limit 50`, [id])).map(toReport);
}

export async function saveReport(db: Db, doctor: User, id: string, report: Pick<Report, "hour" | "body" | "source" | "removed">, lang: string) {
  if (!(await ownedByDoctor(db, doctor, id))) return null;
  const [row] = await db.query<ReportRow>(
    `insert into reports (patient_id, lang, hour, body, source, removed) values ($1, $2, $3, $4, $5, $6) returning ${REPORT}`,
    [id, lang, report.hour, report.body, report.source, report.removed],
  );
  return toReport(row);
}

/** Only the patient's own doctor, and only while the report is a draft. */
const MY_DRAFT = "reports.id = $1 and reports.validated_at is null and patients.id = reports.patient_id and patients.doctor_id = $2";
const mayEdit = (user: User, reportId: string) => user.role === "doctor" && UUID.test(reportId);

export async function editReport(db: Db, doctor: User, reportId: string, body: string) {
  const text = body.trim();
  if (!mayEdit(doctor, reportId) || !text || text.length > REPORT_LENGTH) return false;
  return (await db.query(`update reports set body = $3 from patients where ${MY_DRAFT} returning reports.id`, [reportId, doctor.id, text])).length === 1;
}

/** The doctor has read it: from now on it can no longer change or be deleted. */
export async function validateReport(db: Db, doctor: User, reportId: string) {
  if (!mayEdit(doctor, reportId)) return false;
  return (await db.query(`update reports set validated_at = now() from patients where ${MY_DRAFT} returning reports.id`, [reportId, doctor.id])).length === 1;
}

export async function deleteReport(db: Db, doctor: User, reportId: string) {
  if (!mayEdit(doctor, reportId)) return false;
  return (await db.query(`delete from reports using patients where ${MY_DRAFT} returning reports.id`, [reportId, doctor.id])).length === 1;
}
