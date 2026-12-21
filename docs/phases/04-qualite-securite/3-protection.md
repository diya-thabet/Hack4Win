# Application protection

**Status:** In progress  
**Owner:** Claude

## Goal
Basic protection of the public site.

## Specification
- Security headers (`next.config.ts`)
- Keys only in `.env.local` and Vercel
- Prompt limited to 4000 characters
- Missing: limit on requests per visitor (someone could use up the Fanar quota)

## Done when
- [ ] Headers checked by the smoke test
- [ ] Request limit added if time allows
