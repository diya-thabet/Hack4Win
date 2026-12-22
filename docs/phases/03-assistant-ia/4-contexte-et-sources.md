# One linked context, with numbered sources

**Status:** Done · **Owner:** Claude

## Context
A doctor cannot trust an AI answer without knowing what it rests on. So the AI reads one numbered list of facts, and quotes the numbers.

## User stories
- As a doctor, I see everything known about my patient in one place: body, words, mood, my decisions.
- As a doctor, I see which facts are connected, and which facts the AI used.
- As a doctor, I record a decision and find later what was known at that moment.

## Specification
- Tab **"Vue d'ensemble"**. Facts are in five groups: the person, their body, what they say, mood and emotions, the doctor's decisions.
- **Links are found by code, not by AI.** Nine rules, for example: feels well + body changed; fear or cost + alert (care may be delayed); effort + fast pulse (measure again at rest); treated hypertension + lower pressure than usual (a "good" number can be a drop); operation + higher temperature; low mood; an emotion nobody answered.
- The AI (chat, reports, "Relier les faits") must quote facts as `[4]`. Code removes any number that does not exist, then prints the list of quoted facts and how many were received. If nothing is quoted, the text says so and asks to check it.
- Decisions are saved in the `decisions` table with a copy of the facts of that hour. They become facts for the AI. The patient never sees them, not even through the patient's assistant.
- Starting the 48 hours again sets old decisions aside.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| a source number that does not exist | the AI quotes it | it is removed | `tests/empathy.test.ts` |
| any language | facts and links are built | complete, no patient name | `tests/empathy.test.ts` |
| another doctor, or the patient | they read or add a decision | refused | `tests/access.test.ts`, `scripts/smoke.mjs` |
| no AI | the analysis is asked | the links found by code are shown | `tests/empathy.test.ts` |

## Files
- `src/lib/facts.ts` (`contextOf`, `withSources`), `src/lib/writing.ts` (`writeAnalysis`), `src/app/api/context/route.ts`
- `src/components/app/Overview.tsx`, `src/server/patients.ts` (`saveDecision`, `listDecisions`)

## Risks and limits
- Code checks that a source exists, not that the sentence uses it correctly. The doctor can check: the fact is printed below.
- The link rules were written by us. **A medical person must read them.**
- A saved decision keeps the language it was written in.

## Line in the demo
"L'IA ne dit pas seulement ce qu'elle pense. Elle montre sur quoi elle s'appuie."
