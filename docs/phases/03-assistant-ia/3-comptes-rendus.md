# Reports and messages: the doctor decides

**Status:** Done · **Owner:** Claude

## Context
The AI saves writing time. It never decides: this is AI-assisted medicine ("human in the loop": a person checks before anything counts).

## User stories
- As a doctor, I get a draft report about my patient, correct it, and approve it.
- As a doctor, I get a draft message with kind words, change it, and send it myself.
- As a patient, I can pass my question from the AI to my doctor in one tap.

## Specification
- The plan is **SAED** (Situation, Antécédents, Évaluation, Demande), the French version of SBAR: a fixed order for passing on information between carers ([HAS](https://www.has-sante.fr/jcms/c_1776178)).
- The AI part quotes numbered facts, listed below it (see [sources](4-contexte-et-sources.md)).
- A report is Markdown (simple text with marks for titles and tables), saved in the `reports` table and shown as a page.
- Code writes the measurements, the alert, the patient's words and the next steps. Fanar writes "Lecture du dossier" and "Questions à poser".
- A report starts as **"Brouillon de l'IA, à relire"**. The doctor can edit or delete it. After "J'ai relu, je valide" it shows the name and time, and nobody can change it.
- The AI writes at most three sentences of the message draft, our code adds the last question ("When can I call you today?"). During an alert, a second AI call checks that it does not comfort wrongly; if in doubt, our prepared message is used.
- The message draft has no number and no name, is at most 500 characters, and is only sent when the doctor presses "Envoyer".
- Without internet or with `DEMO_MODE=true`, prepared texts replace the AI part.
- HTML, images and links inside a report are never run or loaded.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| a new report | it is saved | it is a draft | `tests/access.test.ts` |
| an approved report | someone edits or deletes it | refused | `tests/access.test.ts` |
| another doctor, or the patient | they read or change it | refused | `tests/access.test.ts`, `scripts/smoke.mjs` |
| no AI | a report is asked | it is complete in three languages | `tests/writing.test.ts` |

## Files
- `src/lib/writing.ts`, `src/server/ai-request.ts`, `src/app/api/reports/route.ts`, `src/app/api/draft/route.ts`
- `src/components/app/Reports.tsx`, `src/components/shared/Markdown.tsx`

## Risks and limits
- The AI can still write something wrong or clumsy. That is why the doctor must approve.
- The approval is a click in our app, not a legal electronic signature.

## Line in the demo
"L'IA propose, le médecin décide."
