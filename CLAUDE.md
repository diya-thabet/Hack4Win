@AGENTS.md

# Hack4Win: 24h hackathon rules

Goal: the most impressive 3-minute demo for a mostly non-technical jury.

- No AI slop: plain specific wording, realistic local data, a design that fits
  the subject, no invented statistics. See `PLAYBOOK.md`.
- AI is optional: add it only if the subject or the story needs it.
- Build only what the demo script shows. Fake the rest with seeded data.
- One main "wow moment". It gets built first and polished most.
- Keep tests few and fast (`pnpm test`). No refactoring, no new library without a clear demo reason.
- Before each push: `pnpm build`, then click through the demo script.
- Commit small, push to `main` often. Pull before starting a task.
- Never commit keys. They live in `.env.local` and the hosting settings.
- `DEMO_MODE=true` must always keep the whole demo working offline.
- After hour 18: bug fixes and polish only.

Layout: pages in `src/app/[lang]/` (`(public)/`, `doctor/`, `patient/`), components in `src/components/`
(`app/` logged in, `public/`, `twin/`, `shared/`), twin engine and AI in `src/lib/`, accounts and database in
`src/server/`, every visible word in `src/i18n/` (fr, en, ar: add all three).

Access rules live in the queries of `src/server/patients.ts`. Any new read or action on a patient goes through
them and gets a line in `tests/access.test.ts`. Database: `pnpm db` (Docker).
