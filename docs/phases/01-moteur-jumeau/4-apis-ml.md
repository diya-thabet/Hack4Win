# External ML APIs (decision)

**Status:** Done · **Owner:** Claude

## Context
A teammate suggested DagsHub. We checked: it offers tools to run ML projects (experiment tracking, data storage), and we found no ready hosted model for vital signs.

## User stories
- As a team, we keep a demo that works offline and that we can explain.

## Specification
- Decision: no external ML API. Our own model is explainable, offline and tested.
- Reconsider later for tracking experiments on real data.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| no internet | the demo runs | detection still works | Manual: run with the network off |

## Files
- `src/lib/iforest.ts`

## Risks and limits
- A jury may ask why not a big model: patient data would leave the app and we could not explain the result.

## Line in the demo
"Our detection runs inside the app; measurements go nowhere."
