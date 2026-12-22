# State (handoff note)
Update this at the end of every session. Keep it under one page.

Last updated: 22 Dec 2026, after T3 (photo gate).

## Done
- Starter kit copied into the project root; PRD and TRD in docs/PRD.md and docs/TRD.md.
- Commit hook enabled (git config core.hooksPath .githooks); rejects Co-authored-by lines.
- Public repo created: https://github.com/Mwaisaks/stylelab. Kit, docs and T0 pushed. CI passes.
- T0: Vitest 5 + React Testing Library + jsdom installed. Scripts dev, typecheck, lint, test added (typecheck runs next typegen first, so CI works on a fresh checkout). Minimal page test passes. CI workflow .github/workflows/ci.yml runs lint, typecheck and test. .env.example present; .env.local ignored by git.
- T1: Schema in supabase/migrations/0001_init.sql uses snake_case names from TRD section 7: teachers, classes, learners, progress, practice_results, xp_events, badges_earned, assignments, tryon_cache, counters, consent_log. No table stores photos. Generated codes avoid look-alike characters (0/O, 1/I). xp_events is unique on (learner_id, kind, ref_id). RLS is on for every table; anon reads nothing. Teachers read and update only their own classes, and read only learners, progress, practice_results, xp_events and badges_earned of their own classes. No learner table has a public policy: learner access goes through server routes with a signed session cookie and the service role later (D11). Migration applied to the hosted Supabase project through the SQL editor.
- T1 helpers: src/lib/supabase/browser.ts (browser client), src/lib/supabase/server.ts (server client with teacher cookies), src/lib/supabase/admin.ts (service role client, server-only), src/lib/auth.ts (getTeacher).
- T1 teacher auth: plain login page at /teacher/login (magic link and Google), auth callback route /auth/callback, sign-out server action. No dashboard.
- T1 seed: scripts/seed.mts (`npm run seed`, service role) creates demo teacher demo.teacher@styleschool.test (password StyleSchool-demo-2026, override with DEMO_TEACHER_PASSWORD) with the admin API, class code DEMO01, six learners with fictional nicknames, and a week of progress and xp_events. Safe to run twice. Seed ran on the hosted project.
- T1 tests: `npm run test:db` (vitest.db.config.mts) runs __tests__/db/rls.db.test.ts against the hosted project and passed (5 tests). `npm test` excludes these tests, so CI needs no secrets.
- T2: Lesson schema and loader in src/lib/content.ts (types Lesson and Garment, parseLesson, parseGarments, getLesson, getGarment, getGarments, listLessonIds). No new dependencies (hand-written validation, D18). Lesson 1 file content/lessons/lesson-1.json (id lesson-1, "Colour and your skin tone", 4 minutes, 6 steps with one image step, scenario, garmentIds top-teal and top-rust, 4 rubric criteria, reviewerNotes; no body-shaming words in learner copy). Garment manifest content/garments.json with fields id, title, category, colour, image, sourceUrl, author, licence. Two original flat-lay SVG blouses in public/garments/ (top-teal.svg, top-rust.svg), CC0-1.0 (D17). Tests in __tests__/content.test.ts (9 tests): lesson 1 loads, references existing garments, learner copy has no banned words, licence test fails if any garment lacks or has an empty licence, image files exist, invalid lesson and garment data are rejected.
- T3: Photo gate in src/lib/photo-gate/ (client-side only, no server imports, no UI, no upload, no API calls, no pose detection). Files: config.ts (all thresholds and messages as named placeholders), types.ts, file-type.ts (magic bytes for JPEG, PNG, HEIC/HEIF brands, plain rejection message; checkFileType), prepare-image.ts (prepareImage: HEIC to JPEG through dynamic heic-to import, resize long side to 1600 px, re-encode JPEG through canvas with quality steps under 3.8 MB, metadata stripped; fitWithinMaxSide; PhotoGateError), resolution.ts, blur.ts (variance of Laplacian on downscaled grayscale), brightness.ts (mean luminance), orientation.ts (portrait or square expected), check-photo.ts (checkPhoto returns { ok, issues } with codes and friendly messages), index.ts. Added dependency heic-to (D19). Thresholds are placeholders (D20). Tests in __tests__/photo-gate/: one file per check plus check-photo and prepare-image (46 tests total in the suite).
- Checks last run: typecheck, lint and `npm test` all pass (46 tests, 9 files).

## In progress
- Nothing.

## Next
- T4 in docs/TASKS.md (try-on service). Then the remaining order from Phenny: T4, T5, T6, T7 (T2 is already done, commit c4f0e7a; T3 is done).

## Blockers and open items
- Hackathon API key requested; arrives within about 24 hours of 20 Dec. Until then use the free-account key, sparingly.
- Reviewer feedback on the lesson outline pending. Lesson 1 content is a draft.
- Google sign-in left to Phenny: enable Google in Supabase Auth > Providers with a Google OAuth Client ID and Secret; callback URL in Google Cloud is https://firlnvuusbzbdigtzjqg.supabase.co/auth/v1/callback. Add http://localhost:3000/auth/callback and the Vercel URL to Supabase Auth > URL Configuration. Email link works by default.
- Setup left to do by Phenny: run `vercel login` (the saved token is not valid). CI has no Supabase secrets, so the database test is not run there; add them as GitHub secrets later if you want it in CI.
- Any new migration still has to be applied by hand in the Supabase SQL editor (D12).
- T2 garment images are vector illustrations, not photos. Swap to licensed stock photos later through the same manifest if Clothsy try-on needs photos (D17).

## Files touched last session
- copied: GEMINI.md, .env.example, .antigravityignore, .githooks/commit-msg, docs/*
- merged: AGENTS.md
- created: vitest.config.mts, __tests__/page.test.tsx, .github/workflows/ci.yml
- changed: package.json, package-lock.json, docs/STATE.md, docs/DECISIONS.md
- T1 created: supabase/migrations/0001_init.sql, src/lib/supabase/browser.ts, src/lib/supabase/server.ts, src/lib/supabase/admin.ts, src/lib/auth.ts, src/app/auth/callback/route.ts, src/app/teacher/login/page.tsx, src/app/teacher/login/actions.ts, scripts/seed.mts, __tests__/db/rls.db.test.ts, vitest.db.config.mts
- T1 changed: vitest.config.mts (loads .env.local into tests, excludes __tests__/db), package.json, package-lock.json, docs/STATE.md, docs/DECISIONS.md
- T2 created: content/lessons/lesson-1.json, content/garments.json, public/garments/top-teal.svg, public/garments/top-rust.svg, src/lib/content.ts, __tests__/content.test.ts
- T2 changed: docs/STATE.md, docs/DECISIONS.md
- T2 committed: c4f0e7a (Add lesson 1 content, garment manifest and licence test)
- T3 created: src/lib/photo-gate/config.ts, types.ts, file-type.ts, resolution.ts, orientation.ts, brightness.ts, blur.ts, check-photo.ts, prepare-image.ts, index.ts; __tests__/photo-gate/helpers.ts, file-type.test.ts, resolution.test.ts, blur.test.ts, brightness.test.ts, orientation.test.ts, check-photo.test.ts, prepare-image.test.ts
- T3 changed: package.json, package-lock.json (heic-to), docs/STATE.md, docs/DECISIONS.md
