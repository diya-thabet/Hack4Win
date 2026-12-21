# Demo script (draft, for the recommended concept)

Patient (fictional): M. Hédi, 67, back home in Monastir after an operation.

| Time | Screen | What we say |
|---|---|---|
| 0:00-0:30 | Home: ask a professor to move the pulse slider | 62 beats is normal for Hédi, unusual for Youssef. Epicurus laughs for one, not for the other. Everyone has their own normal. |
| 0:30-0:50 | Doctor screen, hour 0 | Hédi is home after an operation. Nobody measures him until the next visit. The twin knows his normal week. |
| 0:50-1:20 | Press "Lancer les 48 heures"; it stops alone at hour 12 | The twin alerts. The hospital score still says 0 points. |
| 1:20-1:40 | Scroll to "Ce qui a changé" | It says which values moved, and by how much. The doctor decides. |
| 1:40-2:00 | Press "Continuer" until after hour 30 | Now the hospital score alerts too: 18 hours later, in this simulation. |
| 2:00-2:25 | Patient screen in a second window: tap "J'ai de la fièvre" | The doctor sees it at once. |
| 2:25-3:00 | Training screen | The same case becomes a lesson: would you have seen it in time? |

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
