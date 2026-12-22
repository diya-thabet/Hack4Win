# Videos

**Status:** Done · **Owner:** Claude, team

## Context
Required by the subject, and our second way if the live demo fails.

## User stories
- As the jury, I can judge the work after the talk.
- As a presenter, I continue without internet.

## Specification
- `pnpm record en live` films the same scenes in English, in `videos/en/`, for the English slides.
- `pnpm build && pnpm record live` films the real app in Chrome, with invented patients. About 15 minutes. Without `live`, the AI's texts are the prepared ones. `pnpm record 03 07 live` films only two scenes.
- Result in `videos/` (not in git, too big): one film with everything, ten short clips, and `videos/photos/` with the last screen of each scene.
- 1920 x 1080, MP4 (H.264), 30 images a second, French sentences at the bottom, **no sound**: a person speaks over them.
- Nothing is a mock-up: a program moves the mouse and presses the buttons, the app answers. The title and the sentences are added after, and the seconds of waiting for the AI are shortened (about 10 seconds for a report): say so if asked.

| File | What it shows | Slide |
|---|---|---|
| `00-tout.mp4` | The ten scenes in a row | To hand in, or on a USB key |
| `01-film.mp4` | The visitor's heartbeat, then the 3D film | 1 |
| `02-jumeau.mp4` | 48 hours, the alert at hour 12, the hospital score at hour 30 | 4 |
| `03-je-vais-bien.mp4` | Doctor and phone side by side: "I feel well", the contradiction, the message | 4 |
| `04-ia-et-sources.mp4` | Numbered facts, the AI quotes them, the doctor approves a report | 9, 10 |
| `05-epicurus.mp4` | A question about a file, and chest pain answered without AI | 10 |
| `06-danger.mp4` | "I have trouble breathing" comes first on the doctor's screen | 10 |
| `07-empathie.mp4` | The unanswered emotion, and the listening mirror | 11 |
| `08-boitier.mp4` | The copy of the alarm box in the app | 5, if the real box fails |
| `09-formation.mp4` | A student decides, then falls into the trap | 6 |
| `10-trois-langues.mp4` | Arabic, the user guide, the words explained, the proof page | 18, 21 |
| `presentation/clips/boitier-esp.mp4` | The real ESP8266 box, filmed by the team, with sound (buzzer made louder, low noise removed) | 5 |

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| no internet | a video is played | the whole story is visible | Manual: to do on the presentation computer |

## Files
- `scripts/record.mjs`, `scripts/chrome.mjs`

## Risks and limits
- Play one video in the slides, on the computer of the room, before the talk.

## Line in the demo
Plan B
