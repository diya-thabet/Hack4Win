# Personal baseline and anomaly detection

**Status:** Done  
**Owner:** Claude

## Goal
Detect drift from the patient's own normal with machine learning.

## Specification
- Mean and spread per measurement
- Isolation Forest (learns normal readings, spots ones that do not fit)
- Alert: 3 unusual hours in a row and at least 2 values far from normal
- Files: `src/lib/twin.ts`, `src/lib/iforest.ts`

## Done when
- [x] Alert at hour 12, NEWS2 urgent at hour 30
- [x] No alert in the normal week

## Notes
The model says unusual or not. It does not measure severity.
