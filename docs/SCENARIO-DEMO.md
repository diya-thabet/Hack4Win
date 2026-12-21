# Demo script (draft, for the recommended concept)

Patient (fictional): M. Hédi, 67, back home in Monastir after an operation.

| Time | Screen | What we say |
|---|---|---|
| 0:00-0:20 | His profile and twin | He is home. Nobody measures him until the next visit. |
| 0:20-0:50 | Normal days | The twin learns what is normal for him. |
| 0:50-1:30 | Press "simulate complication" | Each value still looks acceptable alone. The twin sees the combined drift and alerts. |
| 1:30-2:00 | Explanation and recommendation | It says which values moved, and by how much. The doctor decides. |
| 2:00-2:30 | Message to doctor, patient assistant | The loop between patient and professional. |
| 2:30-3:00 | Training view | The same case becomes a lesson for medical students. |

## What the app shows (checked by running it)

Values when the twin alerts, **hour 12** (fictional, simulated):

| Value | His normal | At the alert | NEWS2 points |
|---|---|---|---|
| Pulse (/min) | 62 | 80 | 0 |
| Breathing rate (/min) | 14 | 16 | 0 |
| Temperature (°C) | 36.6 | 37.4 | 0 |
| SpO2 (%), oxygen in the blood | 98 | 96 | 0 |
| Systolic pressure (mmHg), pressure when the heart beats | 135 | 119 | 0 |

- NEWS2 total at the alert: **0**. It asks for urgent review at **hour 30**, 18 hours later.
  Always say "in our simulation".
- No alert during the 7 normal days the model learned from. This is not a measured false-alarm rate.
- "Which complication?": the pattern is meant to look like an early infection after surgery
  (sepsis is the body's dangerous reaction to infection). **A medical person must confirm this.**
- "Is his pulse really that stable?": no. Our simulated data has no day/night rhythm.

To check before the pitch: the medical story and the numbers, with someone who knows medicine.
