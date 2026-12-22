# Monitoring with Prometheus and Grafana

**Status:** Done, on the laptop · **Owner:** Claude

## Context
A medical app must not stop without anybody knowing. Prometheus collects numbers, Grafana draws them. Vercel cannot
host these two programs, so they run on our computer, with a full copy of the system. They also watch the public site.

## User stories
- As an IT team, I see in one look whether the app works, and I am told what is wrong in plain words.
- As a visitor, I notice nothing when one copy of the app stops.

## Specification
- `pnpm ops` starts eight containers: two copies of the app, a load balancer (it shares the visitors), a database, and the monitoring.
- A probe opens the login page every two seconds, like a visitor. That is how availability is measured. A page not open after 1.5 seconds counts as a failure.
- `/api/metrics` gives numbers only: never a name, a message or an identifier. It needs a secret token. Without one, as on Vercel, the address does not exist.
- Eight alerts, among them: system unreachable, one copy stopped, database stopped, AI not answering, and a danger message waiting for more than 5 minutes.
- Every port is open to this computer only. Passwords are invented at the first start in `monitoring/.env`, which is never committed.

## Show it
```powershell
pnpm ops
```
```powershell
pnpm ops visit 3
```
```powershell
pnpm ops crash
```
Grafana: http://localhost:3300. App: http://localhost:8080. Prometheus: http://localhost:9090. Stop with `pnpm ops stop`.

`visit` sends twelve invented doctors. `crash` kills one copy for 30 seconds while opening ten pages a second, then counts the failures.

Measured on 22/12/2026, four runs of `crash`: 341, 340, 340 and 343 pages opened, 0 failures, slowest page 0.6 second. In the
second run the probe did mark one failure: it gave up after 0.5 second, while the copy that came back opened its first page.
It was slow, not broken. The probe now waits 1.5 seconds; the last two runs show no failure anywhere.

Pictures for the slides: `docs/phases/06-livrables/captures/`.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| two copies running | one is killed | no visitor sees an error | `pnpm ops crash`, 22/12/2026 |
| patients in the database | Prometheus reads the numbers | no name, city or identifier is in them | `tests/metrics.test.ts` |
| the alert rules | a copy stops, or a danger message waits | the right alert fires, and only it | `rules.test.yml`, in the pipeline |

## Files
- `monitoring/`: containers, load balancer, Prometheus, alerts, dashboard
- `scripts/ops.mjs`, `src/lib/metrics.ts`, `src/server/metrics.ts`, `src/app/api/metrics/route.ts`

## Risks and limits
- "Never down" is not a promise we can make. There is one database and one computer: if one of them stops, the system stops.
- The alerts are shown in Grafana and Prometheus. They are not sent by email or phone.
- The very first start is slow (Grafana prepares its own database): start it well before a presentation.
- Visitors are simulated. This is not a measure of real use.

## Line in the demo
"I switch off one server. Look: the patient's follow-up continues."
