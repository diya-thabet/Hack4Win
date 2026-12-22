// The manual in English. Same shape as fr.ts: a test checks it.
import type { GuideText } from "../../lib/guide";

export const en: GuideText = {
  ui: {
    title: "User guide", intro: "Everything you need to use MedTwin AI, with pictures. You do not need any technical or medical knowledge.",
    contents: "Contents", words: "Words to know on this page", allWords: "All the medical words explained", enlarge: "Enlarge the picture", previous: "Previous page", next: "Next page", picture: "Picture of the screen: {title}", try: "Try the app",
  },
  groups: { start: "Discover", doctor: "For the doctor", patient: "For the patient", student: "For the student", help: "Help" },
  pages: {
    start: {
      title: "Getting started", lead: "What the app does, and how to enter it in less than a minute.",
      sections: {
        what: {
          title: "What is MedTwin AI for?",
          text: [
            "A patient goes home after an operation. They say everything is fine. Yet their body starts to change, without pain.",
            "MedTwin AI learns this patient's habits: their pulse, breathing, temperature, oxygen and blood pressure. When these change, their doctor is warned.",
            "This is called a digital twin: a simplified copy of the patient, in the computer, that knows what is normal for them.",
          ],
          note: "This is a student prototype. The patients are invented and the measurements are simulated.",
        },
        enter: {
          title: "The home page",
          text: ["A short film presents the idea. It can beat at the rhythm of your own heart."],
          marks: ["Find your pulse on your wrist, then touch this button at each beat.", "Or start the film directly.", "In a hurry? Skip the film. The button “Try it as a doctor” appears.", "The menu: this guide, the training, our results, the login and the language."],
        },
        demo: {
          title: "Try it without an account, in three minutes",
          steps: ["On the home page, skip the film, then press “Try it as a doctor”.", "You see the patients who need you. Open “Patients”, then the file of Hédi B.", "Press “Start the 48 hours”. At hour 12, the alert appears.", "Read what changed, then open “Overview” to know everything about him.", "Open “Reports” and ask for a draft."],
          note: "You cannot break anything: this space is yours alone, and it is erased after 24 hours.",
        },
        account: {
          title: "Create your own account",
          text: ["An account keeps your work. Do not enter real health data."],
          marks: ["Say whether you are a doctor or a patient.", "Your address and a password of at least 10 characters.", "Patients only: the code given by your doctor. You can add it later."],
        },
        menu: {
          title: "Finding your way",
          text: ["The menu is on the left on a computer, and at the bottom of the screen on a phone. It never moves."],
          marks: ["The pages. A dot or a number means an unread message.", "The language: French, English or Arabic.", "This guide, the alert sound, and the light or dark screen.", "The face of Epicurus laughs when all is well. It turns red when a patient has changed."],
          note: "Two kinds of help are everywhere. An underlined word explains a medical word. A small round “?” explains an idea.",
        },
      },
    },
    how: {
      title: "How it works", lead: "From the patient's body to the doctor's decision, step by step.",
      sections: {
        path: {
          title: "The path of an alert",
          steps: ["A wristband measures the body every hour. Today, the app simulates it.", "The twin compares these measurements with the patient's normal week.", "If they move away, the doctor sees an alert and hears a sound. The box on their desk can ring too.", "The patient says how they feel. The AI gathers the facts and prepares texts.", "The doctor reads, checks and decides. Nothing is sent without them."],
        },
        habit: {
          title: "Why compare a patient with themselves?",
          text: ["A pulse of 80 is ordinary for many people. For an athlete who is always at 49, it is a big change.", "So the twin learns from a week of normal measurements before it judges. That week holds days and nights, because the body changes between the two."],
        },
        alert: {
          title: "When does the app warn?",
          table: { head: ["What happens", "What the app does"], rows: [["One measurement moves a little", "Nothing: it happens to everyone."], ["At least two measurements leave the patient's habits, three hours in a row", "Alert."], ["A measurement is dangerous for anyone, and unusual for this patient", "Immediate alert, without waiting."], ["The patient writes a worrying message, such as “I have trouble breathing”", "The message is shown at the top of the doctor's screen, and the patient is offered the 190 number."]] },
        },
        score: {
          title: "And the hospital score?",
          text: ["British hospitals use a score called NEWS2. It gives points to each measurement outside the limits. From 5 points, or 3 points for a single measurement, an urgent review is needed.", "Its limits are the same for all adults. We show it next to the twin: the two complete each other."],
        },
        ai: {
          title: "What the AI does, and does not do",
          table: { head: ["It does", "It never does"], rows: [["Connect the facts and quote their number", "Give a diagnosis"], ["Write a draft of a report or a message", "Send anything by itself"], ["Answer questions in simple words", "Change a treatment"], ["Notice the emotions in messages", "Give the doctor a grade"]] },
          note: "The alert does not come from the AI that writes: it comes from a model trained on the patient's measurements, and from clear rules.",
        },
        people: {
          title: "Who sees what?",
          table: { head: ["Information", "The patient's doctor", "Patient", "The AI that writes"], rows: [["Measurements", "Yes", "Yes, their own", "Yes"], ["Name and city", "Yes", "Yes", "No"], ["Messages", "Yes", "Yes", "Yes, unless the patient refuses"], ["Decisions and reports", "Yes", "No", "Decisions only"], ["Files of other doctors", "No", "No", "No"]] },
        },
        proof: {
          title: "Does it work?",
          text: ["The page “How we know” shows our results on virtual patients, good and bad."],
          marks: ["Each row is a situation.", "Our twin, then three other methods to compare.", "Repeat the test yourself with new patients."],
        },
      },
    },
    today: {
      title: "Today", lead: "The doctor's first page: only what needs their attention.",
      sections: {
        list: {
          title: "The patients who need you",
          marks: ["The number of patients to see. If all is well, Epicurus laughs and the page is empty.", "A patient, their situation and the hour of the alert.", "Open their file.", "The patients who wrote to you."],
        },
        danger: {
          title: "A worrying message",
          text: ["If a patient writes that they are in danger, their message goes before everything else, on every page of their file."],
          marks: ["Their words, and the time.", "Reply to them.", "Or say that you are taking care of it: the message then leaves the top of the screen."],
          note: "At the same moment, the app offers the patient to call 190. It does not replace the emergency services.",
        },
        sound: { title: "The sound", text: ["Two notes announce a new alert while the app is open. The loudspeaker button in the menu turns them off.", "To be warned when the screen is closed, use the alarm box."] },
      },
    },
    patients: {
      title: "Patients", lead: "Find a patient, add one, and invite them to follow their measurements.",
      sections: {
        list: { title: "The list", text: ["Patients with an alert always come first."], marks: ["Search by name or by city.", "Touch a line to open the file.", "Add a patient.", "The box that rings on your desk."] },
        add: { title: "Add a patient", marks: ["Describe their situation in simple words. The AI reads it, but not the name or the city.", "Choose the simulated measurements. “Complication” makes an alert appear: useful for a trial.", "Create the file."] },
        invite: {
          title: "Invite the patient",
          text: ["In their file, open the “File” tab, then create a code."],
          marks: ["The patient points their phone camera at this picture.", "Or they type these letters when creating their account.", "Code lost? Replace it: the old one stops working."],
          note: "A code works only once.",
        },
      },
    },
    file: {
      title: "A patient's twin", lead: "The “Summary” tab: see the body, understand the alert, listen to the patient.",
      sections: {
        body: {
          title: "The body in 3D",
          text: ["The heart beats and the lungs move at the measured rates. The “Heart” and “Lungs” buttons bring the picture closer."],
          marks: ["The patient's state, in one sentence.", "A measurement. The wide zone is their habit, the dot is their value. Red: unusual for them.", "Their twin. Turn it with the mouse or a finger.", "Start, stop or restart the 48 hours."],
        },
        time: {
          title: "Moving through time",
          steps: ["Press “Start the 48 hours”. Two days pass in about 17 seconds.", "Time stops by itself at the moment of the alert.", "Read the screen, then press “Continue”.", "To go back, move the slider at the bottom. The round arrow starts again from zero."],
        },
        future: {
          title: "Who warns first, and what comes next?",
          marks: ["What could happen if nobody does anything. It is an estimate, not a certainty.", "See the body at that moment. The picture then has a dashed outline.", "The hospital score, with the same limits for everyone. The dashed frame is the estimate.", "The twin, with this patient's limits. The red starts at its alert.", "The slider, to change the hour."],
        },
        silent: {
          title: "“I feel well”",
          text: ["When the patient says they feel well while their body is changing, this window opens. It is the moment the app wants to make visible."],
          marks: ["What the patient feels.", "What their measurements show, next to their usual values."],
          note: "Close the window, then press “Prepare a message”. Read the text again before you send it.",
        },
        measures: {
          title: "The “Measurements” tab",
          marks: ["A measurement and its value now.", "The light band is the patient's habit. The line is the measurement, and the red is the difference.", "Left of this line: the day before. Right: the follow-up."],
        },
      },
    },
    overview: {
      title: "Overview", lead: "Everything we know about the patient, together and numbered.",
      sections: {
        facts: { title: "The facts", text: ["Their body, their words, their mood and your decisions are on a single page."], marks: ["Every fact has a number.", "What the patient said or wrote.", "Mood: two questions they can answer."] },
        links: { title: "What is connected", text: ["One fact alone says little. Two facts together can change everything."], marks: ["A link found by rules written in advance, with the numbers of the facts.", "The AI reads the same list and writes an analysis. It quotes the numbers: check them."] },
        decide: { title: "Your decision", marks: ["Ready-made ideas. Touch one to use it.", "Or write your own, then save.", "Your decisions, with what was known at that moment."], note: "The app suggests. It is always the doctor who decides." },
      },
    },
    messages: {
      title: "Messages and listening", lead: "Answer the patient, and check that they felt heard.",
      sections: {
        write: { title: "Answering an emotion", text: ["When a patient expresses fear or sadness, help appears above the text field."], marks: ["The conversation.", "The emotion found, still without a reply.", "Five ways to answer it. A button adds a sentence, to change with your own words.", "Write, then send."] },
        listen: { title: "“How I listen”", text: ["This button reads the conversation again and shows how each emotion was received. Only you see the result."], marks: ["Review the conversation.", "On the left, what the patient expressed. On the right, your reply.", "One practical piece of advice for next time."], note: "It is a mirror, not a grade. A tool reads words, not sincerity." },
      },
    },
    assistant: {
      title: "Epicurus, the AI assistant", lead: "An assistant that knows the file and answers simply.",
      sections: {
        ask: { title: "Asking a question", marks: ["Choose which patient you are talking about.", "Your question, and the answer.", "Where the answer comes from.", "Write here, in your own words."] },
        sources: {
          title: "Where does an answer come from?",
          table: { head: ["What is written under the answer", "What it means"], rows: [["Answer from the Fanar AI", "The AI has just written it. It can be wrong."], ["Answer prepared in advance", "A text written by the team, used without internet or if the AI does not answer."], ["Safety message, no AI", "A danger is described: the app gives the emergency number, without waiting for the AI."]] },
        },
        patient: { title: "On the patient's side", text: ["The patient has Epicurus too. It explains their measurements, but gives no diagnosis and changes no treatment.", "Under each answer, a button sends the question to their doctor: a human is never far away."], note: "The conversation with Epicurus is not saved. But if the patient describes a danger, that message is sent to their doctor." },
      },
    },
    reports: {
      title: "Reports", lead: "A clear summary for another clinician, written by the AI and approved by you.",
      sections: {
        draft: { title: "Asking for a draft", marks: ["Ask for a draft. It takes about 10 seconds.", "Its state: draft, or reviewed and approved."] },
        final: { title: "Reading it again and approving", marks: ["Approve it once you have read it.", "Correct the text.", "Print it, or save it as a PDF from the print window."], note: "An approved report can no longer be changed or deleted." },
        plan: {
          title: "What it contains",
          text: ["It follows an order that clinicians know, called SAED in French, so that nothing is forgotten."],
          table: { head: ["Part", "The question it answers"], rows: [["Situation", "What is happening now?"], ["Background", "What should we know about their past?"], ["Assessment", "What do the measurements show?"], ["Request", "What should be done or asked?"]] },
          note: "The figures come from the file, not from the AI. A check removes sentences that invent a number or touch the treatment.",
        },
      },
    },
    box: {
      title: "Alarm box", lead: "A small box on the desk that rings even when the screen is closed.",
      sections: {
        page: { title: "Setting up the box", text: ["Open “Patients”, then “Alarm box”."], marks: ["Tick the patients to watch.", "What the box is showing right now.", "The same button as on the box: it stops the sound.", "The code of the box, to type only once."], note: "Without a box, this page is enough to show how it works." },
        degrees: { title: "The three degrees", table: { head: ["Degree", "What it means"], rows: [["1/3, to check", "The twin saw a change. The hospital score asks for nothing urgent yet."], ["2/3, urgent", "The hospital score asks for urgent help."], ["3/3, critical", "This score is at its highest, or the patient wrote a worrying message."]] } },
        ring: { title: "When it rings", steps: ["The red light turns on and the box rings. The screen shows the name, the degree and one measurement.", "Press the button. It means: “I have seen it, I am taking care of it”.", "Open the patient's file and decide."], note: "The button stops the sound, not the alert. The box rings again if the patient gets worse or writes a new worrying message." },
      },
    },
    patient: {
      title: "The patient's space", lead: "Few words and large buttons, made for a phone.",
      sections: {
        join: { title: "Joining your follow-up", steps: ["Point your phone camera at your doctor's square picture, then open the link.", "Create your account. The code is already filled in.", "Your measurements appear."], note: "No picture? Create a “Patient” account and type the code. You can also add it later." },
        today: { title: "How are you?", marks: ["The state of your body, in one sentence.", "Call for help, at any time.", "Say how you feel with one touch. Your doctor sees it at once."] },
        alert: { title: "When your measurements change", text: ["You see the same alert as your doctor, in calm words."], marks: ["What is happening.", "Touch the “?” to know whether it is serious.", "Say how you feel. The app may then ask what you were doing, or what keeps you from seeing a doctor."] },
        measures: { title: "Your measurements", marks: ["An underlined word explains itself when you touch it.", "The zone in the middle is your own habit.", "In plain words: as usual, higher or lower."] },
        write: { title: "Writing and asking questions", text: ["“Messages” writes to your doctor. They are not always in front of their screen.", "“Epicurus” is an AI assistant. It explains your measurements, but does not replace your doctor."], note: "If you feel in danger, call 190. Do not wait for a reply." },
        privacy: { title: "Your data", marks: ["What is kept, and who sees it.", "Untick this box if you do not want the AI to read your messages. Your follow-up continues normally."] },
      },
    },
    training: {
      title: "Training", lead: "An exercise for a class: find the problem before the twin does. No account needed.",
      sections: {
        case: { title: "Should you raise the alert?", text: ["Three patients, one after the other. Some are unwell, others are not."], marks: ["The patient's story.", "Raise the alert if you think they must be examined.", "Ask them first: their answer may explain everything.", "Their five measurements, hour by hour."] },
        listen: { title: "Answering a worried patient", text: ["After the three cases, a patient writes to you that she is afraid."], marks: ["Her message.", "Your reply, in your own words.", "What she heard, and the ways of answering that you used."] },
        results: { title: "Your results", marks: ["Your good decisions.", "The details, case by case.", "Three questions to discuss in class."], note: "Nothing is saved. Print the results to keep them." },
      },
    },
    help: {
      title: "Questions and problems", lead: "Answers to the most likely questions, and what the app cannot do.",
      sections: {
        problems: {
          title: "Something does not work",
          table: { head: ["Problem", "What to do"], rows: [
            ["“Wrong email or password”", "Check the capital letters. After too many tries, wait 15 minutes."],
            ["The doctor's code is refused", "It may already have been used. Ask for a new one."],
            ["No sound", "Look at the loudspeaker button in the menu, then the volume of the device. Touch the page once: the browser blocks sound before that."],
            ["The 3D body does not appear", "The device may be old. All the measurements can still be read."],
            ["“Connection lost”", "The app tries again by itself. Check the Wi-Fi."],
            ["The box no longer answers", "Check its plug and the Wi-Fi. Meanwhile, use its copy on the screen."],
            ["My trial space has disappeared", "It is erased after 24 hours. Open another one from the home page, or create an account."],
          ] },
        },
        limits: {
          title: "What the app does not do",
          text: ["It gives no diagnosis, changes no treatment and does not call the emergency services.", "It has never followed a real patient. That would take hospital data, then a study with doctors.", "It can be wrong. A long effort, for example, often triggers a false alert. This is why it asks the patient what they were doing."],
        },
        emergency: { title: "In an emergency", text: ["In Tunisia, call SAMU on 190: chest pain, trouble breathing, fainting, or thoughts of hurting yourself.", "Do not wait for an answer in the app."] },
      },
    },
  },
};
