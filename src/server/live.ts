// What the browser receives: files the user may see, and the server's time.
import type { User } from "./accounts";
import type { Db } from "./db";
import { listFiles, twinOf, type Message, type PatientFile } from "./patients";

export type LiveFile = PatientFile & { firstAlert: number };
export type Live = { now: number; files: LiveFile[]; messages?: Message[] };

export async function liveOf(db: Db, user: User): Promise<Live> {
  const files = await listFiles(db, user);
  return { now: Date.now(), files: files.map((file) => ({ ...file, firstAlert: twinOf(file.scenario).firstAlert })) };
}
