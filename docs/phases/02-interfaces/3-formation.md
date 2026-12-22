# Class training

**Status:** Done · **Owner:** Claude

## Context
The same twin that follows a patient also trains the next doctors. A lesson has five steps and no login.

## User stories
- As a student, I decide for each patient whether to raise the alarm, and I may question the patient first.
- As a student, I answer a frightened patient and see whether my answer meets the fear.
- As a professor, I get three questions for the class and results that can be printed.

## Specification
| Step | Case | What it teaches |
|---|---|---|
| 1 | Woman, 58, after gallbladder surgery, getting worse, says she is fine | No pain does not mean no illness |
| 2 | Man, 52, high blood pressure, 4 hours of physical effort from hour 16 | Ask, then measure at rest. **The twin itself gives a false alert here, and the app says so** |
| 3 | Woman, 31, runner, stable, resting pulse of 47 | Compare a patient with themselves |
| 4 | A patient afraid of going back to hospital | Answer the emotion first (NURSE, ECCS scale from 0 to 6) |
| 5 | Results: good decisions, illnesses missed, false alerts | |

- Alerting is right only for case 1, from hour 6 and before the hospital score. Never alerting gives 2 good cases of 3; alerting every time gives 1.
- No colour or status gives the answer away before the student decides.
- "Ask the patient" pauses the case. Before the effort starts, every patient says the same.
- Step 4: word rules score the reply; if they see no empathy, the AI answers one yes/no question (at most 20 calls a minute for the whole app). Offline, the word rules answer alone.
- Nothing is saved.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| the three cases | the twin reads them | one illness seen early, one false alert, one calm | `tests/training.test.ts` |
| a student who always or never alerts | the lesson ends | neither gets full marks | `tests/training.test.ts` |
| "Venez demain à 8 h" | it is checked | "Sa peur n'a pas reçu de réponse" | Manual: browser, checked 22/12 |

## Files
- `src/components/training/`, `src/lib/training.ts`, `src/app/api/practice/route.ts`

## Risks and limits
- Three invented cases, always in the same order. A medical teacher must check the texts.
- The score of step 4 starts a discussion. It is not a grade.
- Not tested with real students yet.

## Line in the demo
"Would you raise the alarm? Ask him first."
