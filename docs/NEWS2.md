# NEWS2 scoring (reference for the code)

Source: Royal College of Physicians, "Chart 1: The NEWS scoring system", 2017.
https://www.rcp.ac.uk/media/alxev00t/news2-chart-1_the-news-scoring-system_0_0.pdf

| Parameter | 3 | 2 | 1 | 0 | 1 | 2 | 3 |
|---|---|---|---|---|---|---|---|
| Respiration (/min) | ≤8 | | 9-11 | 12-20 | | 21-24 | ≥25 |
| SpO2 scale 1 (%) | ≤91 | 92-93 | 94-95 | ≥96 | | | |
| Air or oxygen | | oxygen | | air | | | |
| Systolic BP (mmHg) | ≤90 | 91-100 | 101-110 | 111-219 | | | ≥220 |
| Pulse (/min) | ≤40 | | 41-50 | 51-90 | 91-110 | 111-130 | ≥131 |
| Consciousness | | | | alert | | | CVPU |
| Temperature (°C) | ≤35.0 | | 35.1-36.0 | 36.1-38.0 | 38.1-39.0 | ≥39.1 | |

Total 0-4 low risk (a single 3 needs urgent review), 5-6 medium, 7 or more high.
We implement scale 1 only; scale 2 (certain lung patients) is out of scope and we say so.
