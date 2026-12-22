# AI models

**Status:** Done · **Owner:** Claude

## Context
The app uses two kinds of artificial intelligence.

## User stories
- As a patient or a doctor, I chat with the assistant in my language.
- As a presenter, I am safe if the internet fails.

## Specification
- **Isolation Forest**: trained in the app on each patient's normal week, it finds unusual hours. Written by us, no outside service. See phase 01.
- **Fanar** (language model from Qatar): answers in the chat page. It remembers the last 8 messages of the conversation; nothing is stored by us.
- **It reads the patient's file.** The browser only sends the patient's id. The server checks the right to see this patient, then gives the AI: age, situation, past problems, measurements now and usual, alert, score, what the patient said. Nothing after the current hour.
- **The name and the city are not sent.** Names of the doctor's patients are also removed from the questions. Free text (situation, messages) is sent, so it must not hold other private details.
- **The AI does not write numbers in reports.** Code writes them. A filter (`guard.ts`) then removes sentences with an invented number, a treatment change, or false reassurance during an alert. It is a list of rules, not a proof: the doctor reads everything.
- `POST /api/chat`, login required, 1000 characters, 20 questions a minute.
- Saved answer if there is no key, `DEMO_MODE=true`, or Fanar fails. A label always says where the answer came from.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| demo mode | a question is asked | no call leaves the app | `tests/assistant.test.ts` "demo mode" |
| Fanar fails | a question is asked | a saved answer in the right language | `tests/assistant.test.ts` "fails" |
| a doctor asks about another doctor's patient | the API is called | 404, nothing is read | `tests/access.test.ts`, `scripts/smoke.mjs` |
| any file | it is given to the AI | no name, nothing from the future | `tests/writing.test.ts` |
| no login | the API is called | it answers 401 | `scripts/smoke.mjs` |

## Files
- `src/lib/ai.ts`
- `src/lib/facts.ts` (what the AI may read)
- `src/lib/guard.ts` (what is removed)
- `src/lib/fanar.ts`
- `src/lib/demo.ts`
- `src/app/api/chat/route.ts`
- `src/components/shared/Assistant.tsx`

## Risks and limits
- The key must also be set in Vercel for the live site.
- Real patients would need consent and an agreement with the AI provider. This prototype uses fictional patients.

## Line in the demo
"One AI watches the body, another explains it."
