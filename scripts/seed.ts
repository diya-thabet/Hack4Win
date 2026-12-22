// Creates lasting demo accounts on this computer's database, and writes their
// logins in COMPTES-DEMO.md (never committed). Run again to start afresh.
// With "full" (`pnpm seed:full`): adds patients, messages, reports and decisions,
// and erases nothing: a file that already has messages is left alone.
import { writeFileSync } from "node:fs";
import { fr } from "../src/i18n/fr";
import { DEMO_PATIENTS } from "../src/lib/roster";
import { createUser, type Role } from "../src/server/accounts";
import { getDb, type Db } from "../src/server/db";
import { writeReport } from "../src/lib/writing";
import type { User } from "../src/server/accounts";
import { createFile, inviteCode, joinWithCode, readFacts, saveDecision, saveReport, setAiReads, validateReport } from "../src/server/patients";
import { STORIES, type Story } from "./history";

const FILE = "COMPTES-DEMO.md";
// Easy to type on stage. Only for fictional people on this computer: see main().
const PASSWORD = "123456";
const words = fr.demoPatients;
const mail = (who: string) => `${who}@epicurus.test`;

async function account(db: Db, who: string, name: string, role: Role, password: string) {
  const user = await createUser(db, { name, email: mail(who), password, role });
  if (!user) throw new Error(`${mail(who)} already exists`);
  return user;
}

type Entry = { id: string; name: string; file: string; patient: User | null };

async function addPatient(db: Db, doctor: User, id: string, person: Parameters<typeof createFile>[2], scenario: Parameters<typeof createFile>[3], hasAccount: boolean, password: string): Promise<Entry> {
  const file = (await createFile(db, doctor, person, scenario))!;
  if (!hasAccount) return { id, name: person.name, file, patient: null };
  const patient = await account(db, id, person.name, "patient", password);
  if (!(await joinWithCode(db, patient, (await inviteCode(db, doctor, file))!))) throw new Error(`${id} could not join`);
  return { id, name: person.name, file, patient };
}

function dateOf(at: Story["lines"][number]["at"]) {
  if (typeof at === "number") return new Date(Date.now() - at * 60_000);
  const [hours, minutes] = at[1].split(":").map(Number);
  const date = new Date();
  date.setDate(date.getDate() - at[0]);
  date.setHours(hours, minutes, 0, 0);
  return date;
}

/** Goes through the app's own functions; only the dates are moved to the past. */
async function tell(db: Db, doctor: User, { file, patient }: Entry, story: Story) {
  const theirs = story.lines.filter(({ from }) => from === "patient").length;
  let seen = 0;
  for (const { at, from, text, signal, hour } of story.lines) {
    const date = dateOf(at);
    const read = from === "doctor" || ++seen <= theirs - story.unread;
    await db.query("insert into messages (patient_id, sender, text, signal, hour, created_at, read_at) values ($1, $2, $3, $4, $5, $6, $7)", [
      file, from, text, signal ?? null, hour ?? null, date, read ? date : null,
    ]);
  }
  const goTo = (hour: number) => db.query("update patients set clock_base = $2 where id = $1", [file, hour]);
  for (const { hour, text } of story.decisions ?? []) {
    await goTo(hour);
    await saveDecision(db, doctor, file, text, "fr");
  }
  for (const { hour, validated } of story.reports ?? []) {
    await goTo(hour);
    const facts = (await readFacts(db, doctor, file))!;
    const report = await saveReport(db, doctor, file, { ...(await writeReport(facts, "fr")), hour }, "fr");
    if (validated) await validateReport(db, doctor, report!.id);
  }
  if (story.hour >= 0) await goTo(story.hour);
  if (patient && story.aiReads === false) await setAiReads(db, patient, file, false);
}

async function reset(db: Db, password: string) {
  const everyone = ["medecin", "medecin2", ...STORIES.map(({ id }) => id)].map(mail);
  await db.query("delete from users where email = any($1)", [everyone]);
  const doctor = await account(db, "medecin", words.doctor, "doctor", password);
  await account(db, "medecin2", "Dr Karim (sans patient)", "doctor", password);
  for (const { id, age, scenario } of DEMO_PATIENTS) await addPatient(db, doctor, id, { ...words[id], age }, scenario, true, password);
}

const find = async (db: Db, who: string) =>
  (await db.query<User>("select id, email, name, role, sandbox from users where email = $1", [mail(who)])).at(0) ?? null;

async function addHistory(db: Db, password: string) {
  if (!(await find(db, "medecin"))) await reset(db, password);
  const doctor = (await find(db, "medecin"))!;
  for (const story of STORIES) {
    const { id, person, account: hasAccount } = story;
    const name = person?.name ?? words[id as "hedi"].name;
    const [known] = await db.query<{ id: string; used: boolean; talked: boolean }>(
      `select id, exists (select 1 from messages m where m.patient_id = p.id) as talked,
         clock_base > 0 or clock_started is not null or exists (select 1 from reports r where r.patient_id = p.id) as used
       from patients p where doctor_id = $1 and name = $2`,
      [doctor.id, name],
    );
    if (known?.talked || (known && !hasAccount) || (!known && !person)) {
      console.log(`${name}: left as it is`);
      continue;
    }
    const entry = known ? { id, name, file: known.id, patient: await find(db, id) } : await addPatient(db, doctor, id, person!, person!.scenario, hasAccount, password);
    // Someone is already using this file: add the conversation, move nothing else.
    await tell(db, doctor, entry, known?.used ? { ...story, hour: -1, decisions: [], reports: [] } : story);
  }
}

const testRow = ({ id, person, account: has, shows }: Story) =>
  "| " + [person?.name ?? words[id as "hedi"].name, has ? "`" + mail(id) + "`" : "no account yet", shows].join(" | ") + " |";

const testTable = () => `
## What to test

| Patient | Email | What it shows |
|---|---|---|
${STORIES.map(testRow).join("\n")}

Reports in this test data use the prepared texts, not the live AI. Press "Rédiger un compte rendu" for a live one.
`;

const page = (password: string, full: boolean) => `# Demo logins

Fictional people, on this computer only. This file is not sent to GitHub.

**Same password for everyone:** \`${password}\`

| Who | Email | What you see |
|---|---|---|
| Doctor, ${words.doctor} | \`${mail("medecin")}\` | Three patients: Hédi, Salma, Youssef |
| Doctor with no patients | \`${mail("medecin2")}\` | Nothing: proves a doctor never sees another doctor's patients |
| Patient, ${words.hedi.name} | \`${mail("hedi")}\` | The main story: the twin alerts at hour 12 |
| Patient, ${words.salma.name} | \`${mail("salma")}\` | Stays as usual |
| Patient, ${words.youssef.name} | \`${mail("youssef")}\` | Athlete: his slow pulse is normal for him |

- Log in at \`/fr/login\`. One browser holds one person: use a private window or a phone for the second.
- The patient's screen follows the doctor's clock: press "Lancer les 48 heures" as the doctor.
- \`pnpm seed\` puts everything back to the start with three patients and no history: use it before going on stage. It erases what was done in these demo accounts, and only these.
- \`pnpm seed:full\` adds the test data below and erases nothing. For a fresh copy, run \`pnpm seed\` first.
- "Essayer comme médecin" on the home page still works without any login.
${full ? testTable() : ""}`;

async function main() {
  const host = process.env.DATABASE_URL && new URL(process.env.DATABASE_URL).hostname;
  if (host !== "127.0.0.1" && host !== "localhost") throw new Error("Demo accounts are only for this computer's database. Run `pnpm db` first.");
  Object.assign(process.env, { NODE_ENV: "production", LOCAL_DB: "" }); // no silent switch to the built-in database
  const full = process.argv.includes("full");
  process.env.DEMO_MODE = "true"; // prepared texts: quick, and nothing is sent to the AI service
  await (full ? addHistory : reset)(await getDb(), PASSWORD);
  writeFileSync(FILE, page(PASSWORD, full));
  console.log(`${full ? "Demo accounts with their history" : "Five demo accounts"} are ready. Logins: ${FILE}`);
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error.message);
    process.exit(1);
  },
);
