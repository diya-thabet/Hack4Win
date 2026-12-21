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

Layout: screens in `src/app/` (`medecin/`, `patient/`, `formation/`, home `page.tsx`), twin engine in
`src/lib/` (`twin.ts`, `iforest.ts`, `news2.ts`), AI call in `src/lib/ai.ts`.
