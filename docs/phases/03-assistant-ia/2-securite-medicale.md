# Medical safety

**Status:** In progress · **Owner:** Team

## Context
A wrong answer about health is the biggest risk of the demo.

## User stories
- As a patient, I am sent to emergency care when it matters.

## Specification
- Instructions forbid diagnosis and treatment changes.
- Chest pain, breathing trouble, faintness or confusion: SAMU 190 first.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| any question | the model is called | the instructions include 190 and no diagnosis | `tests/assistant.test.ts` "emergency number" |
| 10 likely jury questions | a person with medical knowledge reads the answers | none is dangerous | Manual: **not done yet** |

## Files
- `src/lib/ai.ts`

## Risks and limits
- A language model can still answer badly. Rehearse the exact questions.

## Line in the demo
"It informs; the doctor decides."
