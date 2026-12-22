# Alarm box on the doctor's desk

**Status:** App and API done. Box built and filmed; full test list not done yet · **Owner:** Claude (app), teammate (ESP8266)

## Context
An alert on a closed screen helps nobody. A small box with a red light, a buzzer, a screen and a button brings it into the room.

## User stories
- As a doctor, I choose which patients the box watches.
- As a doctor, I press one button to say "I know": the sound stops and I decide what to do.
- As a teammate, I can build the box before the app is ready.

## Specification
- Degree: **1** the twin saw a change, **2** the hospital score (NEWS2) asks for urgent help, **3** the score is 7 or more, or the patient wrote words of danger.
- "Seen" silences what was seen, never something worse or newer. It does not close the alert.
- Back to normal, or a new run: the next problem rings again.
- The box has its own code; the doctor who types it owns the box. Only a hash of the code is stored.
- The box receives the name, the degree and one measurement of the chosen patients. Nothing else.
- The app says when the box stops answering (20 seconds).
- The page shows a working copy of the box's screen.
- Program of the box: [Embedded Code](../../../Embedded%20Code/README.md). A printed circuit board is drawn for a future product, not made yet.
- Technical guide: [BOITIER-API.md](../../BOITIER-API.md).

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| a patient the doctor did not choose | they have an alert | the box stays silent | `tests/access.test.ts` "alarm box" |
| another doctor, or a patient | they try to choose, silence or link | it is refused | `tests/access.test.ts` "alarm box" |
| an alert already seen | the patient gets worse, or writes again | the box rings again | `tests/access.test.ts` "alarm box" |
| any name, in Arabic too | it is shown | plain letters, 16 at most | `tests/box.test.ts` |
| a simulated box | Hédi's 48 hours run | rings, button, "Vu à" in the app | Manual: done with `scripts/box.mjs` |
| the real box | the test list of the guide | everything passes | Manual: ring, button and "Vu" seen on the film of 22/12; **full list not done yet** |

## Files
- `src/lib/alarm.ts`, `src/lib/box.ts`, `src/server/device.ts`
- `src/app/api/device/`, `src/components/app/AlarmBox.tsx`
- `scripts/box.mjs`

## Risks and limits
- A demo object, not a medical alarm: no battery, no second network, nobody is warned if the doctor is away.
- A patient's name is visible on the desk. A real service would show a room or a number.
- Arabic names are written in Latin letters by a simple rule: the result is approximate.

## Line in the demo
"The doctor does not watch a screen. The patient calls them."
