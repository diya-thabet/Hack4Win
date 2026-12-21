// Creates lasting demo accounts on this computer's database, and writes their
// logins in COMPTES-DEMO.md (never committed). Run again to start afresh.
import { randomInt } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fr } from "../src/i18n/fr";
import { DEMO_PATIENTS } from "../src/lib/roster";
import { createUser, type Role } from "../src/server/accounts";
import { getDb, type Db } from "../src/server/db";
import { createFile, inviteCode, joinWithCode } from "../src/server/patients";

const FILE = "COMPTES-DEMO.md";
const words = fr.demoPatients;
const mail = (who: string) => `${who}@epicurus.test`;

function savedPassword() {
  const saved = existsSync(FILE) ? readFileSync(FILE, "utf8").match(/epicurus-\d{6}/)?.[0] : undefined;
  return saved ?? `epicurus-${randomInt(100000, 1000000)}`;
}

async function account(db: Db, who: string, name: string, role: Role, password: string) {
  const user = await createUser(db, { name, email: mail(who), password, role });
  if (!user) throw new Error(`${mail(who)} already exists`);
  return user;
}

async function seed(db: Db, password: string) {
  const everyone = ["medecin", "medecin2", ...DEMO_PATIENTS.map(({ id }) => id)].map(mail);
  await db.query("delete from users where email = any($1)", [everyone]);
  const doctor = await account(db, "medecin", words.doctor, "doctor", password);
  await account(db, "medecin2", "Dr Karim (sans patient)", "doctor", password);
  for (const { id, age, scenario } of DEMO_PATIENTS) {
    const file = await createFile(db, doctor, { ...words[id], age }, scenario);
    const patient = await account(db, id, words[id].name, "patient", password);
    const joined = await joinWithCode(db, patient, (await inviteCode(db, doctor, file!))!);
    if (!joined) throw new Error(`${id} could not join`);
  }
}

const page = (password: string) => `# Demo logins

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
- \`pnpm seed\` puts everything back to the start (it erases what was done in these five accounts, and only these).
- "Essayer comme médecin" on the home page still works without any login.
`;

async function main() {
  const host = process.env.DATABASE_URL && new URL(process.env.DATABASE_URL).hostname;
  if (host !== "127.0.0.1" && host !== "localhost") throw new Error("Demo accounts are only for this computer's database. Run `pnpm db` first.");
  Object.assign(process.env, { NODE_ENV: "production", LOCAL_DB: "" }); // no silent switch to the built-in database
  const password = savedPassword();
  await seed(await getDb(), password);
  writeFileSync(FILE, page(password));
  console.log(`Five demo accounts are ready. Logins: ${FILE}`);
}

main().then(
  () => process.exit(0),
  (error) => {
    console.error(error.message);
    process.exit(1);
  },
);
