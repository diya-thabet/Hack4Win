# Who can see what

**Status:** Done · **Owner:** Claude

## Context
Health data must reach only the right people.

## User stories
- As a patient, only my doctor sees my file.
- As a doctor, I invite a patient with a code.

## Specification
- A new doctor sees nobody. A file belongs to the doctor who created it.
- The doctor creates a code (QR and letters). It works once, for one patient. A new code cancels the old one.
- Every read and every action checks the owner inside the database query, on the server. Hiding a button is never the protection.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| doctor B | they try to read, write, change or delete a file of doctor A | all are refused | `tests/access.test.ts` "another doctor" |
| a used code | someone else tries it | it is refused | `tests/access.test.ts` "works once" |
| a patient | they try doctor actions | all are refused | `tests/access.test.ts` "only their own file" |
| no login | a private page or the API is opened | no patient data is sent | `scripts/smoke.mjs` |

## Files
- `src/server/patients.ts`
- `src/server/file-actions.ts`
- `src/app/api/live/route.ts`
- `src/components/app/InvitePanel.tsx`

## Risks and limits
- One doctor per file: sharing between colleagues is not built.
- No log of who opened a file. Real use needs one.

## Line in the demo
"A doctor sees only their own patients. We tested the opposite."
