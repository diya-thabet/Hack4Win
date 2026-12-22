# Empathy and mood

**Status:** Done · **Owner:** Claude

## Context
Patients often show an emotion and get only a medical answer. In one study of patient messages, 52% held an emotion or difficulty, and 13% of the replies studied showed empathy ([JMIR 2026](https://formative.jmir.org/2026/1/e87195)).

Words used here:
- **Empathy:** understanding what someone feels, and showing it.
- **ECCS:** a research scale. It asks: the patient showed an emotion, did the reply take it into account? From 0 (ignored) to 6 (shared experience). [Source](https://pmc.ncbi.nlm.nih.gov/articles/PMC6884685)
- **NURSE:** five ways to answer an emotion: Name, Understand, Respect, Support, Explore. [Source](https://www.vitaltalk.org/guides/responding-to-emotion-respecting)
- **PHQ-2:** two questions about mood, scored 0 to 6. From 3, talk about it. Not a diagnosis. [Source](https://pubmed.ncbi.nlm.nih.gov/14583691/)

## User stories
- As a doctor, I am told when a patient shows an emotion, before I answer.
- As a doctor, I can review how I listened. Only I see it.
- As a patient, I can say how my mood is, if I want to.
- As a patient, I can say what I was doing just before an alert.

## Specification
- **While writing:** when an emotion waits for a reply, five NURSE buttons appear. Each adds a sentence, and lights up when the message already does it.
- **"Mon écoute":** the AI finds the emotions in the last 30 messages. Then, for each reply (8 at most), it answers one question: "did the doctor hear this emotion?". Code sets the level and calculates the average. The advice at the end is one of our own sentences: the AI sometimes spoke to the patient instead of the doctor. Nothing is saved.
- Text only: no camera, no voice.
- **Mood:** two optional questions on the patient's page. The answer goes to the doctor. The page reminds the patient of 190.
- **"Que faisiez-vous juste avant ?":** effort, stress, bad sleep or nothing unusual, asked only during an alert. The doctor sees what to do with the answer.
- The AI may not write that a patient has depression: such a sentence is removed.

## Measured
| Method | 24 new sentences (8 per language) |
|---|---|
| Word rules alone | 15 correct |
| AI placing all replies on the scale at once | 17 correct |
| **AI, one yes/no question per reply (used)** | **24 correct** |

We wrote these sentences ourselves, and chose the last method after seeing the errors of the second on the same sentences. It is a good sign, not a scientific validation.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| an emotion in French, English, Arabic | it is written | it is found | `tests/empathy.test.ts` |
| the AI invents a message or an emotion | code reads its answer | it is ignored | `tests/empathy.test.ts` |
| no answered emotion | the score is asked | no score is shown | `tests/empathy.test.ts` |
| no AI | the review is asked | word rules answer, and the page says so | `tests/empathy.test.ts` |

## Files
- `src/lib/empathy.ts` (rules, score), `src/lib/listening.ts` (AI), `src/app/api/empathy/route.ts`
- `src/components/app/Listening.tsx`, `src/components/shared/Messages.tsx`, `src/components/app/PatientSections.tsx`

## Risks and limits
- It measures words, not sincerity. A doctor can press a button without meaning it.
- Levels 4 and 5 come from word rules, so a very good but unusual reply gets level 3.
- The wording of the PHQ-2 questions must be checked by a medical person, above all in Arabic. We found no version validated in Tunisia.

## Line in the demo
"C'est un miroir, pas une note."
