// Tries to break the access rules on a real PostgreSQL (in memory).
import assert from "node:assert/strict";
import { before, test } from "node:test";
import { allowAttempt, checkLogin, closeSession, createSandboxUser, createUser, deleteUser, openSession, userOfSession, type User } from "../src/server/accounts";
import { screenOf } from "../src/lib/box";
import { openLocal, type Db } from "../src/server/db";
import { acknowledge, boxOf, boxPatients, doctorOfBox, pairBox, watchPatient } from "../src/server/device";
import { fillDemo } from "../src/server/demo-data";
import {
  createFile, deleteFile, handleDanger, deleteReport, editReport, findFile, inviteCode, joinWithCode, listFiles, listMessages, listReports, markRead, moveClock,
  listDecisions, readFacts, setAiReads, sandboxNameForCode, saveDecision, saveReport, sendMessage, sendSignal, updateFile, validateReport,
} from "../src/server/patients";

let db: Db;
let doctorA: User, doctorB: User, patient: User, stranger: User;
let file: string;

const profile = { name: "Hédi", age: 67, city: "Monastir", context: "", history: "" };
const scenario = { seed: 2026, complication: true };
const account = (name: string, role: User["role"]) =>
  createUser(db, { name, email: `${name}@test.tn`, password: "a long password", role }) as Promise<User>;

before(async () => {
  db = await openLocal();
  [doctorA, doctorB, patient, stranger] = await Promise.all([
    account("doctor-a", "doctor"), account("doctor-b", "doctor"), account("patient", "patient"), account("stranger", "patient"),
  ]);
  file = (await createFile(db, doctorA, profile, scenario))!;
});

test("an email has one account, whatever its capitals", async () => {
  assert.equal(await createUser(db, { name: "x", email: " Doctor-A@TEST.tn ", password: "another password", role: "doctor" }), null);
});

test("login needs the right password, and never returns the hash", async () => {
  assert.equal(await checkLogin(db, "doctor-a@test.tn", "wrong password"), null);
  assert.equal(await checkLogin(db, "nobody@test.tn", "a long password"), null);
  const user = await checkLogin(db, "Doctor-A@test.tn", "a long password");
  assert.equal(user?.id, doctorA.id);
  assert.ok(!("password_hash" in user!));
});

test("a demo account cannot be entered with a password", async () => {
  const demo = await createSandboxUser(db, "Demo", "doctor");
  assert.equal(await checkLogin(db, demo.email, ""), null);
});

test("each demo has its own patients with a past, closed to other doctors", async () => {
  const [one, two] = await Promise.all([createSandboxUser(db, "One", "doctor"), createSandboxUser(db, "Two", "doctor")]);
  await Promise.all([fillDemo(db, one, "fr"), fillDemo(db, two, "ar")]);
  const files = await listFiles(db, one);
  assert.equal(files.length, 9);
  assert.equal(files[0].name, "Hédi B.", "the main story comes first");
  const by = (name: string) => files.find((entry) => entry.name.startsWith(name))!;
  assert.equal(by("Fatma").unread, 3);
  assert.equal(by("Noura").aiReads, false);
  assert.equal((await listReports(db, one, by("Mongi").id))!.length, 2);
  assert.equal((await listDecisions(db, one, by("Mongi").id))!.length, 2);
  const talk = (await listMessages(db, one, by("Mongi").id))!;
  assert.match(talk[1].text, /Je n'ai pas mal/, "the conversation keeps its order");
  assert.equal(await listMessages(db, two, by("Mongi").id), null);
});

test("a session ends at logout and when it expires", async () => {
  const [first, second] = [await openSession(db, doctorA.id), await openSession(db, doctorA.id)];
  assert.equal((await userOfSession(db, first))?.id, doctorA.id);
  await closeSession(db, first);
  assert.equal(await userOfSession(db, first), null);
  await db.query("update sessions set expires_at = now() - interval '1 minute'");
  assert.equal(await userOfSession(db, second), null);
  assert.equal(await userOfSession(db, "invented"), null);
});

test("another doctor can do nothing with the file", async () => {
  assert.deepEqual(await listFiles(db, doctorB), []);
  assert.equal(await findFile(db, doctorB, file), null);
  assert.equal(await listMessages(db, doctorB, file), null);
  assert.equal(await sendMessage(db, doctorB, file, "hello"), false);
  assert.equal(await setAiReads(db, doctorB, file, false), false);
  assert.equal(await updateFile(db, doctorB, file, { ...profile, name: "changed" }), false);
  assert.equal(await moveClock(db, doctorB, file, { type: "start" }), null);
  assert.equal(await inviteCode(db, doctorB, file), null);
  assert.equal(await deleteFile(db, doctorB, file), false);
  assert.equal((await findFile(db, doctorA, file))?.name, "Hédi");
});

test("an invitation works once, for one patient", async () => {
  const code = (await inviteCode(db, doctorA, file))!;
  assert.equal(await joinWithCode(db, doctorB, code), false, "a doctor cannot join as a patient");
  assert.equal(await joinWithCode(db, patient, "WRONG-CODE2"), false);
  assert.equal(await joinWithCode(db, patient, code.toLowerCase().replace("-", " ")), true);
  assert.equal(await joinWithCode(db, stranger, code), false);
  assert.equal(await inviteCode(db, doctorA, file), null, "no new code once joined");
});

test("a patient sees only their own file and cannot use doctor actions", async () => {
  assert.equal((await findFile(db, patient, file))?.id, file);
  assert.equal(await findFile(db, stranger, file), null);
  assert.equal(await updateFile(db, patient, file, profile), false);
  assert.equal(await moveClock(db, patient, file, { type: "seek", hour: 12 }), null);
  assert.equal(await deleteFile(db, patient, file), false);
  assert.equal(await createFile(db, patient, profile, scenario), null);
});

test("messages reach the other side, unread until opened", async () => {
  assert.equal(await sendMessage(db, patient, file, "  I have a fever  "), true);
  assert.equal(await sendMessage(db, patient, file, "   "), false);
  assert.equal((await findFile(db, doctorA, file))?.unread, 1);
  assert.equal((await findFile(db, patient, file))?.unread, 0);
  await markRead(db, doctorA, file);
  assert.equal((await findFile(db, doctorA, file))?.unread, 0);
  assert.deepEqual((await listMessages(db, doctorA, file))?.map((m) => [m.from, m.text]), [["patient", "I have a fever"]]);
});

test("how the patient feels is kept with its hour, until the follow-up restarts", async () => {
  await moveClock(db, doctorA, file, { type: "seek", hour: 12 });
  assert.equal(await sendSignal(db, doctorA, file, "well", "I feel well"), false, "only the patient speaks for the patient");
  assert.equal(await sendSignal(db, stranger, file, "well", "I feel well"), false);
  assert.equal(await sendSignal(db, patient, file, "well", "I feel well"), true);
  assert.deepEqual((await findFile(db, doctorA, file))?.signals, [{ key: "well", hour: 12 }]);
  const facts = await readFacts(db, doctorA, file);
  assert.equal(facts?.feeling?.key, "well");
  assert.equal(await readFacts(db, doctorB, file), null, "the AI cannot be used to read another doctor's patient");
  await moveClock(db, doctorA, file, { type: "restart" });
  assert.deepEqual((await findFile(db, doctorA, file))?.signals, []);
});

test("a report belongs to one doctor, who alone can make it final", async () => {
  const draft = { hour: 12, body: "Draft", source: "live" as const, removed: 0 };
  for (const other of [doctorB, patient]) assert.equal(await saveReport(db, other, file, draft, "fr"), null);
  const { id, validated } = (await saveReport(db, doctorA, file, draft, "fr"))!;
  assert.equal(validated, null, "what the AI writes is never final");
  for (const other of [doctorB, patient]) {
    assert.equal(await listReports(db, other, file), null);
    assert.equal(await editReport(db, other, id, "x"), false);
    assert.equal(await validateReport(db, other, id), false);
    assert.equal(await deleteReport(db, other, id), false);
  }
  assert.equal(await editReport(db, doctorA, id, "Corrected"), true);
  assert.equal(await validateReport(db, doctorA, id), true);
  assert.equal(await editReport(db, doctorA, id, "Changed later"), false, "final means final");
  assert.equal(await deleteReport(db, doctorA, id), false);
  const [kept] = (await listReports(db, doctorA, file))!;
  assert.equal(kept.body, "Corrected");
  assert.ok(kept.validated);
});

test("a decision keeps the facts of its hour, and only its doctor sees it", async () => {
  await moveClock(db, doctorA, file, { type: "seek", hour: 12 });
  for (const other of [doctorB, patient]) assert.equal(await saveDecision(db, other, file, "x", "fr"), false);
  assert.equal(await saveDecision(db, doctorA, file, " ", "fr"), false);
  assert.equal(await saveDecision(db, doctorA, file, "Call the patient", "fr"), true);
  for (const other of [doctorB, patient]) assert.equal(await listDecisions(db, other, file), null);
  const [decision] = (await listDecisions(db, doctorA, file))!;
  assert.deepEqual([decision.hour, decision.text], [12, "Call the patient"]);
  assert.ok(decision.facts.length > 8);
  assert.equal((await readFacts(db, doctorA, file))?.decisions.length, 1);
  assert.equal((await readFacts(db, patient, file))?.decisions.length, 0, "a doctor's notes never reach the patient's assistant");
  await moveClock(db, doctorA, file, { type: "restart" });
  assert.deepEqual(await listDecisions(db, doctorA, file), []);
});

test("a demo link never opens a real doctor's file", async () => {
  const real = (await createFile(db, doctorA, profile, scenario))!;
  assert.equal(await sandboxNameForCode(db, (await inviteCode(db, doctorA, real))!), null);
  const demo = await createSandboxUser(db, "Demo", "doctor");
  const demoFile = (await createFile(db, demo, profile, scenario))!;
  assert.equal(await sandboxNameForCode(db, (await inviteCode(db, demo, demoFile))!), "Hédi");
});

test("attempts are limited", async () => {
  const tries = [];
  for (let i = 0; i < 4; i++) tries.push(await allowAttempt(db, "login:x", 3, 15));
  assert.deepEqual(tries, [true, true, true, false]);
  assert.equal(await allowAttempt(db, "login:y", 3, 15), true);
});

test("deleting a patient account keeps the file; deleting a doctor erases it", async () => {
  await deleteUser(db, patient);
  assert.equal((await findFile(db, doctorA, file))?.joined, false);
  await deleteUser(db, doctorA);
  assert.deepEqual(await db.query("select id from patients where id = $1", [file]), []);
  assert.deepEqual(await db.query("select id from messages where patient_id = $1", [file]), []);
});

test("only the patient decides whether the AI reads their messages", async () => {
  const reader = await account("reader", "patient");
  const id = (await createFile(db, doctorB, profile, scenario))!;
  await joinWithCode(db, reader, (await inviteCode(db, doctorB, id))!);
  await sendMessage(db, reader, id, "un secret");
  const read = async () => JSON.stringify(await readFacts(db, doctorB, id)).includes("un secret");
  assert.equal(await read(), true);
  assert.equal(await setAiReads(db, doctorB, id, false), false);
  assert.equal(await setAiReads(db, stranger, id, false), false);
  assert.equal(await setAiReads(db, reader, id, false), true);
  assert.equal(await read(), false);
  assert.ok((await listMessages(db, doctorB, id))!.some(({ text }) => text === "un secret"), "the doctor still reads them");
});

test("words of danger wait in front of the patient's own doctor until handled", async () => {
  const worried = await account("worried", "patient");
  const id = (await createFile(db, doctorB, profile, scenario))!;
  await joinWithCode(db, worried, (await inviteCode(db, doctorB, id))!);
  const waiting = async () => (await findFile(db, doctorB, id))!.danger?.text ?? null;
  await sendMessage(db, worried, id, "Bonjour docteur");
  await sendMessage(db, doctorB, id, "Avez-vous mal à la poitrine ?");
  assert.equal(await waiting(), null, "a doctor's own words raise nothing");
  await sendMessage(db, worried, id, "je veux mourir");
  assert.equal(await waiting(), "je veux mourir");
  const other = await createUser(db, { name: "C", email: "doctor-c@test.tn", password: "a long password", role: "doctor" });
  for (const nobody of [other!, worried, stranger]) assert.equal(await handleDanger(db, nobody, id), false);
  assert.equal(await handleDanger(db, doctorB, id), true);
  assert.equal(await waiting(), null);
});

test("the alarm box: only the doctor who linked it, only the chosen patients", async () => {
  const [one, two] = [await account("box-one", "doctor"), await account("box-two", "doctor")];
  const attack = { seed: 11, complication: false, normal: { hr: 72, sbp: 118 }, attackAt: 9 };
  const id = (await createFile(db, one, { ...profile, name: "Leïla M." }, attack))!;
  const CODE = "TEST-BOX-2345";
  const show = async (lang: "fr" | "en" = "fr") => screenOf(await boxPatients(db, one), lang);

  assert.equal(await doctorOfBox(db, CODE), null, "unknown until a doctor types its code");
  assert.equal(await pairBox(db, one, "short"), false);
  assert.equal(await pairBox(db, stranger, CODE), false, "a patient has no box");
  assert.ok(await pairBox(db, one, CODE));
  assert.equal((await doctorOfBox(db, "test box 2345"))?.id, one.id);

  await moveClock(db, one, id, { type: "seek", hour: 9 });
  assert.equal((await show()).state, "calm", "not chosen: silent");
  assert.equal(await watchPatient(db, two, id, true), false, "another doctor cannot choose");
  assert.ok(await watchPatient(db, one, id, true));
  const ringing = await show();
  assert.deepEqual([ringing.ring, ringing.line1, ringing.line2, ringing.level], [true, "Leila M.", "URGENT 2/3", 2]);

  assert.equal(await acknowledge(db, two, ringing.alert), false, "another doctor cannot silence it");
  for (const wrong of ["", null, id, `${id}.9.0`]) assert.equal(await acknowledge(db, one, wrong), false);
  assert.ok(await acknowledge(db, one, ringing.alert));
  assert.equal((await show()).state, "seen");
  assert.equal((await findFile(db, one, id))!.danger, null);

  const owner = await account("box-patient", "patient");
  await joinWithCode(db, owner, (await inviteCode(db, one, id))!);
  assert.equal((await findFile(db, owner, id))!.seen, null, "the patient does not see the box");
  await sendMessage(db, owner, id, "je veux mourir");
  const worse = await show();
  assert.deepEqual([worse.state, worse.level, worse.line3], ["ringing", 3, "Message inquiet"], "something new rings again");
  assert.ok(await acknowledge(db, one, worse.alert));
  assert.ok((await findFile(db, one, id))!.danger, "seen is not handled: the message stays on the doctor's screen");
  await sendMessage(db, owner, id, "j'ai mal à la poitrine");
  assert.equal((await show()).state, "ringing", "a second message rings too");

  await handleDanger(db, one, id);
  await moveClock(db, one, id, { type: "restart" });
  assert.equal((await show()).state, "calm");
  await moveClock(db, one, id, { type: "seek", hour: 9 });
  assert.equal((await show()).state, "ringing", "a new run rings again");

  await pairBox(db, two, CODE);
  assert.equal((await doctorOfBox(db, CODE))?.id, two.id, "the box follows the last doctor");
  assert.equal(await boxOf(db, one), null);
});

test("commands hidden in a text are kept as text, never executed", async () => {
  const attack = "'); drop table patients; --";
  const id = (await createFile(db, doctorB, { ...profile, name: attack }, scenario))!;
  assert.equal((await findFile(db, doctorB, id))?.name, attack);
  await sendMessage(db, doctorB, id, attack);
  assert.equal((await listMessages(db, doctorB, id))!.at(-1)?.text, attack);
  assert.equal(await checkLogin(db, "' or '1'='1", "' or '1'='1"), null);
  assert.ok((await listFiles(db, doctorB)).length > 0, "the table is still there");
});

test("two people use the same invitation at the same moment: only one gets in", async () => {
  const id = (await createFile(db, doctorB, profile, scenario))!;
  const code = (await inviteCode(db, doctorB, id))!;
  const people = await Promise.all(["race-1", "race-2", "race-3"].map((name) => account(name, "patient")));
  await Promise.all(people.map((person) => joinWithCode(db, person, code)));
  const inside = await Promise.all(people.map(async (person) => (await listFiles(db, person)).length));
  assert.equal(inside.reduce((sum, files) => sum + files), 1);
});
