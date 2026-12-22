# Application protection

**Status:** Done · **Owner:** Claude

## Context
Basic protection of a public prototype.

## User stories
- As the owner, one visitor cannot use up the AI quota quickly.

## Specification
- Security headers (no framing, no content sniffing).
- Keys only in `.env.local` and hosting settings; `.env*` excluded from the image.
- Limits on login, sign-up, codes and questions, counted in the database, so they hold with several servers.
- Private pages are never cached; logout clears the page from memory.
- Login and access rules: phase 08.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| the built app | the home page is requested | the headers are present | `scripts/smoke.mjs` |
| 25 quick requests | they are sent | the server answers 429 | `scripts/smoke.mjs` |

## Files
- `next.config.ts`
- `.dockerignore`

## Risks and limits
- **Not ready for real patients.** Hosting real health data also needs legal approval, certified hosting, an access log and medical validation.

## Line in the demo
"Built like a real product, with fictional patients only."
