# Doctor screen

**Status:** Done · **Owner:** Claude

## Context
The clinician follows several patients.

## User stories
- As a doctor, I see first who needs me.
- As a doctor, I compare the usual score with the twin.
- As a doctor, I write to the patient.

## Specification
- `/medecin`: patients sorted by risk, each with a face; a stage with the status, the 3D twin and five measurements; the race between the hospital score and the twin on one clock, which can be dragged to any hour; reasons and advice; five traces with the previous day; messages and profile.
- This window drives the clock; it pauses at hour 12.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| three patients | one alerts | that one is listed first | `tests/patients.test.ts` "come first" |
| the clock at hour 11 | it advances | it pauses at hour 12 | `tests/session.test.ts` "clock pauses" |
| the page | it is requested | it answers 200 | `scripts/smoke.mjs` |
| a running simulation | I press play | the banner changes at hour 12 | Manual: browser, checked 21/12 |

## Files
- `src/app/medecin/page.tsx`
- `src/components/PatientTabs.tsx`
- `src/components/Stage.tsx`
- `src/components/Race.tsx`
- `src/components/AlertDetails.tsx`
- `src/components/Traces.tsx`

## Risks and limits
- The clock only moves while this window is open.

## Line in the demo
"Twelve hours: the twin alerts. The score says nothing yet."
