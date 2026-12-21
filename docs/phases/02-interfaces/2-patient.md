# Patient screen

**Status:** Done · **Owner:** Claude

## Context
The patient at home, on a phone.

## User stories
- As a patient, I know whether my measurements are usual.
- As a patient, I report how I feel with one tap.
- As a patient, I can call for help at once.

## Specification
- `/patient`: one status, a SAMU 190 call button, four feelings, my measurements, messages, assistant.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| a phone 375 pixels wide | the page opens | nothing overflows sideways | Manual: browser, checked 21/12 |
| the doctor window open | I tap a feeling | the doctor sees it at once | Manual: two tabs, checked 21/12 |
| a running simulation | I send a message | the clock keeps running | Manual: two tabs, checked 21/12 |

## Files
- `src/app/patient/page.tsx`
- `src/components/Messages.tsx`
- `src/lib/useSession.ts`
- `src/lib/session.ts`

## Risks and limits
- Messages stay in one browser: a demonstration, not a real link between devices. "Your care team is warned" is simulated.

## Line in the demo
"Here is what Hédi sees on his phone."
