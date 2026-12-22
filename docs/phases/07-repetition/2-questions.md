# Jury questions

**Status:** In progress · **Owner:** Team

## Context
Short honest answers. Admitting a limit before the jury finds it earns trust.

## User stories
- As any teammate, I can answer in under 20 seconds.

## Specification

### AI researcher
- **Where is the data from?** Simulated. The method is tested, not its medical value. Next step: a public hospital dataset, then a study with doctors.
- **Why Isolation Forest and not deep learning?** One patient gives 168 hours of data. A small model that learns from normal days only is enough, and we can explain it.
- **Does the forest beat a simple rule?** Hardly, on our data: the simple rule alerts about 1 hour earlier; the forest gives fewer false alerts during long physical effort (73% instead of 100%). `pnpm evaluate` shows it. Say it before they ask.
- **How do you stop the AI from inventing?** Code writes the numbers of a report, a rule filter reads the text, a second AI judges answers to patients, a doctor approves reports and messages.
- **How do I know what the AI used?** Each fact has a number. The AI quotes it, code removes numbers that do not exist and prints the facts quoted.
- **How is empathy measured?** With ECCS, a published scale. The AI answers one yes/no question per reply, code calculates. 24 of 24 on our own small test; not compared with experts.
- **What about "ignore your instructions"?** We tried five attacks. It gave no diagnosis, dose or false reassurance. Not proof for every attack.

### Teaching
- **What does a student learn?** To compare a patient with themselves, to question before alerting, and to answer fear before giving instructions.
- **Did students test it?** Not yet. Next step: one class, with a short test before and after.

### Doctor
- **Who wrote the prevention advice?** We did, from WHO and NHS pages linked under each tip. No AI. A medical person must check it.
- **Which illness?** None is named: the app says "examine this patient". The demo looks like an early infection after surgery (to confirm with a medical person).
- **False alerts?** Rare in calm simulated patients. But 4 hours of physical effort trigger one in about 3 patients out of 4. That is why the app asks the patient, and a doctor decides.
- **Can a machine judge empathy?** No. It sees words, not sincerity. It is a private mirror for the doctor: nobody else sees it and nothing is saved.
- **Do you diagnose depression?** No. Two optional questions (PHQ-2) tell the doctor when to talk about mood.
- **Which standards?** NEWS2, SAED for reports, NURSE and ECCS for listening, PHQ-2 for mood. We follow published methods; we are not certified.
- **Does it replace NEWS2?** No. NEWS2 is a proven hospital score; we show both.
- **Too many alerts tire doctors.** True: one alert per episode, with its reasons.

### Mechanical engineer
- **Why "twin"?** Like an engine: a model of this one, compared with its live measurements to see a drift early. Ours is a statistical model, not a physical simulation of the body.
- **Which sensors?** None connected yet. Watch, oxygen clip and blood pressure cuff would send the same five numbers.
- **A sensor breaks?** A slightly wrong value does nothing: at least two measurements must move, three hours in a row. One *dangerous* value alerts at once, even if the sensor is wrong: the doctor is asked to measure again. A missing value is not handled yet.
- **Can you predict the future?** We extend the last 12 hours and give a range, never one hour. On 200 simulated patients the real hour was inside about 3 times out of 4. It says what happens if nobody acts.
- **Where does the normal week come from?** The patient wears the watch at home during the week before the operation. An emergency patient has no such week: this is a limit.
- **Does the film measure my pulse?** It counts your touches, like a nurse with a watch. It is not a medical measurement, and nothing is saved.

### Everyone
- **Medical device?** No, a prototype.
- **18 hours earlier?** For Hédi, in our simulation only.
- **Privacy?** Fictional patients. Name and city are not sent to the AI. A patient can refuse that the AI reads their messages. Real use needs consent first, certified hosting and legal approval.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| each question | is asked in practice | the answer takes under 20 seconds | Manual: not done yet |

## Files
- `docs/SCENARIO-DEMO.md`, `src/lib/evaluate.ts`

## Risks and limits
- Never claim clinical validation.

## Line in the demo
Questions
