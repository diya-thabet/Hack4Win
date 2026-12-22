# User guide and small explanations

**Status:** Done; the Arabic must be read by a fluent speaker · **Owner:** Claude, then team

## Context
A new user must understand the whole system alone, without technical or medical knowledge.

## User stories
- As a newcomer, I read what the app does and I try it by following the steps.
- As a doctor in the middle of a file, I touch "?" and understand what I am looking at.

## Specification
- `/guide`, public, in French, English and Arabic: 13 pages in five groups (discover, doctor, patient, student, help).
- Each section says what the screen is for, shows it with numbered points, then explains each number.
- 29 pictures in each language. Touch "Enlarge the picture" to read the details.
- 20 small "?" buttons beside the ideas that are not obvious. Each one links to its page of the guide.
  We chose "?" and not "!", because "!" looks like a danger in a medical app.
- Medical words keep their underlined definition. The list of words is now reached from the guide and from the menu.

## Pictures
`pnpm build && pnpm shots` plays the whole app in Chrome, as a visitor, a student, a doctor and a patient, in the three
languages at once (about 50 seconds). It also measures where each number goes, so a picture never has to be edited by hand.
Run it again when a screen changes. It uses invented patients and a database in memory.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| the three languages | a text or a number is missing in one | the tests fail | `tests/guide.test.ts` |
| the built app | I open the guide | the pages and pictures answer | `pnpm smoke` |
| a phone or Arabic | I open a page | nothing goes past the edge | Manual: browser, 22/12 |

## Files
- `src/i18n/guide/`: the texts
- `src/lib/guide.ts`: the pages and their order
- `src/components/guide/`, `src/components/shared/Hint.tsx`
- `scripts/shots.mjs`, `src/lib/guide-shots.json`, `public/guide/`

## Risks and limits
- The messages and histories of the demo patients are written in one language, so some French appears in the English and Arabic pictures.
- The pictures show the light theme only.

## Line in the demo
"Nobody needs to be trained: the app explains itself."
