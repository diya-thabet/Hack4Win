# Personal baseline and anomaly detection

**Status:** Done · **Owner:** Claude

## Context
The twin learns the patient's own week, then judges each new hour.

## User stories
- As a doctor, I am warned when my patient drifts, even inside general limits.
- As a doctor, I am told why.

## Specification
- Mean and spread per measurement.
- Isolation Forest, written in the project: it learns normal readings and spots ones that do not fit. Threshold: 99th percentile of the training scores.
- Alert: unusual for 3 hours in a row and at least 2 values more than 2 spreads away.
- The explanation lists the values that moved most.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| the demo patient | the run is analysed | the twin alerts at hour 12 while NEWS2 is 0 | `tests/twin.test.ts` "hour 12" |
| the normal week | it is analysed | no alert fires | `tests/twin.test.ts` "no alert" |
| an alert | it is shown | at least two reasons are listed | `tests/twin.test.ts` "explanation" |
| a stable patient | 48 hours are analysed | no alert fires | `tests/patients.test.ts` "only the patient" |

## Files
- `src/lib/twin.ts`
- `src/lib/iforest.ts`
- `src/lib/explain.ts`

## Risks and limits
- Tested on simulated data only. The score says unusual or not, not how serious.

## Line in the demo
"It compares Hédi with Hédi."
