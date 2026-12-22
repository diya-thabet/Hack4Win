// What the browser receives: files the user may see, and the server's time.
import type { Alarm } from "../lib/box";
import type { User } from "./accounts";
import type { Db } from "./db";
import { alarmOf, boxOf, boxPatients } from "./device";
import { listFiles, twinOf, type Message, type PatientFile } from "./patients";

export type LiveFile = PatientFile & { firstAlert: number; alarm: Alarm | null };
export type Live = { now: number; files: LiveFile[]; /** The doctor's alarm box. */ box: { seenAt: string | null } | null; messages?: Message[] };

export async function liveOf(db: Db, user: User): Promise<Live> {
  const doctor = user.role === "doctor";
  const files = doctor ? (await boxPatients(db, user)).map(({ file }) => file) : await listFiles(db, user);
  return {
    now: Date.now(),
    files: files.map((file) => ({ ...file, firstAlert: twinOf(file.scenario).firstAlert, alarm: alarmOf(file) })),
    box: doctor ? await boxOf(db, user) : null,
  };
}
