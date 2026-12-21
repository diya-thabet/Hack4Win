# Design principles (human-machine interaction)

**Status:** Done · **Owner:** Claude

## Context
Rules from interface psychology, applied to every screen.

## User stories
- As a non-technical person, I understand the status without reading numbers.

## Specification
- Status shown three ways: symbol, colour, words (colour blindness).
- One main alert per screen (alert fatigue).
- Three choices on the home page (fewer choices, faster decision: Hick's law).
- Large buttons on the patient screen (easier targets: Fitts's law).
- Details shown when needed: alert reasons, glossary.
- Animations are short and stop when the system asks for reduced motion (3D body).
- Medical words explained in plain French.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| an alert | it is shown | a symbol and words say it, not only colour | Manual: browser check |

## Files
- `src/components/StatusBanner.tsx`
- `src/components/Card.tsx`
- `src/components/Glossary.tsx`

## Risks and limits
- Not tested with real users; do not claim it was.

## Line in the demo
"You do not need to be a doctor to see something changed."
