# Tests

**Status:** Done · **Owner:** Claude

## Context
The full plan, with risks, techniques, results and limits, is in [7-plan-de-test.md](7-plan-de-test.md). This page is the short version.

## User stories
- As a developer, I know a change broke the demo before the jury does.

## Specification
| Command | What it does | Time |
|---|---|---|
| `pnpm test` | 110 tests: 63 on one rule at a time, 47 with the database or a fake AI | 20 s |
| `pnpm coverage` | The same, and refuses less than 90 % of the branches (96.6 % on 22/12/2026) | 20 s |
| `pnpm mutate` | Plants 349 small bugs and counts how many the tests notice (89 %) | 40 s |
| `pnpm smoke` | 7 scenarios through the network on the built app | 15 s |
| `pnpm e2e` | 8 journeys in a real Chrome, in three languages | 50 s |
| `pnpm load` | 50 people at once for 20 seconds | 25 s |

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| a change | it is pushed | tests, coverage, network scenarios and browser journeys pass | CI |
| a planted bug | the tests run | at least 80 % are noticed | `pnpm mutate`, by hand |

## Files
- `tests/`, `scripts/smoke.mjs`, `scripts/e2e.mjs`, `scripts/chrome.mjs`
- `scripts/mutate.mjs`, `scripts/mutant.cjs`, `scripts/load.mjs`

## Risks and limits
- Simulated patients: tested does not mean medically proven.

## Line in the demo
"We planted 349 bugs in our own code. Our tests found 311."
