# State (handoff note)
Update this at the end of every session. Keep it under one page.

Last updated: 20 Dec 2026, after T0.

## Done
- Starter kit copied into the project root; PRD and TRD in docs/PRD.md and docs/TRD.md.
- Commit hook enabled (git config core.hooksPath .githooks); rejects Co-authored-by lines.
- Public repo created: https://github.com/Mwaisaks/stylelab. Kit, docs and T0 pushed. CI passes.
- T0: Vitest 5 + React Testing Library + jsdom installed. Scripts dev, typecheck, lint, test added (typecheck runs next typegen first, so CI works on a fresh checkout). Minimal page test passes. CI workflow .github/workflows/ci.yml runs lint, typecheck and test. .env.example present; .env.local ignored by git.

## In progress
- Nothing.

## Next
- T1 in docs/TASKS.md (Supabase schema, RLS, teacher auth, seed script).

## Blockers and open items
- Hackathon API key requested; arrives within about 24 hours of 20 Dec. Until then use the free-account key, sparingly.
- Reviewer feedback on the lesson outline pending.
- Backend choice: assumed Next.js routes plus Supabase (see DECISIONS D1).
- Setup left to do by Phenny: run `vercel login` (the saved token is not valid); paste real Clothsy, coach (Gemini) and Supabase keys into .env.local.

## Files touched last session
- copied: GEMINI.md, .env.example, .antigravityignore, .githooks/commit-msg, docs/*
- merged: AGENTS.md
- created: vitest.config.mts, __tests__/page.test.tsx, .github/workflows/ci.yml
- changed: package.json, package-lock.json, docs/STATE.md, docs/DECISIONS.md
