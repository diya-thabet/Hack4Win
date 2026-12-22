# GitHub Actions pipeline

**Status:** Done · **Owner:** Claude

## Context
Three jobs in parallel, under two minutes.

## User stories
- As a team, a red run stops us before presenting a broken app.

## Specification
- Checks: secret scan, dependency audit, lint, types, tests, build, smoke test.
- Infrastructure files: the Dockerfile follows good practice, the Kubernetes files are valid, the alerts fire when they must, the load balancer settings are valid.
- The image is not built and no cluster starts here: that job was slow and was removed on 22/12/2026. Do it by hand (`pnpm ops`, `k8s/README.md`).
- CodeQL: GitHub's code security scan. Third-party action pinned to a commit.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| a push to main | the pipeline runs | the three jobs are green | GitHub Actions |

## Files
- `.github/workflows/ci.yml`
- `scripts/check-secrets.mjs`

## Risks and limits
- Vercel deploys even if a check fails: look at the run before presenting.

## Line in the demo
"Tests, a security scan and a check of the servers' files on each change."
