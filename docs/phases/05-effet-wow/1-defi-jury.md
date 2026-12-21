# Jury challenge by QR code

**Status:** To do · **Owner:** Claude

## Context
A professor plays against the twin on their own phone.

## User stories
- As a jury member, I try to beat the twin.

## Specification
- A QR code on screen opens `/training`. The result shows my hour against the twin's.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| the live site | two phones scan the code | both can play | Manual |

## Files
- `src/app/[lang]/(public)/training/Training.tsx`

## Risks and limits
- Needs the live site address and Wi-Fi in the room.

## Line in the demo
"Take out your phone and try."
