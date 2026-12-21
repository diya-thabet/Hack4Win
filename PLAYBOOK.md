# Hackathon playbook

## Before Monday

- [ ] Ask the organizers: is a starter template allowed? Which language for the pitch? How long?
- [ ] Each of the 3: install Git, Node 24, pnpm, VS Code; clone the repo; `pnpm dev` works.
- [ ] Create a Vercel account, import this repo, check that a push updates the live site.
- [ ] Get an AI API key, set a spending limit, add it to `.env.local` and to Vercel.
- [ ] Rehearse once: invent a topic, build a mini demo in 2 hours, pitch it.
- [ ] Pack: chargers, extension cord, phone hotspot, HDMI adapter.

## Roles

| Who | Owns |
|---|---|
| You | Product decisions, directing Claude, final demo |
| Teammate 2 | Pitch and slides, starting at hour 2, not hour 20 |
| Teammate 3 | Design, demo content, testing on a phone, backup video |

## Picking the idea (hour 0 to 2)

Write 5 ideas, score each from 1 to 5, take the highest total.

| Question | Why it matters |
|---|---|
| Does a professor understand it in one sentence? | Jury is not mostly technical |
| Is there a visible wow moment under 30 seconds? | That is what they remember |
| Is it about a problem they live (students, university, Tunisia)? | They care more |
| Can the main flow work by hour 8? | Leaves time to polish |

Then write the demo script **before any code**:

1. The problem, told as one person's story (20 s).
2. The wow moment, live (60 s).
3. One or two more screens (60 s).
4. Impact and next steps (30 s).

## No AI slop

The jury has seen plenty of generic AI projects. Ours has to look made for one
real problem.

| Slop | What we do instead |
|---|---|
| "Revolutionary AI-powered platform" | One plain sentence: who it helps and how |
| A chatbot added because AI is trendy | AI only where it does a task the user can see |
| Purple gradients, glowing cards, emoji icons | Colors and style taken from the subject |
| Fake names like John Doe, random numbers | Realistic local data: Tunisian names, ISET courses, dinars |
| Ten half-working features | One flow that works from start to end |
| Invented statistics on slides | A number with its source, or no number |
| Text nobody on the team has read | Every word on screen and slides is read and fixed by one of us |

Test before the pitch: could this screen belong to any other project? If yes,
change it.

## Be ready for any subject

The subject may not be about AI at all. Find the closest type, then build that.

| If the subject is | Build | Wow moment |
|---|---|---|
| A management system (students, rooms, stock, requests) | List, add form, detail page, dashboard | An action on a phone updates the big screen |
| Digitizing a paper process | Online request, status tracking, approval | Days of paperwork done in 1 minute, live |
| AI or intelligent system | One input, one clear AI result, with an explanation | It handles the jury's own example |
| Data or decision support | Dashboard with filters and alerts | It points out a problem before someone asks |
| Public service or social topic | Simple mobile page, map or QR code | The jury scans a QR code and tries it |
| IoT or smart campus, with no hardware | Simulated sensors and a live dashboard | A sensor value changes and an alert appears |

For any type:
- Start with fake data in a file. Add a database (Supabase) only if the demo
  needs data shared between devices.
- Skip login unless the story needs two roles; then use a "view as" switch.
- Tell the jury honestly what is simulated if they ask.

## Timeline

| Hours | Work | Done when |
|---|---|---|
| 0-2 | Idea and demo script | Script is written and agreed |
| 2-8 | Wow moment, fake data allowed | It works on the live site |
| 8-18 | Real data and AI, design | The whole script clicks through |
| 18 | Feature freeze | No new features |
| 18-21 | Fixes, saved demo answers, backup video | Demo works with `DEMO_MODE=true` |
| 21-24 | Slides and rehearsals | 3 full run-throughs under time |

Take short breaks, and eat. A presenter who is too tired loses points.

## Quality minimum

- `pnpm build` passes before each push.
- Click through the demo script on the live site after each push.
- The label under an AI answer must say `live` when you expect the real AI.
- Check once on a phone and once on a projector-sized screen.

## If things break

| Problem | Do |
|---|---|
| AI is slow or failing | Set `DEMO_MODE=true` and redeploy |
| No internet | `pnpm start` on the laptop with `DEMO_MODE=true` (run `pnpm build` earlier, while online) |
| A feature is stuck for 1 hour | Fake it or cut it |
| A bad push | `git revert HEAD`, push |
