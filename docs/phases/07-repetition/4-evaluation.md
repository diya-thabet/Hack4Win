# The page "Comment on le sait ?"

**Status:** Done · **Owner:** Claude

## Context
A researcher in the jury will ask for results. We show them, including the bad ones.

## User stories
- As a jury member, I see how often the twin alerts, next to three other methods.
- As a jury member, I repeat the test myself with new virtual patients.

## Specification
- Public page `/fr/evaluation`. First table: 200 virtual patients per line, always the same. The button calculates 50 new ones per line in the browser (1 to 2 seconds).
- Then: what we do not know, how the AI is watched, and the published methods we follow (NEWS2, SAED, NURSE, ECCS, PHQ-2) with links.
- Red numbers are wrong answers: a missed illness or a false alert.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| no login | the page opens | it is shown in three languages | `scripts/smoke.mjs` |
| the terminal | `pnpm evaluate` | the same table | Manual |

## Files
- `src/lib/evaluate.ts`, `src/app/[lang]/(public)/evaluation/page.tsx`, `src/components/public/Evaluation.tsx`

## Risks and limits
- Simulated patients only. We wrote both the patients and the detector.
- With 50 patients the numbers move by several points at each try.

## Line in the demo
"Quatre heures d'effort trompent notre jumeau. C'est pour cela que l'application pose la question au patient."
