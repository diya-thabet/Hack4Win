# Doctor space

**Status:** Done · **Owner:** Claude

## Context
One subject per page, instead of everything on one dashboard.

## User stories
- As a doctor, I see at once who needs me.
- As a doctor, I find a patient, open the file and write to them.

## Specification
- Side menu: Today, Patients, Messages, Epicurus (AI), Medical words, My account. The menu face laughs only if every patient is as usual.
- **Today** shows only alerts and unread messages.
- **Patients**: search, alerts first, add a patient.
- **File**, four sections: summary (3D twin, race against the hospital score, reasons, advice), measurements, messages, file (details, invitation, deletion).
- The simulation pauses alone at the alert (hour 12 for Hédi).

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| three patients | one alerts | that one is first | `tests/patients.test.ts` "come first" |
| a running clock | the alert hour comes | it pauses | `tests/words.test.ts` "clock stops" |
| Hédi | I press play | the state changes at hour 12 | Manual: browser, 22/12 |

## Files
- `src/app/[lang]/doctor/`
- `src/components/app/`
- `src/components/twin/`

## Risks and limits
- Measurements are simulated: no real sensor is connected.

## Line in the demo
"Twelve hours: the twin alerts. The score says nothing yet."
