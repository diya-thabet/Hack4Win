# MedTwin AI

The chatbot, and the laughing face of the logo, is called Epicurus.

[![CI](https://github.com/diya-thabet/Hack4Win/actions/workflows/ci.yml/badge.svg)](https://github.com/diya-thabet/Hack4Win/actions/workflows/ci.yml)

A digital twin that compares a patient with their own normal. Prototype with simulated data, not a medical device.

Plan by phase: [docs/phases](docs/phases/README.md). Tests: `pnpm test`, plan in [the test plan](docs/phases/04-qualite-securite/7-plan-de-test.md). Container and cluster: [k8s/README.md](k8s/README.md).
Monitoring with Prometheus and Grafana: [6-supervision.md](docs/phases/04-qualite-securite/6-supervision.md).

## Run it

```bash
pnpm install
cp .env.example .env.local   # see the comments inside
pnpm db                      # optional: PostgreSQL in Docker
pnpm build && pnpm shots     # retake the pictures of the user guide (needs Chrome)
pnpm dev
pnpm ops                     # two copies of the app with Prometheus and Grafana, in Docker
pnpm demo                    # for the presentation: also works from a phone
pnpm seed                    # demo accounts; logins go to COMPTES-DEMO.md
pnpm seed:full               # same, plus more patients with messages, reports and decisions
```

Open http://localhost:3000 (French, English and Arabic). The small "live" or "saved" label under an answer shows where it came from.
The team plan is in [PLAYBOOK.md](PLAYBOOK.md).
