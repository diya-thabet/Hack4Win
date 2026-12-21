# 3D twin

**Status:** Done · **Owner:** Claude

## Context
The twin made visible.

## User stories
- As a jury member, I see the heart beat at the patient's pulse.

## Specification
- Skeleton drawn in code with three.js: no model file, no licence issue.
- Heart beats at the pulse, lungs move at the breathing rate.
- Drawn like a radiograph. Heart and lungs turn red when their measurements are unusual; fever turns the bones red. It can be turned by dragging.
- Loaded only in the browser; a flat drawing replaces it if the browser cannot show 3D.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| a normal patient | the screen opens | the body is blue | Manual: browser, checked 21/12 |
| an alert | hour 12 is reached | the concerned organs are red | Manual: browser |
| reduced motion | the screen opens | the body does not move | Manual: system setting, not yet checked |

## Files
- `src/components/twin/Body3D.tsx`
- `src/components/twin/body3d-scene.ts`
- `src/components/twin/skeleton-shape.ts`
- `src/components/twin/TwinBody.tsx`

## Risks and limits
- Simplified drawing, not an anatomy lesson.

## Line in the demo
"This is his twin: the heart beats at his real pace."
