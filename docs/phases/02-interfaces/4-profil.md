# Digital patient profile

**Status:** Done · **Owner:** Claude

## Context
The subject asks to create a digital profile.

## User stories
- As a doctor, I correct a patient's details.

## Specification
- Edit name, age, city, situation, past health problems. Kept in the browser.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| an empty name or age 200 | I save | the form says what is wrong | `tests/patients.test.ts` "believable age" |
| an edited profile | the simulation restarts | the edit stays | `tests/session.test.ts` "restart" |

## Files
- `src/components/ProfileCard.tsx`
- `src/components/ProfileForm.tsx`
- `src/lib/profile.ts`

## Risks and limits
- Editing existing patients only; adding a new one is not built.

## Line in the demo
"Each twin starts with a profile."
