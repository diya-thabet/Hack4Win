// Patient files. Every function takes the user and only touches files that
// belong to them: the check is in the query itself.
import { changeClock, type Clock, type ClockAction } from "../lib/clock";
import type { Scenario } from "../lib/patient";
import type { ProfileInput } from "../lib/profile";
import { buildTwin, type Twin } from "../lib/twin";
import type { Role, User } from "./accounts";
import type { Db } from "./db";
import { hashCode, newCode } from "./secrets";

export type PatientFile = ProfileInput & { id: string; scenario: Scenario; clock: Clock; joined: boolean; unread: number; last: string | null };
export type Message = { id: string; from: Role; text: string; at: string };

type Row = ProfileInput & {
  id: string;
  scenario: Scenario;
  clock_base: number;
  clock_started: string | number | null;
  joined: boolean;
  unread: number;
  last: string | null;
};

const MINE: Record<Role, string> = { doctor: "patients.doctor_id = $1", patient: "patients.user_id = $1" };

function toFile({ clock_base, clock_started, ...row }: Row): PatientFile {
  return { ...row, clock: { base: clock_base, startedAt: clock_started === null ? null : Number(clock_started) } };
}

const select = (role: Role) => `
  select id, name, age, city, context, history, scenario, clock_base, clock_started, user_id is not null as joined,
    (select count(*)::int from messages m where m.patient_id = patients.id and m.read_at is null and m.sender <> '${role}') as unread,
    (select text from messages m where m.patient_id = patients.id order by m.id desc limit 1) as last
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

export async function sendMessage(db: Db, user: User, id: string, text: string) {
  const clean = text.trim().slice(0, 500);
  if (!clean || !(await findFile(db, user, id))) return false;
  await db.query("insert into messages (patient_id, sender, text) values ($1, $2, $3)", [id, user.role, clean]);
  return true;
}

export async function markRead(db: Db, user: User, id: string) {
  if (!(await findFile(db, user, id))) return;
  await db.query("update messages set read_at = now() where patient_id = $1 and sender <> $2 and read_at is null", [id, user.role]);
}
