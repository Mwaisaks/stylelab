# State (handoff note)
Update this at the end of every session. Keep it under one page.

Last updated: 21 Dec 2026, after T1 (reworked to the strict spec).

## Done
- Starter kit copied into the project root; PRD and TRD in docs/PRD.md and docs/TRD.md.
- Commit hook enabled (git config core.hooksPath .githooks); rejects Co-authored-by lines.
- Public repo created: https://github.com/Mwaisaks/stylelab. Kit, docs and T0 pushed. CI passes.
- T0: Vitest 5 + React Testing Library + jsdom installed. Scripts dev, typecheck, lint, test added (typecheck runs next typegen first, so CI works on a fresh checkout). Minimal page test passes. CI workflow .github/workflows/ci.yml runs lint, typecheck and test. .env.example present; .env.local ignored by git.
- T1: Schema in supabase/migrations/0001_init.sql uses snake_case names from TRD section 7: teachers, classes, learners, progress, practice_results, xp_events, badges_earned, assignments, tryon_cache, counters, consent_log. No table stores photos. Generated codes avoid look-alike characters (0/O, 1/I). xp_events is unique on (learner_id, kind, ref_id). RLS is on for every table; anon reads nothing. Teachers read and update only their own classes, and read only learners, progress, practice_results, xp_events and badges_earned of their own classes. No learner table has a public policy: learner access goes through server routes with a signed session cookie and the service role later (D11). Migration applied to the hosted Supabase project through the SQL editor.
- T1 helpers: src/lib/supabase/browser.ts (browser client), src/lib/supabase/server.ts (server client with teacher cookies), src/lib/supabase/admin.ts (service role client, server-only), src/lib/auth.ts (getTeacher).
- T1 teacher auth: plain login page at /teacher/login (magic link and Google), auth callback route /auth/callback, sign-out server action. No dashboard.
- T1 seed: scripts/seed.mts (`npm run seed`, service role) creates demo teacher demo.teacher@styleschool.test (password StyleSchool-demo-2026, override with DEMO_TEACHER_PASSWORD) with the admin API, class code DEMO01, six learners with fictional nicknames, and a week of progress and xp_events. Safe to run twice. Seed ran on the hosted project.
- T1 tests: `npm run test:db` (vitest.db.config.mts) runs __tests__/db/rls.db.test.ts against the hosted project and passed (5 tests): teacher A reads own class; teacher A cannot read teacher B's class, learners or progress; anon client reads nothing from every table; duplicate xp_events row fails; seed script is idempotent. The test creates and removes its own test teachers with the admin API. `npm test` excludes these tests, so CI needs no secrets.
- Checks last run: lint, typecheck and `npm test` pass (1 page test); `npm run test:db` passes (5 tests).

## In progress
- Nothing.

## Next
- T2 in docs/TASKS.md (lesson content and garments).

## Blockers and open items
- Hackathon API key requested; arrives within about 24 hours of 20 Dec. Until then use the free-account key, sparingly.
- Reviewer feedback on the lesson outline pending.
- Google sign-in left to Phenny: enable Google in Supabase Auth > Providers with a Google OAuth Client ID and Secret; callback URL in Google Cloud is https://firlnvuusbzbdigtzjqg.supabase.co/auth/v1/callback. Add http://localhost:3000/auth/callback and the Vercel URL to Supabase Auth > URL Configuration. Email link works by default.
- Setup left to do by Phenny: run `vercel login` (the saved token is not valid). CI has no Supabase secrets, so the database test is not run there; add them as GitHub secrets later if you want it in CI.
- Any new migration still has to be applied by hand in the Supabase SQL editor (D12).

## Files touched last session
- copied: GEMINI.md, .env.example, .antigravityignore, .githooks/commit-msg, docs/*
- merged: AGENTS.md
- created: vitest.config.mts, __tests__/page.test.tsx, .github/workflows/ci.yml
- changed: package.json, package-lock.json, docs/STATE.md, docs/DECISIONS.md
- T1 created: supabase/migrations/0001_init.sql, src/lib/supabase/browser.ts, src/lib/supabase/server.ts, src/lib/supabase/admin.ts, src/lib/auth.ts, src/app/auth/callback/route.ts, src/app/teacher/login/page.tsx, src/app/teacher/login/actions.ts, scripts/seed.mts, __tests__/db/rls.db.test.ts, vitest.db.config.mts
- T1 changed: vitest.config.mts (loads .env.local into tests, excludes __tests__/db), package.json, package-lock.json, docs/STATE.md, docs/DECISIONS.md
