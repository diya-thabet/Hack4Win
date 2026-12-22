# Design principles (human-machine interaction)

**Status:** Done · **Owner:** Claude

## Context
Rules from interface psychology, applied to every screen.

## User stories
- As a non-technical person, I understand the status without reading numbers.

## Specification
- **Epicurus is the status light.** The logo is a face: he laughs while the body is as usual and stops when the twin alerts. A heart (medicine), its point is his beard, his moustache is a heartbeat line. In code: `Epicure`.
- **Quiet cockpit.** Colours come from radiograph film (blues). Bright red has one meaning: something changed, or an emergency. The only other warm colours are the natural ones of the 3D body (brown-red heart and arteries); an organ in alert glows bright red.
- **Type:** Commissioner, by a Greek designer, with flared strokes in headings like letters carved in stone.
- **Motion:** only for data (heartbeat, breathing) or an event (one red wave from the heart at the alert).
- Home page: opens with the film ([phase 05](../05-effet-wow/4-film.md)), then one slider shows the whole idea, the same pulse is normal for Hédi and unusual for Youssef.
- Status shown three ways: symbol, colour, words (colour blindness).
- One main alert per screen (alert fatigue).
- Three choices on the home page (fewer choices, faster decision: Hick's law).
- Large buttons on the patient screen (easier targets: Fitts's law).
- Details shown when needed: alert reasons, glossary.
- Animations are short and stop when the system asks for reduced motion (3D body).
- Medical words explained where they appear, in the reader's language.
- One subject per page; the menu never has more than six entries.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| an alert | it is shown | a symbol and words say it, not only colour | Manual: browser check |

## Files
- `src/components/shared/Epicure.tsx`
- `src/app/globals.css`
- `src/components/public/SamePulse.tsx`
- `src/components/shared/Glossary.tsx`

## Risks and limits
- Not tested with real users; do not claim it was.

## Line in the demo
"You do not need to be a doctor to see something changed."
