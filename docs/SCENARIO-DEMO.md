# Demo script (draft, for the recommended concept)

Patient (fictional): M. Hédi, 67, back home in Monastir after an operation.

| Time | Screen | What we say |
|---|---|---|
| 0:00-0:30 | Home: ask a professor to move the pulse slider | 62 beats is normal for Hédi, unusual for Youssef. Epicurus laughs for one, not for the other. Everyone has their own normal. |
| 0:30-0:50 | Press "Essayer comme médecin", open Hédi's file | Hédi is home after an operation. The twin knows his normal week. |
| 0:50-1:20 | Press "Lancer les 48 heures"; it stops alone at hour 12 | The twin alerts. The hospital score still says 0. |
| 1:20-1:35 | Scroll to "Ce qui a changé", tap an underlined word | It says what moved. Every medical word explains itself. |
| 1:35-1:50 | Press "Continuer" until after hour 30 | Now the hospital score alerts too: 18 hours later, in this simulation. |
| 1:50-2:20 | On the phone (already joined): tap "J'ai de la fièvre", then write "J'ai mal à la poitrine" to the assistant | The doctor's message counter moves. For danger, no AI: call 190. |
| 2:20-2:30 | On Hédi's summary, change the language to Arabic | The same tool for every patient. |
| 2:30-3:00 | Training page | The same case becomes a lesson: would you have seen it in time? |

**Before going on stage:** run `pnpm demo` and open the address it prints (not `localhost`, or the QR code will not
work on the phone). Laptop and phone must be on the same Wi-Fi; if the school Wi-Fi blocks it, share the phone's
own connection with the laptop and run `pnpm demo` again. Then press "Essayer comme médecin", open Hédi's file, "Dossier", "Créer un code", scan it with the phone.
Then press the round arrow to put Hédi back at hour 0. **Do not log out on either device**: "Essayer comme médecin"
returns to the same demo, but a demo patient who logs out cannot come back (make a new demo and scan again).
No phone? Open the invitation link in a private window on the laptop. Without internet, only the AI chat changes: it gives saved answers.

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
