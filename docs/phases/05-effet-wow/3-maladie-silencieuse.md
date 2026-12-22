# "He says: I feel well. His body says something else."

**Status:** Done · **Owner:** Claude

## Context
People often wait for pain before they see a doctor. Some illnesses give no pain. A doctor of the jury spoke about this and about empathy.

## Evidence (read before quoting)
- **Tunisia, high blood pressure** (blood pushes too hard on the vessels, usually without pain): among 8007 adults aged 35 to 70, 30.6% had it, and only 38.8% of them knew. Ben Romdhane et al., Hypertension Research 2012;35:341-7. https://pubmed.ncbi.nlm.nih.gov/22129519/
- **Silent heart attacks**: in the Framingham study, more than 25% of 708 heart attacks were found only on a routine ECG (recording of the heart's electricity); almost half of those had given no symptom. Kannel and Abbott, NEJM 1984;311:1144-7. https://pubmed.ncbi.nlm.nih.gov/6482932/
- **Empathy**: a review links it to patients who are more satisfied, follow care better and are less anxious. Derksen et al., British Journal of General Practice 2013;63(606).

These explain why the project matters. **They do not prove that our twin works.** Our twin was only tested on simulated data.

## Specification
- During an alert, the patient who taps "Je vais bien" is thanked, not blamed. One question follows: what could keep you from seeing a doctor? Four answers: no pain, fear, cost, not wanting to bother.
- The doctor sees both sides together: what the patient feels, what the body shows, and what holds the patient back.
- When the patient taps "Je vais bien" during an alert, the open file fills the doctor's screen with both sides, in very large letters, with two low notes. "Voir le dossier" closes it. It opens once per answer.
- After that, the same card stays at the top of the summary: no scrolling.
- Two higher notes play when a new alert starts. The speaker button next to the light/dark button turns sound off. Browsers allow sound only after a first click on the page.
- "Said nothing" is never shown as "feels well".
- "Préparer un message" drafts a kind answer to that exact worry. The doctor edits and sends it.
- Putting the follow-up back to hour 0 clears these answers from the card; the messages stay.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| a patient's answer | it is saved | it keeps the hour, computed by the server | `tests/access.test.ts` |
| a doctor or a stranger | they try to answer for the patient | refused | `tests/access.test.ts` |
| the follow-up restarts | the doctor opens the file | the card starts empty | `tests/access.test.ts` |

## Files
- `src/components/app/Moment.tsx`, `src/lib/sound.ts`, `src/lib/signals.ts`, `src/components/app/SilentSignal.tsx`, `src/components/app/PatientSections.tsx`

## Line in the demo
"L'IA ne remplace pas l'empathie du médecin. Elle lui laisse le temps d'en avoir."
