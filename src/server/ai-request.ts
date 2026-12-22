// What a report and a message draft have in common: a logged-in doctor, a
// patient who is theirs, and a limit on how often the AI is asked.
import "server-only";
import { isLang, type Lang } from "@/i18n";
import type { Facts } from "@/lib/facts";
import { allowAttempt, type User } from "./accounts";
import { getDb, type Db } from "./db";
import { readFacts } from "./patients";
import { currentUser } from "./session";

const refuse = (status: number) => Response.json({ error: status }, { status });

export type AiRequest = { db: Db; doctor: User; id: string; lang: Lang; facts: Facts };

export async function forDoctor(request: Request, write: (asked: AiRequest) => Promise<unknown>): Promise<Response> {
  try {
    const doctor = await currentUser();
    if (!doctor) return refuse(401);
    if (doctor.role !== "doctor") return refuse(403);
    const body = await request.json().catch(() => null);
    const id = String(body?.patient ?? "");
    const db = await getDb();
    const facts = await readFacts(db, doctor, id);
    if (!facts) return refuse(404);
    if (!(await allowAttempt(db, `write:${doctor.id}`, 10, 1))) return refuse(429);
    return Response.json(await write({ db, doctor, id, lang: isLang(body?.lang) ? body.lang : "fr", facts }));
  } catch (error) {
    console.error("AI writing failed:", error);
    return refuse(503);
  }
}
