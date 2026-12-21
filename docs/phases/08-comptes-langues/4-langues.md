# French, English and Arabic

**Status:** Done · **Owner:** Claude

## Context
Patients read best in their own language.

## User stories
- As a patient, I use the app in French, English or Arabic.

## Specification
- The language is in the address: `/fr`, `/en`, `/ar`. First visit follows the browser; the choice is remembered.
- Arabic reverses the whole layout. Charts keep time from left to right.
- A missing translation stops the build.
- The assistant answers in the chosen language.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| the three dictionaries | they are compared | the same values are filled in | `tests/words.test.ts` "translations keep" |
| each language | each public page opens | language and direction are right | `scripts/smoke.mjs` |
| an Arabic browser | a page without language opens | it goes to `/ar` | `scripts/smoke.mjs` |

## Files
- `src/i18n/`
- `src/proxy.ts`
- `src/components/shared/LanguagePicker.tsx`

## Risks and limits
- Claude wrote the translations. **Someone fluent must read the Arabic medical words.**

## Line in the demo
"Now the same screen in Arabic."
