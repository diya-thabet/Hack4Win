# Tests

**Status:** Done · **Owner:** Claude

## Context
34 short tests protect what the demo promises. They run in a few seconds.

## User stories
- As a developer, I know a change broke the demo before the jury does.

## Specification
- Unit tests with the Node test runner: score limits, alert timing, access rights (on a real PostgreSQL), forms, clock, languages, danger words, assistant.
- Smoke test: start the built app and act like people: sign up, log in, start a demo, try to open someone else's patient. Runs three times in CI: directly, in Docker, in Kubernetes.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| a change | `pnpm test` runs | 34 tests pass | CI |
| the built app | `pnpm smoke` runs | it passes | CI |

## Files
- `tests/`
- `scripts/smoke.mjs`
- `tsconfig.test.json`

## Risks and limits
- No automated browser tests: screens are checked by hand, to keep the pipeline fast.

## Line in the demo
"Every push is checked."
