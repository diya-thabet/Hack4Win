# Digital patient profile

**Status:** Done · **Owner:** Claude

## Context
The subject asks to create a digital profile.

## User stories
- As a doctor, I create a patient and correct their details.

## Specification
- Name, age, city, situation, past health problems. Saved in the database.
- A new patient gets a simulated sensor: stable, or with a complication.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| an empty name or age 130 | I save | the form says what is wrong | `tests/patients.test.ts` "believable age" |
| another doctor | they change the profile | it is refused | `tests/access.test.ts` "another doctor" |

## Files
- `src/components/app/ProfileForm.tsx`
- `src/components/app/NewPatient.tsx`
- `src/lib/profile.ts`

## Risks and limits
- The twin of a new patient learns from simulated data.

## Line in the demo
"Each twin starts with a profile."
