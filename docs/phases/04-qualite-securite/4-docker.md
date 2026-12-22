# Docker image

**Status:** Done · **Owner:** Claude

## Context
The same app as a container.

## User stories
- As an evaluator, I can run the app without installing Node.

## Specification
- Multi-stage build, standalone server, non-root user, health check on `/api/health`.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| the Dockerfile | it is built | the smoke test passes in the container | Pipeline run of 22/12/2026, before the job was removed |

## Files
- `Dockerfile`
- `.dockerignore`
- `src/app/api/health/route.ts`

## Risks and limits
- The image holds no key.

## Line in the demo
"It runs on any server."
