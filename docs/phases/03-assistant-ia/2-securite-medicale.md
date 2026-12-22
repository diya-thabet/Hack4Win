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
- **Second layer:** Fanar also acts as a judge. It reads the patient's question (is this an emergency?) while the answer is written, then reads the answer (does it order a medicine, state an illness as certain, or wrongly reassure?). Word list or judge: either one can stop a text. Without internet, the word list works alone.
- **Third layer:** for reports and messages, the doctor approves.
- Asked for something else than health, or for its instructions, the assistant refuses.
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
- `src/lib/guard.ts`, `src/lib/judge.ts`, `tests/guardrails.test.ts`

## Risks and limits
- Measured on 99 phrases written by us, some used to improve the rules: on phrases it had never seen, the word list caught only about half. The judge caught 35 of 36 dangers and 31 of 31 bad answers, with 1 false alarm in 32 harmless texts. A small test by the authors, not a clinical one.
- Tunisian dialect is covered for common phrases (9albi youja3ni). A native speaker should add more in `tests/guardrails.test.ts`.
- Fanar refuses calls above about 50 a minute (seen in our tests). One patient question uses 3.

## Line in the demo
"Three checks: a rule, a second AI, and a doctor."
