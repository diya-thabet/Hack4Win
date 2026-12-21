# GitHub Actions pipeline

**Status:** Done  
**Owner:** Claude

## Goal
Check automatically on each push.

## Specification
- Secret scan, dependency audit, lint, types, tests, build
- Smoke test: pages, API limits, security headers
- CodeQL code security scan, in parallel
- File: `.github/workflows/ci.yml`

## Done when
- [x] Workflow written and checks pass locally

## Notes
Watch the Actions tab after a push. A red run: fix before anything else.
