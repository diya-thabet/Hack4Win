# Application protection

**Status:** Done · **Owner:** Claude

## Context
Basic protection of a public prototype.

## User stories
- As the owner, one visitor cannot use up the AI quota quickly.

## Specification
- Security headers (no framing, no content sniffing).
- Keys only in `.env.local` and hosting settings; `.env*` excluded from the image.
- 20 questions per minute per visitor, held in each server's memory.
- 4000 characters per question.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| the built app | the home page is requested | the headers are present | `scripts/smoke.mjs` |
| 25 quick requests | they are sent | the server answers 429 | `scripts/smoke.mjs` |
| a minute later | a visitor asks again | it is allowed | `tests/patients.test.ts` "request limit" |

## Files
- `next.config.ts`
- `src/lib/rate-limit.ts`
- `.dockerignore`

## Risks and limits
- No login, no database, no real patient data. A real product needs all of the health data rules.

## Line in the demo
"No real patient data is stored."
