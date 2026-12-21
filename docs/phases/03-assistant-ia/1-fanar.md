# Fanar connection

**Status:** Done · **Owner:** Claude

## Context
Fanar is a language model from Qatar, good in Arabic and French.

## User stories
- As a patient, I ask a question in plain French.
- As a presenter, I am safe if the internet fails.

## Specification
- `POST /api/generate` with `{prompt}`, 1 to 4000 characters.
- Saved answer if no key, `DEMO_MODE=true`, slow (10 s) or failing.
- Header `X-Answer-Source` and a label say `live` or `saved`.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| demo mode | a question is asked | no call leaves the app | `tests/assistant.test.ts` "demo mode" |
| Fanar fails | a question is asked | a saved answer appears | `tests/assistant.test.ts` "fails" |

## Files
- `src/lib/ai.ts`
- `src/lib/demo.ts`
- `src/app/api/generate/route.ts`

## Risks and limits
- The key must also be set in Vercel for the live site.

## Line in the demo
"Ask it anything about the measurements."
