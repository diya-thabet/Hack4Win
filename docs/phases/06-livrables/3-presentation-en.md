# The 20-minute talk, in English

**Status:** Slides built, not rehearsed · **Owner:** Team

The words to say are in [speech-en.md](speech-en.md), with the speakers and the times. This page keeps the details behind them.
Same slides and same numbers as the French plan, [3-presentation.md](3-presentation.md), which has the full sources.
In the PDF, every page number is one higher.
`node build.cjs en` in the folder `presentation/` writes `MedTwin-AI-EN.pptx`. `node build.cjs html`, then `node build.cjs en html`, write the same slides as web pages in `presentation/html/`, films and speaker notes included. The films are made by `pnpm record en live`, in `videos/en/`.
{A}, {B} and {C} are the three speakers: the names are in the slides, not in this public file.

| Speaker | Slides | Time |
|---|---|---|
| A: the story, the demo, the engineering, the end | 0 to 4, 14 to 21 | 9:50 |
| B: the embedded system only: the alarm box, and its circuit board | 5, end of 20 | 1:30 |
| C: teaching, medicine, AI, privacy and screens | 6 to 13 | 8:30 |

---

## 1. Your heart

- **Show**: the home page, live. Backup: the film on this slide.
- **Do**: ask a professor to find their pulse and tap the button at each beat, five times. Start the film. **Stay silent for 28 seconds.**
- **Say after**: "This body was beating at your rhythm. Its twin saw what nobody felt."
- **Honest**: the app counts the taps. It is not a medical measurement.

## 2. The body does not always warn us

- **Say**: "In Tunisia, a study of 8,007 adults aged 35 to 70 found high blood pressure in 3 out of 10. Among them, 6 out of 10 did not know. High blood pressure means the blood pushes too hard in the vessels. Most of the time, you feel nothing."
- **Say**: "Between two visits to the doctor, nobody is watching."
- **Honest**: this figure explains the need. It does not prove that our tool works.

## 3. A digital twin

- **Say**: "A pulse of 80: is it normal? For a textbook, yes. For Hédi, who has been at 62 for a week, no. Our twin does not compare Hédi with other people. It compares Hédi with Hédi."
- **For the mechanical engineer**: "It is how you watch an engine: learn its normal vibration, then notice the drift before it breaks."
- **Honest**: it is a statistical model of five measurements, not a physical simulation of the body.

## 4. Demonstration: "I feel fine"

- **Show**: live, the doctor's computer and the patient's phone. Backup: the film on this slide.
- **Do**:
  1. Open Hédi, 67, home after surgery. Start the 48 hours.
  2. Hour 12: the alert. "The score used in hospitals is still at zero."
  3. On the phone: "I feel fine". The doctor's screen fills up. Three seconds of silence.
  4. On the phone: the patient is afraid of what may be found. On the doctor's side: prepare a message, read it, send it.
- **Say**: "The patient did not lie. His body did not warn him. And now the doctor also knows why he would not have called."
- **Say**: "In this simulation, the hospital score reacts at hour 30, 18 hours later." Always say "in this simulation".
- **Hand over**: "But a doctor does not watch a screen all day. {B} built the answer."

## 5. The alarm box

- **With the film (45 seconds, with sound)**: start it at once and talk over it. Be silent at second 29: the red light and the buzzer start. At second 37, the finger on the button.
- **Say**: "The doctor chooses the patients who worry them. If one of them gets worse, this box rings, with the name and how serious it is. One button: 'seen'. The sound stops, the alert stays in the file."
- **Simple word**: the ESP8266 is a small, cheap electronic board with Wi-Fi. Every two seconds it asks the server: "is anyone unwell?"
- **One detail to be proud of**: "The button stops the sound at once, even if the network is slow. Then the box repeats the message to the server until it answers."
- **If they ask more**: reserve slide "Inside the box".
- **Honest**: a demonstration object, not a medical alarm: no battery, no second network.
- **Hand over**: "The same twin also teaches. {C}."

## 6. Training future caregivers

- **Do**: ask a professor: "Would you raise the alert?"
- **Say**: "The same twin plays a virtual patient. The student decides: alert, wait, or ask a question. In case 2 the curves rise, and many people alert. False alarm: he was carrying boxes. Our twin was wrong too, and we show it, because a student must learn to doubt the machine."
- **What the student learns**: no pain does not mean healthy; ask before alerting; compare a patient with themselves; answer the fear before giving an instruction.
- **For a teacher**: four steps, a printable summary, three questions for the class, no account, in French, English and Arabic.
- **Honest**: not yet tried with a real class. It is our first next step.

## 7. The rules of medicine

- **Say**: "We did not invent medicine. We took published methods and put them in one place. Our NEWS2 calculation is checked on every value of the official table."
- **NEWS2**: a British hospital score. Each measurement gives 0 to 3 points: pulse, breathing, oxygen, blood pressure, temperature, consciousness. 5 points in all, or 3 on one measurement, means an urgent call.
- **SBAR** (SAED in French): the order for handing over a patient: Situation, Background, Assessment, Recommendation.
- **ECCS**: a research scale from 0 to 6: did the reply take the emotion into account?
- **NURSE**: five ways to answer an emotion: name, understand, respect, support, explore.
- **PHQ-2**: two questions about mood. Not a diagnosis.
- **190**: the Tunisian emergency number (SAMU). Danger comes first.
- **Honest**: we follow these methods. We are not certified, and a doctor must review our texts.

## 8. Isolation Forest: the AI that notices

- **Say, for everyone**: "Imagine a crowd. To single out an ordinary person, you need many questions. To single out someone in a spacesuit, one or two are enough. What is unusual is isolated quickly. Our model asks random questions about the five measurements, and counts."
- **With Hédi**: a normal hour needs 7.8 questions on average. The hour of the alert, 4.9.
- **How it is trained**: on 168 normal hours of this patient (7 days). 100 trees, each with 128 hours chosen at random. Nobody shows it a disease: it learns what is normal.
- **For the researcher**: score = 2^(−h/c(n)); h is the mean number of cuts, c(n) the expected number for n points. Threshold: the 99th percentile of the normal week. It alerts if three hours in a row pass the threshold and at least two measurements are more than two standard deviations away. One dangerous value alone alerts at once.
- **Why not a large neural network?** One patient gives 168 hours, not millions. This model runs in an instant, and it can be explained. We programmed it ourselves, without a library.
- **Honest, say it before they ask**: "Four hours of physical effort fool our twin. That is why the app asks the patient what they were doing." The patients are virtual, and we wrote both the patients and the detector.

## 9. Fanar, the AI that writes

- **Who is Fanar?** "Fanar means lighthouse. It is a language AI made in Qatar, by the QCRI institute of Hamad Bin Khalifa University, to speak Arabic well. Arabic has 400 million speakers, but about 0.5% of the web."
- **Why this one?** Our patients speak Arabic and French.
- **How we connected it**:
  1. The server checks that this doctor may see this patient.
  2. It prepares a list of numbered facts, without the name or the city.
  3. Fanar writes, and must quote the numbers: "the pulse is rising [4]".
  4. Our code checks the text: a number that does not exist, an invented figure, a treatment or a false reassurance is removed.
  5. A second call to the AI judges the answers given to the patient.
  6. The doctor approves.
- **If Fanar is down**, or without internet: prepared answers, and the screen says so.
- **Honest**: two AIs, two jobs. We train Isolation Forest. Fanar is an outside service: we did not train it. The filters are rules, not a proof.

## 10. The augmented doctor

- **Say**: "We are not building an artificial doctor. The American Medical Association speaks of augmented intelligence: a help, not a replacement. The World Health Organization asks that humans keep the decision. Here it is not a promise, it is in the code: no report is final without the doctor, and no message leaves in the doctor's name unless the doctor sends it."
- **And in an emergency?** "If a patient writes 'I have chest pain', no AI answers. A simple rule shows 190 and warns the doctor."

## 11. Empathy can be practised

- **Say**: "A patient writes 'I am afraid'. The reply is 'come at 8 o'clock'. Everything is correct, and he feels alone. The app shows the emotion left without an answer, before the message is sent."
- **Say**: "It is a mirror, not a mark. Only the doctor sees it, and nothing is recorded."
- **How it is measured**: the AI answers one question for each reply: "did the doctor hear this emotion?" The code places the answer on the ECCS scale.
- **Honest**: 24 sentences out of 24 were sorted correctly, but we wrote them. The app sees words, not sincerity.
- **If someone notices**: "The menus are in English, but the patients write in French. The messages stay in the patient's own language."

## 12. Medical confidentiality

- **Say**: "A doctor sees only their own patients. We tested the opposite. The name and the city never go to the AI. The patient can refuse that the AI reads their messages. Passwords are not kept: only a fingerprint of them."
- **Simple word**: the fingerprint (a hash) is like minced meat: you cannot rebuild the cow.
- **Honest**: for real patients we would need approved hosting, an agreement with Fanar, a log of who opened what, and the data protection authorisation. Today, every patient is invented.

## 13. Ergonomics: the psychology of the screen

- **Say**: "A worried person reads badly and chooses badly. So we followed known laws of human-machine interaction, the study of how a person uses a machine."
- **The five numbers**:
  1. Isolation, Von Restorff: what is different is noticed. Red means one thing only: a change, or an emergency.
  2. Gestalt: the eye groups what is near or alike. The name, the value and the habit stay together.
  3. Redundancy: the colour, the symbol and the words say the same thing. A colour-blind person understands too.
  4. Hick's law: more choices, slower decision. The patient has four answers.
  5. Fitts's law: a large button is faster to touch. It matters for an older person.
- **Say**: "And before the figures, a face. It laughs if all is as usual, and worries if something changes."
- **For a specialist**: the criteria of Bastien and Scapin (guidance, mental load) and Nielsen's heuristics (visible state, errors prevented, help). The full table is in the reserve slides.
- **Honest**: we applied these rules but have not yet watched real users. Accessibility is checked by an automatic tool, axe-core, which does not see everything. ISO 9241-110 was not formally evaluated.
- **Hand over**: "Now {A} will explain how we built it."

## 14. What it is made of

- **Say**: "One language for the screens and the server, so in 24 hours we had one project to put online. PostgreSQL is the filing cabinet. Three.js draws the body in 3D."
- **Say**: "The app is online now, at medtwin-ia.vercel.app. You can open it on your phone."
- **If they ask "why not Python?"**: the algorithm is 40 lines long. Writing it in the same language avoids a second server, and it works without internet.

## 15. Docker, Kubernetes, monitoring

- **Docker**: "A lunch box. The app is packed with everything it needs. Open it on any computer, and it is the same meal."
- **Kubernetes**: "A head waiter. He always keeps two servers. If one falls, he calls another, and the guests do not notice."
- **Prometheus and Grafana**: "The patient monitor, but for the app. Prometheus takes the measurements, Grafana draws the curves."
- **Say**: "We switched off a server on purpose while visitors were opening pages: 353 pages, zero failures. The replacement arrived in a few seconds."
- **Why it matters for a hospital**: it can install the app on its own computers, and the data does not leave.
- **Honest**: tried on our computer. The online site is on Vercel. There is only one database: if it falls, the app says so and stops. Do not say "it never goes down".

## 16. Tests, with a method

- **ISTQB**: "The international body that certifies software testers. It gives a common vocabulary, like NEWS2 for caregivers."
- **Why a plan?** "Testing without a plan is like examining a patient at random. The plan starts from the danger: what would do the most harm? We test that the most."
- **Say**: "110 automatic tests, 24 journeys in a real browser, 96.6% of the branches of the logic. A branch is a crossroads in the program: yes, or no. And to know if our tests are useful, we planted 349 bugs on purpose. They found 311."
- **A true story**: "These tests found a real bug: a fast move of the time slider was lost. It is fixed."
- **Honest**: we follow the method, we are not certified.

## 17. The health of the code: 9.7 out of 10

- **CodeScene**: "A health check for code, from 1 to 10. It looks at more than 25 signs: functions that are too long, too many nested cases, copy and paste."
- **The two marks**: average, 9.70: all the code. Hotspots, 9.71: the files changed most often. That is where bugs are expensive.
- **To compare**: in CodeScene's "industry and technology" sector, the average for hotspots is 5.15, and the best 5% start at 9.1.
- **Why it matters**: in a study of 39 company programs, unhealthy code had 15 times more defects.
- **Honest**: our project is small and new; those programs are years old. The authors of the study work for or with CodeScene.

## 18. Documentation

- **Show**: the user guide, online: medtwin-ia.vercel.app/en/guide.
- **Say**: "A tool that nobody understands helps nobody. The user has an illustrated guide inside the app, in three languages. Next to each difficult idea, a small question mark explains it. The team has more than 60 documents: the need, the choice, how we check, and the limits."
- **Honest**: the Arabic must be reviewed by a fluent speaker.

## 19. What we used

- The charter asks for it. Say it simply, without waiting for the question.
- **Say**: "The AI wrote the lines of the app, and it helped us find ideas. We directed it, we chose, refused and corrected, we built the box, and the responsibility is ours. Ask us about any part."
- **To add aloud**: the software used to draw the circuit board, and any AI used for the program of the box.

## 20. What is missing, and what comes next

- **Today**: simulated patients, no medical validation, no sensor connected.
- **Next**:
  1. A doctor reviews the texts and the thresholds.
  2. A class tries the training, with a short test before and after.
  3. Public, anonymous hospital data, to measure the twin on real cases.
  4. A connected watch instead of the simulator.
  5. The box becomes a product: our printed circuit board is designed.
- **Simple word**: on a printed circuit board (PCB), the wires are drawn in the material. The board, the screen, the light, the button and the buzzer plug in without loose wires.
- **Say**: "The box in the film is a prototype. For a future business plan, its board is already designed."
- **Honest**: it is a 3D design, not a board that has been made or certified.
- **Two speakers**: {A} for what is missing, {B} for the circuit board.

## 21. End

- **Say**: "Hédi said: 'I feel fine'. His twin asked for a check. And it was a doctor who answered. Thank you."
