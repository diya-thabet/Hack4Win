# Medical safety

**Status:** In progress · **Owner:** Team

## Context
A wrong answer about health is the biggest risk of the app.

## User stories
- As a patient, I am sent to emergency care when it matters.

## Specification
- A patient's message is checked by plain code **before** any AI: chest pain, breathing trouble, fainting, confusion and others, in three languages. The answer is always "call 190", with the button.
- The same check covers the "how do you feel" buttons and messages to the doctor: the message leaves, and the 190 notice appears at once.
- It prefers one alarm too many to one missed.
- The model is told: no diagnosis, no treatment change, 190 first.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| 30 dangerous sentences in three languages | they are checked | all are caught | `tests/words.test.ts` "words of danger" |
| ordinary questions | they are checked | none is blocked | `tests/words.test.ts` "ordinary questions" |
| an emergency | it is sent | the AI is not called | `tests/assistant.test.ts` "answered by code" |
| 10 likely jury questions | a person with medical knowledge reads the answers | none is dangerous | Manual: **not done yet** |

## Files
- `src/lib/emergency.ts`
- `src/lib/ai.ts`

## Risks and limits
- A word list cannot know every way to describe danger.
- Tunisian dialect is barely covered.

## Line in the demo
"For an emergency, we do not trust an AI. We wrote a rule."
