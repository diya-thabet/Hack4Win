# Prevention advice and privacy

**Status:** Done, **texts to be checked by a medical person** · **Owner:** Claude

## Context
The subject asks for preventive recommendations. Patients must also know that an AI may read what they write.

## User stories
- As a patient, I read two or three simple tips that fit my situation.
- As a patient, I know who sees my data and I can refuse that the AI reads my messages.

## Specification
### Prevention
- Written in advance, no AI. Simple rules on the file (operation, blood pressure, diabetes, lungs or tobacco) choose at most three tips.
- Hidden during an alert: then the patient must talk to the doctor, not read tips.
- The doctor sees the same tips on the summary page.

| Tip | Source |
|---|---|
| Look at your scar | https://www.guysandstthomas.nhs.uk/health-information/surgical-wounds-and-preventing-infections |
| Less than 5 g of salt a day | https://www.who.int/news-room/fact-sheets/detail/sodium-reduction |
| Look at your feet (diabetes) | https://www.who.int/news-room/fact-sheets/detail/diabetes |
| Away from tobacco | https://www.who.int/news-room/fact-sheets/detail/tobacco |
| 150 minutes of movement a week | https://www.who.int/news-room/fact-sheets/detail/physical-activity |

### Privacy
- "Mon compte" says in three sentences who sees what. A line under the messages repeats it.
- If the patient refuses, their messages are left out of everything sent to the AI (assistant, reports, links between facts, listening). The doctor still reads them and is told about the refusal. One-tap answers ("Je vais bien") and measurements are still used, and the page says so.
- Allowed by default, because this is a prototype with fictional patients. Real use should ask first.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| the three demo patients | they open their page | the right tips, in three languages | `tests/training.test.ts` |
| a doctor or a stranger | they try to change the choice | refused | `tests/access.test.ts` |
| a patient who refused | the AI context is built | their messages are not in it | `tests/access.test.ts` |

## Files
- `src/lib/prevention.ts`, `src/components/app/Prevention.tsx`, `src/components/app/Account.tsx`, `setAiReads` in `src/server/patients.ts`

## Risks and limits
- The word rules can miss a condition written in unusual words. Then only the general tip shows.

## Line in the demo
"Le patient peut dire non à l'IA, et son médecin le suit quand même."
