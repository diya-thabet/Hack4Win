# Brainstorm

**App name:** MedTwin AI, the title of the subject (changed on 22 December; before: Laughing Epicurus).
Logo: `public/logo.svg`, drawn for this project. **Chatbot name:** Epicurus, the face of the logo. For the pitch:
for the philosopher Epicurus, a good life meant a body without pain and a calm mind.

**Decided (Monday 21 December, evening):** concept A + B, "Twin + Classroom". App, slides and
documentation in French. Present Tuesday evening. No Anthropic key; we may get a Fanar key.

## What the scoring tells us
- Teaching (20 %) and academic use (15 %) make 35 %. The conference is about creative education,
  with the Faculty of Medicine of Monastir. A plain patient dashboard misses this.
- Technical quality is 25 %, so the demo must be coherent, not only pretty.
- Medical professors may judge: no invented medical claims. Data is simulated and we say so.
  The app supports a decision; it does not diagnose.

## The core that every concept needs
- Patient profile and simulated vital signs (heart rate, temperature, blood pressure, SpO2,
  breathing rate).
- **Personal baseline:** the twin learns what is normal for *this* patient and measures drift.
- **Machine learning:** an Isolation Forest trained on the patient's own normal days.
- **Clinical reference:** an early warning score (NEWS2, thresholds to check at the source).
- Dashboard, alerts, and an assistant that explains in plain French.

## Three concepts

| | A. Silent Twin | B. Twin Classroom | C. What-if Twin |
|---|---|---|---|
| Pitch | "The monitor says normal. The twin says: not normal for him." | Students train on a virtual patient who gets worse | Change habits or treatment and see the future |
| Wow moment | Ordinary thresholds stay green while the twin raises an alert | A professor plays against the AI: who spots it first? | Move a slider, the curves change |
| Teaching | Shows why personal baselines matter | Very strong | Medium |
| Risk | Others may build something close | Needs a good scenario | Predictions are hard to justify to doctors |
| Effort | Low to medium | Medium | High |

## Recommendation: A as the engine, B as the second screen
Same twin, two views:
1. **Clinician view:** follow-up of one patient, early alert, explanation, recommendation, message.
2. **Training view:** the same case replayed. The student presses "I would alert now", then sees
   when the twin alerted, when the fixed thresholds would have, and why.

This covers every item in the subject and answers the teaching criteria. C is left out.

## How it maps to the criteria
| Criterion | Our answer |
|---|---|
| Innovation | Comparison with the patient's own baseline, plus the training view |
| Pedagogy | Training view with an explained debrief |
| Technical quality | Real anomaly model, clinical score, one consistent patient story |
| Feasibility and academic use | Web only, simulated data, usable in clinical simulation classes |
| Presentation | One story about one patient |
