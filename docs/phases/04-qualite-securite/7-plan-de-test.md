# Test plan

**Status:** Done · **Owner:** Claude · **Version:** 1.0, 22/12/2026

This plan follows the vocabulary and the structure of the ISTQB, the international body that certifies software testers:
test levels, test types, design techniques, entry and exit criteria, risks, traceability. We are not certified and nobody
audited us: we use its method.

Every result below was measured on 22/12/2026 on the team's laptop. Run the commands to check.

## 1. Results in one table

| Question | Answer | Command |
|---|---|---|
| Do the rules work? | 110 automatic tests, 0 failures, about 20 seconds | `pnpm test` |
| How much of the logic is tested? | 96.6 % of the branches, 97 % of the functions | `pnpm coverage` |
| Would the tests see a bug? | 311 of 349 bugs planted on purpose were found (89 %) | `pnpm mutate` |
| Does the whole app work for people? | 24 journeys in a real browser, 0 failures | `pnpm e2e` |
| Is everybody's data closed to others? | 7 scenarios through the network, 0 failures | `pnpm smoke` |
| Does it hold with many people? | 50 people at once, one request a second each: 95 answers out of 100 in 0.08 second or less, 0 failures | `pnpm load` |
| What if a server stops? | One copy killed: 343 pages opened, 0 failures | `pnpm ops crash` |

**Branch**: each time the program must choose ("is the pulse above 90?"), there are two roads. Branch coverage counts the
roads the tests really took. It is stricter than counting lines.

**What the percentage covers**: the logic (`src/lib`, `src/server`) and the texts, in the 48 files that the unit and integration tests load.
It does not count the screens, nor 7 small files that only work inside the running app (session, forms, sound). Those are
exercised by the browser journeys, without a percentage.

## 2. Scope

| In scope | Out of scope |
|---|---|
| Detection by the twin, NEWS2 score, alarms, danger words, guardrails of the AI, access rights, accounts, the three languages, the alarm box's API, monitoring alerts | Medical validation on real patients, the quality of Fanar's own model, the electronics of the ESP8266 box, browsers other than Chrome |

## 3. Risks decide what is tested most

| # | Risk | Harm | Likelihood | Answer |
|---|---|---|---|---|
| R1 | A real worsening is not announced | Very high | Medium | Twin and NEWS2: every value, 600 virtual patients, mutation testing |
| R2 | The AI reassures wrongly, gives a treatment or invents a number | Very high | High | Code reviews each sentence, a second AI judges, 100 sentences collected, 3,000 random texts |
| R3 | A message of danger is missed | Very high | Medium | Word lists in four ways of speaking, second AI, a card that stays until someone acts |
| R4 | Somebody reads another person's file | High | Medium | Access tests on PostgreSQL for each action, network scenarios |
| R5 | The app or the AI stops during use | High | Medium | Prepared answers, failure tests, crash test, two copies |
| R6 | A person does not understand or cannot use the screen | Medium | High | Three languages, phone, accessibility rules |
| R7 | False alarms tire the doctor | Medium | Medium | 300 virtual patients who stay well, athlete and effort cases |

## 4. Test levels

| Level (ISTQB) | What is tested | Real or replaced | Number | When |
|---|---|---|---|---|
| Component (unit) | One rule at a time | Nothing outside the code | 63 tests | Each push |
| Component integration | Rules with the database, and with the AI | Real PostgreSQL engine in memory; the AI is a fake that answers well, badly, slowly or not at all | 47 tests | Each push |
| System | The built app: 7 scenarios through the network, 8 journeys in 3 languages in Chrome | Everything real except the AI (prepared answers) | 7 + 24 | Each push |
| Acceptance | The demo script, by the team | Everything | By hand | Before each presentation |

## 5. Test types

| Type (ISO 25010 quality) | How | Result |
|---|---|---|
| Functional | Levels above | See section 1 |
| Security | Access tests, commands hidden in a text (SQL injection), attempt limits, secret scan, dependency audit, CodeQL | Green in the pipeline |
| Reliability | One copy killed, database down, AI down or slow, internet cut in the browser | The app continues or says what happens |
| Performance | `pnpm load` | Section 1. With 100 people each second, one copy is full: no failure, but 95 answers out of 100 take up to 1.6 seconds |
| Accessibility | axe-core, rules WCAG 2.1 A and AA, 10 screens in 3 languages | 0 errors found by the program. A program finds only part of the problems |
| Compatibility | Computer (1280 px) and phone (390 px), left to right and right to left | Nothing wider than the screen |
| Change-related (regression) | Everything, on each push | GitHub Actions |

## 6. Design techniques

| Technique | In plain words | Where |
|---|---|---|
| Equivalence partitions | One value from each family that must behave the same | `patients`, `limits` |
| Boundary values | The last good value and the first bad one | `news2`, `limits`: every value of the NEWS2 chart, more than 600 |
| Decision table | Each combination of conditions with its expected result | Alarm state in `limits` |
| State transition | Start, pause, stop at the alert, restart | Clock in `limits`; ringing, seen, ringing again in `access` |
| Use case | A person's story from start to end | `scripts/e2e.mjs`, `scripts/smoke.mjs` |
| Property-based, random input | A truth that must hold for thousands of random inputs. The same ones each time, so a failure can be replayed | `limits`: 3,000 texts; `population`: 600 patients |
| Independent oracle | The result is calculated a second time, in another way | Twin in `twin`, NEWS2 in `limits` |
| Fault injection | We break something on purpose | AI, database, network, server |
| Mutation testing | We plant a small bug, one at a time, and see if a test notices | `scripts/mutate.mjs`, on 10 files that decide about patients |
| Error guessing | Sentences that passed the guardrails once | `guardrails` |

## 7. Traceability: from the need to the proof

| Need | Risk | Tests |
|---|---|---|
| The twin alerts before the hospital score | R1 | `twin`: hour 12 against hour 30; `population`: 300 patients; E2E-03 |
| NEWS2 is the official one | R1 | `news2`, `limits`: every value of the chart |
| "I feel well" while the body disagrees is shown to the doctor | R1 | `ai-writing`: the four cases; E2E-03 |
| The AI never treats, diagnoses or reassures wrongly | R2 | `guardrails`, `writing`, `ai-writing`, `assistant` |
| Each statement of the AI shows its source | R2 | `empathy`, `assistant`: the doctor sees the sources |
| The doctor approves, not the AI | R2 | `access`: reports; E2E-05 |
| Danger leads to 190 and warns the doctor | R3 | `guardrails`, `assistant`, `access`; E2E-04 |
| A patient's file is closed to others | R4 | `access`; smoke scenarios 2, 4 and 5 |
| The patient decides if the AI reads their messages | R4 | `access`, `ai-writing` |
| The name never goes to the AI | R4 | `writing`, `ai-writing` |
| The box rings, and stops when the doctor says "seen" | R1, R5 | `box`, `access`; E2E-06; smoke scenario 6 |
| Everything works without the AI and with a weak network | R5 | `assistant`, `ai-writing`, `database`; E2E-07 |
| Three languages, phone, accessibility | R6 | `words`, `guide`; E2E-01 and E2E-08 |
| Few false alarms | R7 | `twin`, `population`, `patients` |

## 8. Journeys in the browser

Each one runs in French, English and Arabic.

GitHub's machine has no graphics card: there, the journeys run without the 3D body, which proves that the rest works without it. The 3D body itself is checked on the laptop.

| Case | Before | Steps | Expected |
|---|---|---|---|
| E2E-01 | Nobody logged in | Open six public pages, on a computer and on a phone | No error, right direction, nothing too wide |
| E2E-02 | No account | Sign up with a short password, correct it, log out, log in with a wrong then the right password | Clear message each time, data closed after leaving |
| E2E-03 | Demo doctor, patient invited | Go to hour 11, then 12; the patient touches "I feel well" | Calm at 11, alert at 12, the contradiction opens on the doctor's screen |
| E2E-04 | Same | The patient touches "I have trouble breathing" | Call 190 is there, the doctor's card stays until "I am taking care of it" |
| E2E-05 | Demo doctor | Ask for a report, approve it | A draft first, then final and closed to changes |
| E2E-06 | Box not linked | Type the code, choose Hédi, go to hour 30, press the button | The box rings with a name it can print, then stops |
| E2E-07 | Doctor's list open | Cut the internet, bring it back | "Connection lost", last data stay, then the message goes |
| E2E-08 | Doctor, patient, visitor | Check ten screens | 0 errors on WCAG 2.1 A and AA |

## 9. When testing starts and stops

**Entry**: the code compiles, lint is clean, no key in the code.

**Exit**, checked by the pipeline: all tests pass; at least 90 % of the branches; no known serious vulnerability; the app
builds; network scenarios and browser journeys pass. By hand before a presentation: at least 80 % of planted bugs found,
load test green, demo script played once.

**Suspension**: if the hour of the alert changes, stop and do not present.

## 10. Environments, data, roles

| | |
|---|---|
| Environments | Laptop (Windows 11, Node 24), GitHub Actions (Ubuntu), local Docker and Kubernetes |
| Data | Invented patients, always the same (fixed random seed). Never real health data |
| Roles | Claude: writes and runs the automatic tests. Team: acceptance, medical reading, Arabic reading, electronic box |
| Tools | Node's own test runner and coverage, Chrome, axe-core, TypeScript, GitHub Actions |

## 11. Defects found by these tests

A test plan is worth the defects it finds. On 22/12/2026:

| Defect | Found by | State |
|---|---|---|
| The time slider jumped back when moved again too quickly: the second move was lost | E2E-03 | Corrected |
| The assistant spoke to the doctor as if to the family ("your father"), and the listening advice spoke to the patient | Watching the filmed app with the real AI | Corrected: clearer orders to the AI, and the advice is now our own sentence |
| The AI wrote "it is common in these situations" while the alert was on: false comfort | Watching the filmed app with the real AI | Corrected: clearer order to the AI, wider guardrail tested in three languages, the second AI now also reads the messages prepared for the doctor, and the last question is our own |
| Three Arabic words (depression, depressed, urgent) were never recognised, because of one letter | The new guardrail test | Corrected, each word has a test |
| The inner numbers of the twin were not checked: 97 % of its branches were covered, but the tests saw only 38 % of the bugs planted there | Mutation testing | Tests added |
| The failure probe gave up after 0.5 second, too early for a copy that starts | Crash test | Corrected |
| The recipe of the Docker image ran with an unclear user | Pipeline | Corrected |

## 12. Known limits

- "Tested" does not mean "medically proven". The patients are simulated. Only a clinical study can prove a benefit.
- In section 7, the 300 patients of `population` use the same simulator as the twin's demo. The page "How we know" uses another one, less kind.
- Fanar's live answers change each time: they are not in the automatic tests. What our code does with them is.
- The bugs that no test sees are listed by `pnpm mutate missed`. Many change nothing ("greater" instead of "greater or equal" on a decimal number).
- The test of two people using one invitation runs on a database with one connection. The protection is a single SQL command, which PostgreSQL does not cut in two.
- The load test and the app share one laptop: a server would do better.
