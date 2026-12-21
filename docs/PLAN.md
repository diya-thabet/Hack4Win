# Build plan to Tuesday evening

| When | Work | Done when |
|---|---|---|
| Mon 22:00-23:00 | Idea, scenario, plan | Team agrees |
| Mon 23:00 - Tue 03:00 | Simulated vitals, NEWS2, personal baseline, anomaly model, clinician dashboard | The alert fires on the live site |
| Tue 03:00-07:00 | Training view, patient profile, alerts, messages | Whole script clicks through |
| Tue 07:00-10:00 | Assistant and explanations (Fanar if the key arrives, else rules and saved answers) | Works with and without a key |
| Tue 10:00-13:00 | Design and French wording; feature freeze at 13:00 | Passes the "no AI slop" test |
| Tue 13:00-15:00 | Functional and technical documentation | In `docs/`, in French |
| Tue 15:00-18:00 | Slides, backup video, 3 rehearsals | Under time |

Sleep in turns: the presenter needs some.

## Who does what now
- **Team:** request a Fanar key at https://api.fanar.qa/request (put it in `.env.local` and Vercel,
  never in chat). Find someone who knows medicine to check the scenario.
- **One teammate:** start the slides from the script.
- **Claude:** build the app.

## Fanar (from its API specification, not yet tested)
OpenAI-compatible, `https://api.fanar.qa/v1/chat/completions`, bearer key, model `Fanar`.
French support is not documented: test it first.
