# Simulated patients

**Status:** Done · **Owner:** Claude

## Context
No sensors are available, so readings are generated. The same seed always gives the same data, so the demo never surprises us.

## User stories
- As a presenter, I get the same run every time.
- As a doctor, I follow several patients with different situations.

## Specification
- 7 normal days (168 readings) then 48 hours, one reading per hour: pulse, breathing, temperature, SpO2 (oxygen in the blood), systolic pressure (pressure when the heart contracts).
- Three patients: Hédi (complication), Salma (stable), Youssef (athlete, slow resting pulse).
- Type `Scenario {seed, complication, normal?}`.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| the same scenario | the twin is built twice | the readings are identical | `tests/twin.test.ts` "same result every time" |
| the athlete | his week is analysed | a pulse near 49 is normal and no alert fires | `tests/patients.test.ts` "slow resting pulse" |

## Files
- `src/lib/patient.ts`
- `src/lib/roster.ts`

## Risks and limits
- No day/night rhythm. Never present the data as real.

## Line in the demo
"These are simulated readings, one per hour."
