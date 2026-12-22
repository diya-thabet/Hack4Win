# 3D twin

**Status:** Done · **Owner:** Claude

## Context
The twin made visible, with the real shapes of a human body.

## User stories
- As a jury member, I see the heart beat at the patient's pulse.
- As a doctor, I recognise the heart, its arteries, the lungs and the bones.

## Specification
- Real anatomy: bones, teeth, rib cartilage, heart muscle, coronary arteries and veins (the small vessels that feed the heart), aorta (the largest artery), venae cavae (the largest veins), airways and lung vessels.
- Three views: Body, Heart, Lungs. Drag to turn.
- The heart beats at the measured pulse: the atria (upper chambers) squeeze first, then the ventricles (lower chambers). Lungs and ribs move at the measured breathing rate.
- Heart and lungs glow bright red when their measurements are unusual; fever warms the bones.
- Ribs become see-through in front of the heart.
- Loaded only in the browser. A flat drawing shows while it gets ready, and stays if the browser cannot show 3D.
- Works offline: the model is one local file, `public/body.glb` (3.6 MB).

## Source and licence
- Model: **BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International**, version 4.0. [Download page](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html), [licence](https://dbarchive.biosciencedbc.jp/en/bodyparts3d/lic.html).
- The licence allows any use if the authors are named: the credit is written under the 3D body, in the three languages.
- What we changed: chose the pieces, removed detail the eye does not see, chose the colours, added the movement.
- **The outer surface of the lungs is ours.** The source has airways and lung vessels but no lung surface. `scripts/build-body.mjs` calculates it: the space around each lung's own airways and vessels, inside the ribs and outside the heart.

## Make the file again
1. Put the `.obj` files of `partof_BP3D_4.0_obj_99.zip` in one folder, with the missing pieces from `isa_BP3D_4.0_obj_99.zip` (teeth, ventricle wall `FJ2428`, heart veins).
2. Add the two lists as `partof_element_parts.txt` and `isa.txt`.
3. `node scripts/build-body.mjs <folder>` (about 20 seconds).

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| a normal patient | the screen opens | natural colours, no bright red organ | Manual: browser, checked 22/12 |
| an alert | the hour of the alert is reached | the concerned organs glow bright red | Manual: browser, checked 22/12 |
| the development laptop | the body moves | about 120 images per second, ready in about 1 second | Measured 22/12, development mode |
| reduced motion | the screen opens | the body does not move | Manual: system setting, not yet checked |

## Files
- `src/components/twin/Body3D.tsx`
- `src/components/twin/body3d-scene.ts`
- `src/components/twin/TwinBody.tsx`
- `scripts/build-body.mjs`
- `public/body.glb`

## Risks and limits
- One model body (an adult man) for every patient: the movement and the alerts are the patient's, the shape is not.
- The heartbeat is a simple squeeze that shows the rhythm, not a simulation of the heart muscle.
- A slow graphics card may show fewer images per second.

## Line in the demo
"This is his twin: the heart beats at his real pace."
