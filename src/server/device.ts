// The alarm box (ESP8266). It has its own code; the doctor who types that code
// owns it, and it then speaks only about patients this doctor chose.
import { alarmState, alertCode, readAlertCode, severity } from "../lib/alarm";
import type { Alarm } from "../lib/box";
import type { User } from "./accounts";
import type { Db } from "./db";
import { findFile, hourOf, listFiles, twinOf, type PatientFile } from "./patients";
import { hashCode } from "./secrets";

const CODE_LENGTH = 10; // letters and digits; shorter could be guessed

const letters = (code: string) => code.replace(/[^a-z0-9]/gi, "");

/** What the box must do about this patient, now. */
export function alarmOf(file: PatientFile): Alarm | null {
  if (!file.seen) return null; // a patient's own view
  const said = file.danger ? new Date(file.danger.at).getTime() : 0;
  const { level, reason } = severity(twinOf(file.scenario), hourOf(file), file.danger !== null);
  const state = alarmState(level, said, file.seen);
  return { on: file.seen.on, state, level, reason, alert: alertCode(file.id, level, said), seenAt: state === "seen" ? file.seen.at : null };
}

export async function pairBox(db: Db, doctor: User, code: string) {
  if (doctor.role !== "doctor" || letters(code).length < CODE_LENGTH || code.length > 40) return false;
  await unpairBox(db, doctor); // one box for each doctor
  await db.query(
    `insert into boxes (code_hash, doctor_id) values ($1, $2)
     on conflict (code_hash) do update set doctor_id = $2, seen_at = null`,
    [hashCode(code), doctor.id],
  );
  return true;
}

export async function unpairBox(db: Db, doctor: User) {
  await db.query("delete from boxes where doctor_id = $1", [doctor.id]);
}

/** When the doctor's box last asked for news. Null without a box. */
export async function boxOf(db: Db, doctor: User) {
  const [box] = await db.query<{ seen_at: Date | null }>("select seen_at from boxes where doctor_id = $1", [doctor.id]);
  return box ? { seenAt: box.seen_at && new Date(box.seen_at).toISOString() } : null;
}

/** The doctor this box works for. */
export async function doctorOfBox(db: Db, code: string): Promise<User | null> {
  if (letters(code).length < CODE_LENGTH || code.length > 40) return null;
  const hash = hashCode(code);
  const [found] = await db.query<User & { stale: boolean }>(
    `select users.id, users.name, users.email, users.role, users.sandbox, (seen_at is null or seen_at < now() - interval '5 seconds') as stale
     from boxes join users on users.id = boxes.doctor_id where code_hash = $1`,
    [hash],
  );
  if (!found) return null;
  const { stale, ...doctor } = found;
  if (stale) await db.query("update boxes set seen_at = now() where code_hash = $1", [hash]);
  return doctor;
}

/** All files of the doctor, with what the box must know about each. */
export async function boxPatients(db: Db, doctor: User) {
  const files = (await listFiles(db, doctor)).map((file) => ({ file, name: file.name, alarm: alarmOf(file) }));
  // Back to normal: the next problem must ring again.
  const recovered = files.filter(({ file, alarm }) => alarm?.level === 0 && file.seen!.level > 0).map(({ file }) => file.id);
  if (recovered.length > 0) await db.query("update patients set alarm_level = 0, alarm_at = null where id = any($1::uuid[]) and doctor_id = $2", [recovered, doctor.id]);
  return files;
}

/** The doctor chooses which patients the box watches. */
export async function watchPatient(db: Db, doctor: User, id: string, on: boolean) {
  if (doctor.role !== "doctor" || !(await findFile(db, doctor, id))) return false;
  await db.query("update patients set alarm = $2, alarm_level = 0, alarm_at = null where id = $1", [id, on]);
  return true;
}

/** The button: "I know". It stops the sound, it does not close the alert. */
export async function acknowledge(db: Db, doctor: User, alert: unknown) {
  const shown = readAlertCode(alert);
  if (!shown || doctor.role !== "doctor" || !(await findFile(db, doctor, shown.id))) return false;
  await db.query(
    "update patients set alarm_level = greatest(alarm_level, $2::int), alarm_said = greatest(alarm_said, least($3::bigint, $4::bigint)), alarm_at = now() where id = $1",
    [shown.id, shown.level, shown.said, Date.now()],
  );
  return true;
}
