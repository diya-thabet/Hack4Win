# Hospital reference score (NEWS2)

**Status:** Done · **Owner:** Claude

## Context
NEWS2 is a score used in hospitals: each measurement earns points when it leaves fixed limits for adults. It is our comparison.

## User stories
- As a clinician, I compare the twin with a tool I already know.

## Specification
- Limits copied from the Royal College of Physicians chart (`docs/NEWS2.md`).
- Urgent when the total is 5 or more, or any single item scores 3.
- Only SpO2 scale 1.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| a normal reading | it is scored | the total is 0 | `tests/news2.test.ts` "scores 0" |
| values on each side of a limit | they are scored | the points match the chart | `tests/news2.test.ts` "limits" |
| the demo patient | time passes | NEWS2 turns urgent at hour 30 | `tests/twin.test.ts` "hour 30" |

## Files
- `src/lib/news2.ts`

## Risks and limits
- It is not made for patients at home; say it is a reference, not a rival product.

## Line in the demo
"The usual score still says zero."
