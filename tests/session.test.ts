// What the doctor and patient screens share.
import assert from "node:assert/strict";
import { test } from "node:test";
import { INITIAL, parseSession, reduce, type Session } from "../src/lib/session";

const tick = (state: Session) => reduce(state, { type: "advance", last: 48, pauseAt: 12 });
const say = (state: Session, text: string) =>
  reduce(state, { type: "send", message: { from: "patient", patientId: "hedi", text } });

test("the clock pauses at the alert hour and stops at the end", () => {
  const atEleven = { ...INITIAL, hour: 11, running: true };
  assert.deepEqual([tick(atEleven).hour, tick(atEleven).running], [12, false]);
  assert.equal(tick({ ...INITIAL, hour: 20, running: true }).running, true);
  assert.equal(tick({ ...INITIAL, hour: 48, running: true }).hour, 48);
});

test("moving to an hour stops the clock there", () => {
  const moved = reduce({ ...INITIAL, hour: 5, running: true }, { type: "seek", hour: 30 });
  assert.deepEqual([moved.hour, moved.running], [30, false]);
});

test("a message is stamped with the hour; an empty one is ignored", () => {
  const sent = say({ ...INITIAL, hour: 7 }, "  Bonjour  ");
  assert.deepEqual(sent.messages, [{ from: "patient", patientId: "hedi", text: "Bonjour", hour: 7 }]);
  assert.equal(say(INITIAL, "   "), INITIAL);
});

test("long conversations keep the latest 50 messages, 500 characters each", () => {
  let state = INITIAL;
  for (let i = 0; i < 60; i++) state = say(state, `${i} ${"x".repeat(600)}`);
  assert.equal(state.messages.length, 50);
  assert.equal(state.messages[0].text.slice(0, 3), "10 ");
  assert.equal(state.messages[0].text.length, 500);
});

test("restart clears the run but keeps the edited profiles", () => {
  const profile = { name: "A", age: 40, city: "", context: "", history: "" };
  const state = reduce(say({ ...INITIAL, hour: 30 }, "a"), { type: "saveProfile", id: "hedi", profile });
  const fresh = reduce(state, { type: "restart" });
  assert.deepEqual([fresh.hour, fresh.messages.length, fresh.profiles.hedi.name], [0, 0, "A"]);
});

test("damaged saved data gives a fresh session", () => {
  for (const raw of [null, "", "not json", '{"hour":-1,"messages":[]}', '{"hour":3}', "null"])
    assert.deepEqual(parseSession(raw), INITIAL, String(raw));
  assert.equal(parseSession('{"hour":3,"messages":[],"running":true}').running, false);
});
