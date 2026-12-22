# The speech, word for word, in English

**Status:** Written, not rehearsed · **Owner:** Team

These are the words in the speaker view of the slides. Change them here, then run `node build.cjs en` in `presentation/`.
Each title holds the slide, the speaker and the time. Lines with `>` are things to do, not to say.
The sources and the details are in [3-presentation-en.md](3-presentation-en.md).

## 0. Cover | A | 0:25

> When you start to speak, press Reset in the speaker window. The clock then matches the times written here.

Good evening. We are {B}, {C}, and I am {A}. Our project is MedTwin AI.

Before we explain it, please try something with us. Put two fingers on your wrist, and find your pulse. Keep them there while you watch this film.

> Change slide. The film starts by itself in v2.html.

## 1. Your heart | A | 1:00

> The film lasts 40 seconds. Do not speak. Let the jury watch.
> When it ends:

On our website, you tap the screen five times, at the rhythm of your pulse. The body then beats at your rhythm. And its twin notices a change that you do not feel. That is our whole project in one image.

**If they ask**
- Is it a medical measurement? No. The app only counts your taps.

## 2. The body does not always warn us | A | 0:50

"I have no pain, so I am fine." Many of us think this. It is not always true.

A study in Tunisia looked at about 8,000 adults, aged 35 to 70. Three out of ten had high blood pressure. That means the blood pushes too hard inside the vessels. And among those people, six out of ten did not know it, because most of the time you feel nothing.

A doctor sees you for a few minutes. Between two visits, nobody is watching. This is the problem we chose.

**If they ask**
- Does this number prove that your tool works? No. It shows the need. Our tool has not been tested on real patients.

## 3. A digital twin | A | 0:45

This is Hédi. His pulse is 80. Is that normal?

For a medical book, yes: the normal range is 60 to 100. But for a week, Hédi's pulse has been around 62. So for him, 80 is a change.

Our digital twin learns what is normal for one person. It does not compare Hédi with other people. It compares Hédi with Hédi.

Engineers do the same with a motor. They learn its normal vibration, and they notice a change before it breaks.

**If they ask**
- Is it a physical simulation of the body? No. It is a statistical model of five measurements.

## 4. Demonstration: "I feel fine" | A | 1:55

> With the film (44 seconds): talk over it. Live: press P to stop the film, and do the same steps in the app. {C} holds the patient's phone.

Hédi is 67. He had an operation, and now he is back home. On the left is his doctor's screen. On the right is his phone. We speed up the next 48 hours.

At hour 12, the twin raises an alert. At the same moment, the score used in hospitals is still zero.

The app asks Hédi how he feels. He answers: "I feel fine."

> Stop for three seconds.

Hédi is not lying. His body simply did not warn him.

Then the app asks what would stop him from calling a doctor. He answers that he is afraid of what they may find. Now the doctor knows two things: something is changing, and this patient will not call.

So the doctor prepares a message. The AI suggests the words. The doctor reads them, changes them if needed, and sends the message. The AI never sends it alone.

In this simulation, the hospital score reacts at hour 30. Our twin reacted 18 hours earlier.

But a doctor cannot look at a screen all day. So {B} built something for that.

**If they ask**
- Is Hédi real? No. The patient is invented and the measurements are simulated.
- Will it always be 18 hours earlier? No. That is the result of this one simulation.

## 5. The alarm box | B | 1:05

> The film lasts 45 seconds, with sound. Start talking at once.

I built this box. It is for the moment when the doctor's screen is closed.

The doctor chooses the patients to watch closely. Inside the box there is an ESP8266, a small and cheap electronic board with Wi-Fi. Every two seconds, it asks our server one question: is anyone unwell?

> Second 29: stop talking. The red light and the sound start. Second 37: the finger presses the button.

The screen shows the patient's name and how serious it is. The sound is faster when it is more serious.

One button means "I have seen it". The sound stops at once, even if the network is slow. But the alert stays in the patient's file.

The same twin is also useful for students. {C} will show you.

**If they ask**
- What if the Wi-Fi stops? After 15 seconds without an answer, the screen says so. It never shows "OK" when it does not know.
- Why does the button react so fast? It uses an interrupt: the chip leaves its current work, stops the sound, and only then tells the server.
- Is it ready for a hospital? No. It has no battery and no second network, and it does not check the server's security certificate yet.
- More details: reserve slide 23.

## 6. Training future caregivers | C | 1:35

> The film lasts 38 seconds. Talk over it.

Thank you, {B}. Our twin can also play a virtual patient, to train medical and nursing students.

The student sees the measurements hour by hour, and must decide: raise the alert, wait, or ask the patient a question. After that, the student compares their choice with the twin and with the hospital score.

> Look at one professor.

Here is the second case. The pulse goes up. The breathing goes up. Professor, would you raise the alert?

> Wait for the answer.

Many people say yes. But it is a false alarm. The patient was carrying boxes. One question was enough to know it.

Our twin was wrong here too, and we show it to the student on purpose. A future doctor must learn to doubt the machine.

The student remembers three things. No pain does not always mean good health. Ask before you raise the alert. And answer the patient's fear before you give an instruction.

For the teacher, it is simple: it opens in a browser, without an account, in French, English and Arabic. At the end there is a summary to print, and questions to discuss in class.

**If they ask**
- Did students try it? Not yet. Trying it with a real class is one of our next steps.

## 7. The rules of medicine | C | 0:55

We did not invent any medical rule. We used methods that are already published.

The most important one is NEWS2. It is a score created in the United Kingdom. Each measurement gives points: pulse, breathing, oxygen, and so on. More points mean more danger. It is always next to our twin, so the doctor can compare them.

SBAR is an order for passing a patient to a colleague, so nothing is forgotten. ECCS and NURSE help the doctor answer an emotion. PHQ-2 is two questions about mood.

And 190 is the emergency number in Tunisia. When there is danger, it comes first.

**If they ask**
- Is your NEWS2 correct? Our tests check it on every value of the official table.
- Are you certified? No. We follow these methods, and a doctor must still review our texts.

## 8. Isolation Forest: the AI that notices | C | 1:35

How does the twin notice a change? We use a model called Isolation Forest.

Imagine a crowd, and you want to find one person by asking yes or no questions. For an ordinary person, you need many questions. For someone in a spacesuit, one or two are enough. What is unusual is found quickly.

Our model does this with five measurements. It asks random questions, and it counts them. For a normal hour of Hédi, it needs almost eight questions. For the hour of the alert, about five. Fewer questions means more unusual.

We train the model for each patient, on one normal week. That is 168 hours. Nobody shows it a disease. It only learns what is normal for this person.

Why not a large neural network? Because one week gives very little data. This model is small and fast, and we can explain its answer. We wrote it ourselves, without a library.

It also has a clear limit. Four hours of physical effort can fool it. This is why the app asks the patient: "What were you doing?"

**If they ask**
- When does it alert? When three hours in a row are unusual and at least two measurements are far from normal. One dangerous value alone alerts at once.
- What are the settings? 100 trees, 128 hours for each tree. The threshold is the 99th percentile of the normal week.
- How did you test it? On virtual patients. We wrote both the patients and the detector, so this does not prove the effect on real people. Reserve slide 28.

## 9. Fanar, the AI that writes | C | 1:10

Our second AI is Fanar. It does another job: it writes.

Fanar means lighthouse. It is a language AI made in Qatar, by the QCRI institute, to speak Arabic well. Our patients speak Arabic and French, so this matters.

A language AI can invent things. So we control it in five steps.

First, the server checks that this doctor may see this patient. Second, it prepares a list of facts, each with a number. The name and the city are not in the list. Third, Fanar writes, and must give the number of each fact. Fourth, our code reads the text. It removes invented numbers, treatments, and false promises like "everything is fine". Fifth, the doctor approves.

If Fanar does not answer, the app uses prepared answers, and the screen says so.

**If they ask**
- Did you train Fanar? No. It is an outside service, and we call it through its API. We only train Isolation Forest.
- Are the filters perfect? No. They are rules. That is why the doctor reads everything.

## 10. The augmented doctor | C | 0:55

> The film lasts 34 seconds. Talk over it.

We do not want to replace the doctor. We want to help the doctor see more, and decide better.

In the film, each fact has a number. The doctor can check where every sentence comes from. The report stays a draft until the doctor approves it. And no message leaves in the doctor's name unless the doctor sends it.

There is one case where the AI does not speak at all. If a patient writes "I have chest pain", a simple rule answers. It shows the emergency number, 190, and it warns the doctor.

The AI suggests. The doctor decides.

**If they ask**
- Is this idea yours? No. The American Medical Association calls it augmented intelligence, and the World Health Organization asks that humans keep the decision.

## 11. Empathy can be practised | C | 0:45

> The film lasts 27 seconds. Talk over it.

A patient writes: "I am afraid." The doctor answers: "Come at 8 o'clock." The answer is correct, but the patient still feels alone.

Our app shows the doctor the emotion that got no answer, before the message is sent. Then the doctor can add one sentence, for example: "I understand that you are afraid."

It is a mirror, not a mark. Only the doctor sees it, and we do not record it.

**If they ask**
- Can a machine measure empathy? Not really. It sees words, not sincerity.
- How do you measure? The AI answers one question: did the doctor hear this emotion? Our code then places the reply on the ECCS scale, from 0 to 6.
- Why are the messages in French? They stay in the patient's own language.

## 12. Medical confidentiality | C | 0:40

These words are private, so we protect them.

A doctor sees only their own patients. We tested this by trying to open the file of another doctor's patient, and the app refused. The name and the city never go to the AI. A patient can also refuse that the AI reads their messages. And we do not keep passwords. We keep a fingerprint that cannot be turned back into the password.

Today, all our patients are invented.

**If they ask**
- What is missing for real patients? Approved hosting, an agreement with Fanar, a record of who opened each file, and the data protection authorisation.

## 13. Ergonomics: the psychology of the screen | C | 0:55

A worried person reads less well and hesitates more. So we followed known laws of human-machine interaction.

> Show each number on the picture.

One: red is rare, so you notice it. It means a change or an emergency. Two: things that go together are close together, like the name and the value. Three: we use a colour, a symbol and words, so a colour-blind person understands too. Four: fewer choices make a decision faster, so the patient has four answers. Five: big buttons are easier to touch, and this helps older people.

And before the numbers, there is a face. It smiles when all is as usual.

Now {A} will explain how we built it.

**If they ask**
- What are the names of these laws? Von Restorff, Gestalt, redundancy, Hick and Fitts. Reserve slide 27.
- Did real users test it? Not yet.

## 14. What it is made of | A | 0:35

Thank you, {C}. We had 24 hours, so we chose simple and solid tools.

The screens and the server use one language, TypeScript, in one project. PostgreSQL keeps the patient files. Three.js draws the body in 3D.

The app is online now, at medtwin-ia.vercel.app. You can open it on your phone. There is nothing to install.

**If they ask**
- Why not Python? Our model is short. In the same language, we do not need a second server.

## 15. Docker, Kubernetes, monitoring | A | 1:00

What happens if a server stops? We tried it.

Docker is like a lunch box. The app is packed with everything it needs, so it runs the same way on every computer. A hospital could install it on its own machines, and keep its data inside.

Kubernetes is like a head waiter. It keeps two servers working. If one stops, it starts another.

Prometheus and Grafana are like the monitor next to a patient's bed, but for our app. One takes the measurements, and the other draws the curves.

We turned off one server on purpose, while visitors were opening pages. They opened 353 pages, and not one failed.

**If they ask**
- Is the online site on Kubernetes? No. It is on Vercel. We ran this test on our computer.
- Can it still fail? Yes. There is only one database. If it stops, the app says so.

## 16. Tests, with a method | A | 0:55

We follow the method of ISTQB, the international body that certifies software testers. The idea is simple: first ask what could do the most harm, and test that the most.

We have 110 automatic tests, and 24 journeys in a real browser.

But are the tests themselves good? To know, we put 349 bugs in the code on purpose. Our tests found 311 of them. That is about nine out of ten.

They also found a real bug. When you moved the time slider very fast, the app lost the movement. We fixed it.

**If they ask**
- What is branch testing? A branch is a place where the program chooses yes or no. We test 96.6% of them in the logic of the app.
- Are you ISTQB certified? No. We follow the method.

## 17. The health of the code: 9.7 out of 10 | A | 0:45

CodeScene is an outside tool that examines code, like a health check. It looks for parts that are too long, too complicated, or copied. The mark goes from 1 to 10.

Our mark is 9.7. In the sector we compare with, the average is 5.15, for the files that change most often.

This matters because unhealthy code has more bugs. One study found 15 times more. To be fair, our project is small and new, so a good mark is easier.

**If they ask**
- What are the two marks? 9.70 for all the code, and 9.71 for the files that change most often, called hotspots.
- Who did the study? People who work for or with CodeScene, on 39 company programs.

## 18. Documentation | A | 0:25

A tool is useful only if people understand it. So the app has an illustrated guide in three languages. Next to difficult ideas, a small question mark gives a simple explanation. For the team, we wrote more than 60 documents.

**If they ask**
- Is the Arabic correct? A fluent speaker must still review it.

## 19. What we used | A | 0:30

Here is every tool we used. An AI called Claude wrote the code of the app, and it helped us find ideas. We directed it. We chose, refused and corrected. {B} built the box. The responsibility is ours, so please ask us about any part.

> Add aloud: the software used to draw the circuit board, and any AI used for the program of the box.

## 20. What is missing, and what comes next | A, then B | 0:55

{A}: Our work is not finished. The patients are simulated, no doctor has validated it, and no sensor is connected. Next, we want a doctor to review it, a class to try it, and tests on real, anonymous data. Then a connected watch can replace the simulator.

{B}: The box also has a next step. In the film, it is a prototype with loose wires. We have already designed its circuit board. The screen, the light, the button and the sound all connect to one board. It is not made yet, but it is the first step from a prototype to a product.

**If they ask**
- What is the business plan? It comes later. The box is our first idea of a product, and the circuit board is its first step.

## 21. End | A | 0:15

Hédi said: "I feel fine." His twin asked for a check. And it was a doctor who answered.

Thank you. We are ready for your questions.
