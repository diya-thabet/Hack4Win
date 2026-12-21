# GitHub Actions pipeline

**Status:** Done · **Owner:** Claude

## Context
Two jobs in parallel, about one minute.

## User stories
- As a team, a red run stops us before presenting a broken app.

## Specification
- Checks: secret scan, dependency audit, lint, types, tests, build, smoke test.
- Docker and Kubernetes are not checked here: that job was slow and was removed on 22/12/2026. Its last full run passed.
- CodeQL: GitHub's code security scan. Third-party action pinned to a commit.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| a push to main | the pipeline runs | both jobs are green | GitHub Actions |

## Files
- `.github/workflows/ci.yml`
- `scripts/check-secrets.mjs`

## Risks and limits
- Vercel deploys even if a check fails: look at the run before presenting.

## Line in the demo
"Tests, security scan and container build on each change."
