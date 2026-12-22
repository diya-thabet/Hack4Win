# Database

**Status:** Done · **Owner:** Claude

## Context
PostgreSQL keeps accounts, files and messages.

## User stories
- As a developer, I start the database with one command.
- As a presenter, the demo works without internet.

## Specification
- On a laptop: `pnpm db` starts PostgreSQL in Docker, reachable from this computer only.
- For the presentation: `pnpm demo` starts the database and the built app, and prints the address for the phone.
- If Docker is off, the app uses PGlite: the same PostgreSQL, running inside the app.
- Live site: the hosted database in `DATABASE_URL`. Without it the app refuses to start its private pages instead of losing data silently.
- Public address: https://medtwin-ia.vercel.app (`laughing-gauss.vercel.app` still works).
- Demo logins online: if `DEMO_PASSWORD` is set on Vercel, each production deployment makes sure the fictional accounts exist (`pnpm seed:online`) and erases nothing. The password is never in the code, because the repository is public. Remove the variable after the event.
- On Vercel: project `laughing-gauss`, Storage, Neon (hosted PostgreSQL), region Frankfurt. Connecting it to the project fills in `DATABASE_URL`; then redeploy. `vercel.json` runs the app in Frankfurt too, next to its database. `/api/ready` answers "ready" when the database works.
- Online there are no test accounts with an easy password: visitors use "Try as a doctor" or create an account.
- Tables are created at the first start. A lock stops two copies doing it together.
- The simulation clock stores only its starting point, so nothing is written while it runs.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| a doctor account | it is deleted | its files and messages go too | `tests/access.test.ts` "erases it" |
| no database | Kubernetes asks if the app is ready | it answers no | `src/app/api/ready/route.ts` |
| a real PostgreSQL in the cluster | the smoke test runs | it passes | Pipeline run of 22/12/2026, before the job was removed |

## Files
- `src/server/db.ts`
- `src/server/schema.ts`
- `compose.yaml`
- `scripts/db.mjs`
- `scripts/demo.mjs`

## Risks and limits
- No automatic backup in Docker or Kubernetes; a hosted database provides it.
- Changing a table later needs a migration tool.

## Line in the demo
"The same database a hospital would use."
