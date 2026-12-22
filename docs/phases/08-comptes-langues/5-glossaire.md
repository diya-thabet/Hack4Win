# Medical words explained

**Status:** Done · **Owner:** Claude

## Context
Many users do not know these words.

## User stories
- As a patient, I tap a word and understand it.
- As a user, I search for a word.

## Specification
- A page with 16 words in three groups: a plain definition and an example each, with search.
- Underlined words on the other screens open the same definition without leaving the page.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| a phone | I tap "Pouls" | its definition appears over the page | Manual: browser, 22/12 |

## Files
- `src/components/shared/Glossary.tsx`
- `src/components/shared/Term.tsx`
- `src/i18n/fr.ts`

## Risks and limits
- Definitions must be read by someone with medical knowledge: **not done yet**.

## Line in the demo
"Every difficult word explains itself."
