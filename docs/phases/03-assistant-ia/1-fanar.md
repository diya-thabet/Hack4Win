# Fanar connection

**Status:** Done  
**Owner:** Claude

## Goal
Live answers with a safe fallback.

## Specification
- `src/lib/ai.ts`, model `Fanar`, key `FANAR_API_KEY`
- Saved answers if slow, failing or `DEMO_MODE=true`
- Label `live` or `saved`

## Done when
- [x] Live answer in French on the laptop

## Notes
Add the key in Vercel for the live site.
