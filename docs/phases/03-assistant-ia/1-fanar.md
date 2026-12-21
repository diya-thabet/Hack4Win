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
- Names and measurements are never sent automatically. The screen asks people not to write names.
- `POST /api/chat`, login required, 1000 characters, 20 questions a minute.
- Saved answer if there is no key, `DEMO_MODE=true`, or Fanar fails. A label always says where the answer came from.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| demo mode | a question is asked | no call leaves the app | `tests/assistant.test.ts` "demo mode" |
| Fanar fails | a question is asked | a saved answer in the right language | `tests/assistant.test.ts` "fails" |
| no login | the API is called | it answers 401 | `scripts/smoke.mjs` |

## Files
- `src/lib/ai.ts`
- `src/lib/demo.ts`
- `src/app/api/chat/route.ts`
- `src/components/shared/Assistant.tsx`

## Risks and limits
- The key must also be set in Vercel for the live site.
- The question itself goes to Fanar, so it must not hold private data.

## Line in the demo
"One AI watches the body, another explains it."
