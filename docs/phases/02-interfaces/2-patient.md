# Patient space

**Status:** Done · **Owner:** Claude

## Context
The patient at home, on a phone.

## User stories
- As a patient, I know whether my measurements are usual.
- As a patient, I say how I feel with one tap.
- As a patient, I can call for help at once.

## Specification
- Bottom bar under the thumb: Today, Measurements, Messages, Epicurus (AI), Medical words, My account.
- **Today**: one face, one sentence, the SAMU 190 button, four feelings.
- A patient without a doctor sees one thing: where to enter the code.
- Messages reach the doctor on another device within about 2 seconds.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| a phone 375 pixels wide | the pages open | nothing overflows sideways | Manual: browser, 22/12 |
| a feeling | I tap it | the doctor has an unread message | `tests/access.test.ts` "reach the other side" |
| a demo code | I scan it | I see the fictional patient | Manual: browser, 22/12 |

## Files
- `src/app/[lang]/patient/`
- `src/components/app/PatientSections.tsx`
- `src/components/shared/Messages.tsx`

## Risks and limits
- No notification when the app is closed.

## Line in the demo
"Here is what Hédi sees on his phone."
