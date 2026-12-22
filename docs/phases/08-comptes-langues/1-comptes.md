# Accounts and sessions

**Status:** Done · **Owner:** Claude

## Context
Doctors and patients each have their own space.

## User stories
- As a doctor or a patient, I create an account and log in.
- As a juror, I try the app without creating an account.
- As anyone, I can delete my account.

## Specification
- Sign up with a name, email, password (10 characters or more) and a role. Same error for a wrong email and a wrong password.
- Passwords are hashed with scrypt (slow on purpose, so stolen data is hard to use). The login cookie holds a random token; the database stores only its hash. It ends after 7 days or at logout.
- "Try it as a doctor" creates a private demo with nine fictional patients and their history (messages, one-tap answers, decisions, reports; `src/server/demo-data.ts`), deleted after 24 hours. Two jurors never disturb each other.
- 10 login attempts per email and address in 15 minutes.

## Acceptance criteria
| Given | When | Then | Verified by |
|---|---|---|---|
| a password | an account is made | the login never returns its hash | `tests/access.test.ts` "right password" |
| a session | I log out, or it expires | it is refused | `tests/access.test.ts` "session ends" |
| many attempts | the limit is reached | they are refused | `tests/access.test.ts` "attempts are limited" |
| the built app | someone signs up, then logs in | they reach their space | `scripts/smoke.mjs` |

## Files
- `src/server/accounts.ts`
- `src/server/secrets.ts`
- `src/server/session.ts`
- `src/server/auth-actions.ts`
- `src/components/public/AuthForm.tsx`

## Risks and limits
- Not built: email confirmation, forgotten password, two-step login, and checking that a doctor really is one. All four are required before real use.

## Line in the demo
"Scan this and try it: you get your own private copy."
