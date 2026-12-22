// Creates lasting demo accounts on this computer's database, and writes their
// logins in COMPTES-DEMO.md (never committed). Run again to start afresh.
// Their password is DEMO_PASSWORD, in .env.local: this repository is public.
// With "full" (`pnpm seed:full`): adds patients, messages, reports and decisions,
// and erases nothing: a file that already has messages is left alone.
// With "online": the same as "full", run by Vercel at each production deployment
// if DEMO_PASSWORD is set there.
import { writeFileSync } from "node:fs";
import { fr } from "../src/i18n/fr";
import { DEMO_PATIENTS } from "../src/lib/roster";
import { createUser, type Role } from "../src/server/accounts";
import { getDb, type Db } from "../src/server/db";
import type { User } from "../src/server/accounts";
import { createFile, inviteCode, joinWithCode } from "../src/server/patients";
import { hashPassword } from "../src/server/secrets";
import { STORIES, type Story } from "../src/lib/stories";
import { tellStory } from "../src/server/demo-data";

const FILE = "COMPTES-DEMO.md";
const words = fr.demoPatients;
const mail = (who: string) => `${who}@epicurus.test`;

async function account(db: Db, who: string, name: string, role: Role, password: string) {
  const user = await createUser(db, { name, email: mail(who), password, role });
  if (!user) throw new Error(`${mail(who)} already exists`);
  return user;
}

const EVERYONE = ["medecin", "medecin2", ...STORIES.map(({ id }) => id)].map(mail);

type Entry = { id: string; name: string; file: string; patient: User | null };

async function addPatient(db: Db, doctor: User, id: string, person: Parameters<typeof createFile>[2], scenario: Parameters<typeof createFile>[3], hasAccount: boolean, password: string): Promise<Entry> {
  const file = (await createFile(db, doctor, person, scenario))!;
  if (!hasAccount) return { id, name: person.name, file, patient: null };
  const patient = await account(db, id, person.name, "patient", password);
  if (!(await joinWithCode(db, patient, (await inviteCode(db, doctor, file))!))) throw new Error(`${id} could not join`);
  return { id, name: person.name, file, patient };
}

async function reset(db: Db, password: string) {
  await db.query("delete from users where email = any($1)", [EVERYONE]);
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
    await tellStory(db, doctor, entry.file, known?.used ? { ...story, hour: -1, decisions: [], reports: [] } : story);
  }
  // Accounts made earlier may have an older password.
  await db.query("update users set password_hash = $2 where email = any($1)", [EVERYONE, await hashPassword(password)]);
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

Fictional people. They work on this computer and on https://medtwin-ia.vercel.app (two separate
copies: what you do in one does not appear in the other). This file is not sent to GitHub.

**Same password for everyone:** \`${password}\`

| Who | Email | What you see |
|---|---|---|
| Doctor, ${words.doctor} | \`${mail("medecin")}\` | ${full ? "Nine patients with their history" : "Three patients: Hédi, Salma, Youssef"} |
| Doctor with no patients | \`${mail("medecin2")}\` | Nothing: proves a doctor never sees another doctor's patients |
| Patient, ${words.hedi.name} | \`${mail("hedi")}\` | The main story: the twin alerts at hour 12 |
| Patient, ${words.salma.name} | \`${mail("salma")}\` | Stays as usual |
| Patient, ${words.youssef.name} | \`${mail("youssef")}\` | Athlete: his slow pulse is normal for him |

- Log in at \`/fr/login\`. One browser holds one person: use a private window or a phone for the second.
- The patient's screen follows the doctor's clock: press "Lancer les 48 heures" as the doctor.
- On this computer, \`pnpm seed\` puts everything back to the start with three patients and no history: use it before going on stage. It erases what was done in these demo accounts, and only these.
- \`pnpm seed:full\` adds the test data below and erases nothing. For a fresh copy, run \`pnpm seed\` first.
- "Essayer comme médecin" on the home page still works without any login, with nine patients of its own.
${full ? testTable() : ""}`;

async function online(password: string | undefined) {
  if (process.env.VERCEL_ENV !== "production" || !password || !process.env.DATABASE_URL) return console.log("Demo accounts: nothing to do here.");
  await addHistory(await getDb(), password);
  console.log("Demo accounts: ready online.");
}

async function main() {
  const password = process.env.DEMO_PASSWORD;
  if (process.argv.includes("online")) return online(password);
  if (!password) throw new Error("Add DEMO_PASSWORD=<a password for the demo accounts> to .env.local first.");
  const host = process.env.DATABASE_URL && new URL(process.env.DATABASE_URL).hostname;
  if (host !== "127.0.0.1" && host !== "localhost") throw new Error("Demo accounts are only for this computer's database. Run `pnpm db` first.");
  Object.assign(process.env, { NODE_ENV: "production", LOCAL_DB: "" }); // no silent switch to the built-in database
  const full = process.argv.includes("full");
  await (full ? addHistory : reset)(await getDb(), password);
  writeFileSync(FILE, page(password, full));
  console.log(`${full ? "Demo accounts with their history" : "Five demo accounts"} are ready. Logins: ${FILE}`);
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error.message);
    process.exit(1);
  },
);
