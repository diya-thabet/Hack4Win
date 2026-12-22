// Gives fictional patients their past: conversations, decisions and reports.
// Used by "try the demo" online and by `pnpm seed:full` on a laptop.
import { getDict, type Lang } from "../i18n";
import { DEMO_PATIENTS } from "../lib/roster";
import { STORIES, type Story } from "../lib/stories";
import { writeReport } from "../lib/writing";
import type { User } from "./accounts";
import type { Db } from "./db";
import { createFile, readFacts, saveDecision, saveReport, validateReport } from "./patients";

const TUNISIA = 1; // hours ahead of UTC, all year: the server's own clock may differ

function dateOf(at: Story["lines"][number]["at"], now: number) {
  if (typeof at === "number") return new Date(now - at * 60_000);
  const [hours, minutes] = at[1].split(":").map(Number);
  const date = new Date(now);
  date.setUTCDate(date.getUTCDate() - at[0]);
  date.setUTCHours(hours - TUNISIA, minutes, 0, 0);
  return date;
}

/** Decisions and reports go through the app's own functions; only the dates are moved to the past. */
export async function tellStory(db: Db, doctor: User, file: string, story: Story) {
  const now = Date.now();
  const theirs = story.lines.filter(({ from }) => from === "patient").length;
  let seen = 0;
  const lines = story.lines.map(({ at, from, text, signal = null, hour = null }) => ({
    from, text, signal, hour, at: dateOf(at, now), read: from === "doctor" || ++seen <= theirs - story.unread,
  }));
  // One query for the whole conversation: online, each query is a trip to the database.
  await db.query(
    `insert into messages (patient_id, sender, text, signal, hour, created_at, read_at)
     select $1, "from", text, signal, hour, at, case when read then at end
     from rows from (json_to_recordset($2::json) as ("from" text, text text, signal text, hour int, at timestamptz, read boolean))
       with ordinality as line("from", text, signal, hour, at, read, place) order by place`,
    [file, JSON.stringify(lines)],
  );
  const goTo = (hour: number) => db.query("update patients set clock_base = $2 where id = $1", [file, hour]);
  for (const { hour, text } of story.decisions ?? []) {
    await goTo(hour);
    await saveDecision(db, doctor, file, text, "fr");
  }
  for (const { hour, validated } of story.reports ?? []) {
    await goTo(hour);
    const facts = (await readFacts(db, doctor, file))!;
    // The prepared text: quick, and nothing is sent to the AI service.
    const report = await saveReport(db, doctor, file, { ...(await writeReport(facts, "fr", async () => null)), hour }, "fr");
    if (validated) await validateReport(db, doctor, report!.id);
  }
  if (story.hour > 0) await goTo(story.hour);
  if (story.aiReads === false) await db.query("update patients set ai_reads = false where id = $1", [file]);
}

/** All the fictional patients for one demo doctor. The files keep the order of the stories. */
export async function fillDemo(db: Db, doctor: User, lang: Lang) {
  const words = getDict(lang).demoPatients;
  const entries: { file: string; story: Story }[] = [];
  for (const story of STORIES) {
    const known = DEMO_PATIENTS.find(({ id }) => id === story.id);
    const file = known
      ? await createFile(db, doctor, { ...words[known.id], age: known.age }, known.scenario)
      : await createFile(db, doctor, story.person!, story.person!.scenario);
    entries.push({ file: file!, story });
  }
  await Promise.all(entries.map(({ file, story }) => tellStory(db, doctor, file, story)));
}
