# Training screen

**Status:** Done · **Owner:** Claude

## Context
The same case as a lesson.

## User stories
- As a student, I decide when to raise the alarm.
- As a professor, I get a discussion question.

## Specification
- `/training`: hints hidden until done; correction shows student, twin and NEWS2 hours.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| a student who has not answered | the case runs | no colour or status gives it away | Manual: browser |
| an answer at hour 15 | the correction shows | it says after the twin, before the score | Manual: browser, checked 21/12 |

## Files
- `src/app/[lang]/(public)/training/Training.tsx`
- `src/components/public/Correction.tsx`
- `src/lib/verdict.ts`

## Risks and limits
- One case only.

## Line in the demo
"Would you have seen it in time?"
