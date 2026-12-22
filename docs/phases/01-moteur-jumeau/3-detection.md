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
- **One dangerous value alerts at once**, without waiting 3 hours: it must reach the most urgent level of the hospital score (NEWS2, 3 points) **and** be unusual for this patient. An athlete's slow pulse stays silent.
- **Prediction** ("if nothing changes"): only after a slow change was seen. A line is drawn through the last 12 hours, 300 possible futures are played, and the app shows the range of hours in which the hospital score would ask for urgent help. If the futures disagree, it shows nothing. The doctor can look at the body at that moment, framed with dashes and called a projection.
- The explanation lists the values that moved most.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| the demo patient | the run is analysed | the twin alerts at hour 12 while NEWS2 is 0 | `tests/twin.test.ts` "hour 12" |
| the normal week | it is analysed | no alert fires | `tests/twin.test.ts` "no alert" |
| an alert | it is shown | at least two reasons are listed | `tests/twin.test.ts` "explanation" |
| one dangerous value | it arrives | the twin alerts in the same hour | `tests/twin.test.ts` "one dangerous value" |
| 60 simulated patients | the future is predicted 4 hours after the alert | the real hour is in the range for more than 65% | `tests/twin.test.ts` "prediction" |
| a stable patient | 48 hours are analysed | no alert fires | `tests/patients.test.ts` "only the patient" |

## Files
- `src/lib/twin.ts`
- `src/lib/iforest.ts`
- `src/lib/explain.ts`
- `src/lib/forecast.ts`

## Risks and limits
- Prediction measured once on 200 simulated patients: the real hour was in the range 77% of the time, and the usual error was 2 hours (4 hours after the alert). At the very moment of the alert, a prediction is possible for only 80 of the 200.
- The prediction follows a straight line. A real body can get worse faster, or recover.
- Sudden fall of oxygen, 100 simulated patients: our twin and NEWS2 see all of them in the same hour; the simple rule sees 11, the forest alone 13.
- Tested on simulated data only. The score says unusual or not, not how serious.

## Line in the demo
"It compares Hédi with Hédi."
