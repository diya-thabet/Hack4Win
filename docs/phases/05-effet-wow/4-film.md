# Opening film on your own heartbeat

**Status:** Done · **Owner:** Claude

## Context
The home page opens with a 28-second film. It is not a video: the real 3D anatomy is played live, at the rhythm of the visitor's heart.

## User stories
- As a professor, I feel my own pulse, and the heart on the screen beats with me.
- As a person in a hurry, I skip it with one button.

## Specification
- **Opening:** a heart in the dark. The visitor touches a button at each beat; after 5 touches the heart takes that rhythm. One missed touch changes nothing (middle gap, not the average).
- **Film:** 1. the heart; 2. light runs along the vessels and uncovers the lungs; 3. the bones and the full body; 4. thousands of points leave the body and form its digital twin; 5. "I'm fine", says the patient; 6. the twin turns red; end: the name of the idea and the button "Try it as a doctor".
- The heart sound follows the same rhythm; it can be turned off.
- Bright red appears only at the alert, like in the rest of the app.
- "Skip" is always there. Seen once, it opens at the end until the tab is closed; "Watch again" replays it.
- Reduced motion, or no 3D on the device: the end screen comes at once, with the same words and buttons.
- Slow computer: fewer pixels, then no glow, by itself. Nothing is drawn while the film is off the screen.
- In Arabic the picture is mirrored to leave room for the words.
- Works offline.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| touches at 75 per minute | one is missed | the app still reads 75 | `tests/words.test.ts` "a pulse is read" |
| the whole film | 151 moments are looked at | no picture is empty | Manual: browser check |
| the end of the film | the button is pressed | the demo opens | `scripts/smoke.mjs` |

## Files
- `src/components/public/Film.tsx`
- `src/components/public/film-scene.ts`
- `src/lib/tap.ts`, `src/lib/sound.ts`

## Risks and limits
- A pulse counted by touch is not a medical measurement. The page says so.
- Tested in one browser, on one computer and at phone size: not yet on a real phone.
- 3D body: BodyParts3D, © The Database Center for Life Science, CC BY 4.0. The credit must stay visible.

## Line in the demo
"This heart is yours."
