# State (handoff note)
Update this at the end of every session. Keep it under one page.

Last updated: 21 Dec 2026, after T1.

## Done
- Starter kit copied into the project root; PRD and TRD in docs/PRD.md and docs/TRD.md.
- Commit hook enabled (git config core.hooksPath .githooks); rejects Co-authored-by lines.
- Public repo created: https://github.com/Mwaisaks/stylelab. Kit, docs and T0 pushed. CI passes.
- T0: Vitest 5 + React Testing Library + jsdom installed. Scripts dev, typecheck, lint, test added (typecheck runs next typegen first, so CI works on a fresh checkout). Minimal page test passes. CI workflow .github/workflows/ci.yml runs lint, typecheck and test. .env.example present; .env.local ignored by git.
- T1: Schema in supabase/migrations/0001_init.sql (11 tables from TRD section 7, auth trigger for teachers, RLS on all tables, teacher policies). Applied to the hosted Supabase project through the SQL editor. Server helpers: src/lib/supabase/server.ts, src/lib/supabase/admin.ts, src/lib/auth.ts (getTeacher). Auth callback route src/app/auth/callback/route.ts (handles email link and Google code exchange). Seed script scripts/seed.mts (`npm run seed`): demo teacher demo.teacher@styleschool.local (password StyleSchool-demo-2026, override with DEMO_TEACHER_PASSWORD) and class code DEMO01. Seed ran on the hosted project. RLS test __tests__/rls.test.ts passed against the hosted project: teacher A cannot read, update or add to teacher B's class, and cannot read B's learners. Test skips when keys are missing (CI).

## In progress
- Nothing.

## Next
- T2 in docs/TASKS.md (lesson content and garments).

## Blockers and open items
- Hackathon API key requested; arrives within about 24 hours of 20 Dec. Until then use the free-account key, sparingly.
- Reviewer feedback on the lesson outline pending.
- Google sign-in left to Phenny: enable Google in Supabase Auth > Providers with a Google OAuth Client ID and Secret; callback URL in Google Cloud is https://firlnvuusbzbdigtzjqg.supabase.co/auth/v1/callback. Add http://localhost:3000/auth/callback and the Vercel URL to Supabase Auth > URL Configuration. Email link works by default.
- Setup left to do by Phenny: run `vercel login` (the saved token is not valid). CI has no Supabase secrets, so the RLS test is skipped there; add them as GitHub secrets later if you want it to run in CI.

## Files touched last session
- copied: GEMINI.md, .env.example, .antigravityignore, .githooks/commit-msg, docs/*
- merged: AGENTS.md
- created: vitest.config.mts, __tests__/page.test.tsx, .github/workflows/ci.yml
- changed: package.json, package-lock.json, docs/STATE.md, docs/DECISIONS.md
- T1 created: supabase/migrations/0001_init.sql, src/lib/supabase/server.ts, src/lib/supabase/admin.ts, src/lib/auth.ts, src/app/auth/callback/route.ts, scripts/seed.mts, __tests__/rls.test.ts
- T1 changed: vitest.config.mts (loads .env.local into tests), package.json, package-lock.json, docs/STATE.md, docs/DECISIONS.md
