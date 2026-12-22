# Demo script (draft, for the recommended concept)

Patient (fictional): M. Hédi, 67, back home in Monastir after an operation.

| Time | Screen | What we say |
|---|---|---|
| 0:00-0:45 | Home: ask a professor to find their pulse and touch the button at each beat (5 touches), then press "Lancer avec mon cœur". Say nothing during the film (28 seconds). | "Votre cœur bat 72 fois par minute." The body is built around **their** heartbeat, then its twin turns red. |
| 0:25-0:40 | Press "Essayer comme médecin", then Patients, open Hédi's file (the first screen shows Fatma and Mongi, who already have an alert) | Hédi is home after an operation. The twin knows his normal week. |
| 0:40-1:00 | Press "Lancer les 48 heures"; it stops alone at hour 12, with a sound | The twin alerts. The hospital score still says 0. |
| 1:00-1:30 | **Main moment.** On the phone (already joined): tap "Je vais bien". The doctor's screen fills by itself. Pause, say nothing for 3 seconds. Then tap "J'ai peur de ce qu'on va trouver" and press "Voir le dossier". | "Le patient dit aller bien. Son corps dit autre chose." In Tunisia, about 6 in 10 adults with high blood pressure did not know they had it (TAHINA study, 2012). |
| 1:30-1:50 | Tab "Messages": press "Comprendre" and "Soutenir", send, then "Relire mon écoute" | The app saw the fear before we answered. It is a mirror for the doctor, not a grade. |
| 1:50-2:10 | Tab "Comptes rendus": open the report made before, show the numbered facts, press "J'ai relu, je valide" | The AI shows what each sentence rests on. The doctor signs off. |
| 2:10-2:50 | Training tab, ready at step 2. Ask a professor: "Would you alert?" Start the case; at hour 17 the curves jump. If they say yes, press "J'alerterais maintenant". | "Fausse alerte": he was carrying boxes. The twin was wrong too. The same twin trains the next doctors: ask the patient first. |
| 2:50-3:00 | Change the language to Arabic | The same tool for every patient, and for every student. |

The film adds about 20 seconds: if time is short, press "Passer", or skip the training step.

**With the alarm box:** before the stage, open Patients, "Boîtier d'alerte", type the code of the box and choose Hédi only. At hour 12 the box rings by itself: let it ring two seconds, then give the button to a professor. If the box fails, use its copy on that page.

**If someone asks why 62 beats can be abnormal:** scroll down on the home page and move the pulse slider: normal for Hédi, unusual for Youssef.

**If someone asks what happens next:** on the file after the alert, press "Voir son corps à ce moment".

**If someone asks when the hospital score reacts:** press "Continuer" on the summary until after hour 30: 18 hours later, in this simulation.

**If someone asks about privacy:** on the phone, "Mon compte", "Vos données": the patient can refuse that the AI reads their messages.

**If someone asks how we know it works:** open "Comment on le sait ?" from the home page and press the button.

**If someone asks about false alerts:** tap "Un effort physique" on the phone; the doctor is told to measure again at rest.

**If someone asks what the AI knows:** tab "Vue d'ensemble".

**If someone asks about emergencies:** write "J'ai mal à la poitrine" to the assistant on the phone. No AI answers: it says to call 190, and the message appears at the top of the doctor's screen.

**Before going on stage:** run `pnpm demo` and open the address it prints (not `localhost`, or the QR code will not
work on the phone). Laptop and phone must be on the same Wi-Fi; if the school Wi-Fi blocks it, share the phone's
own connection with the laptop and run `pnpm demo` again. Then press "Essayer comme médecin", then Patients, open Hédi's file, "Dossier", "Créer un code", scan it with the phone.
Run the 48 hours once, tap "Je vais bien" on the phone, make one report and do not approve it: it is the one you open on stage.
Open `/fr/training` in a second tab and finish step 1, so that step 2 waits for you. Check that the laptop sound is on. Reload the home page in a new tab so that the film starts from its opening.
Then press the round arrow to put Hédi back at hour 0 (the report stays). **Do not log out on either device**: "Essayer comme médecin"
returns to the same demo, but a demo patient who logs out cannot come back (make a new demo and scan again).
No phone? Open the invitation link in a private window on the laptop. Without internet, the assistant, the message and the reports use prepared texts.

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
