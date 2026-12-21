# GitHub Actions pipeline

**Status:** Done · **Owner:** Claude

## Context
Three jobs in parallel, about two minutes.

## User stories
- As a team, a red run stops us before presenting a broken app.

## Specification
- Checks: secret scan, dependency audit, lint, types, tests, build, smoke test.
- Docker: Kubernetes files render, image builds, the smoke test passes in the container, then on a `kind` cluster with its own PostgreSQL.
- CodeQL: GitHub's code security scan. Third-party action pinned to a commit.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| a push to main | the pipeline runs | all three jobs are green | GitHub Actions |

## Files
- `.github/workflows/ci.yml`
- `scripts/check-secrets.mjs`

## Risks and limits
- Vercel deploys even if a check fails: look at the run before presenting.

## Line in the demo
"Tests, security scan and container build on each change."
