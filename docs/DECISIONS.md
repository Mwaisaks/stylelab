# Decisions
Append one line per decision: ID, date, decision, reason.

- D1, 20 Dec: Backend = Next.js route handlers + Supabase (Postgres, Auth, RLS). Reason: fastest for one person in about 10 days. Spring Boot is the alternative if Phenny prefers it; it costs about 1.5 to 2 extra days (estimate). CONFIRM.
- D2, 20 Dec: One responsive web app (PWA). 3D Style Room and VR are optional layers on the same site, built last.
- D3, 20 Dec: Garment images from free licensed stock, recorded in a manifest with source, author and licence.
- D4, 20 Dec: English first; Kiswahili later.
- D5, 20 Dec: Learners need no email. Solo mode is the default; classes are optional. Classes are for adults only.
- D6, 20 Dec: Tests use Vitest with React Testing Library and jsdom, per the Next.js guide. Reason: AGENTS.md names Vitest; minimal setup for component and unit tests.
- D7, 20 Dec: Coding agent is Freebuff only until further notice. Antigravity is installed but not used as an agent for now.
- D8, 21 Dec: Add @supabase/supabase-js. Reason: Supabase Auth and Postgres client (TRD section 5). The hosted project uses the new publishable and secret keys, mapped to NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY in .env.local.
- D9, 21 Dec: Add @supabase/ssr. Reason: cookie-based server and browser clients for teacher Supabase Auth.
- D10, 21 Dec: Add server-only. Reason: keeps the service role key out of client bundles.
- D11, 21 Dec: Teacher access is enforced by RLS policies for role authenticated. Learner access (own rows plus classmates' nickname and points) is enforced in server API routes with a signed session cookie and the service role, starting in T7. Learners are not Supabase Auth users. Reason: learners have no email (D5); no learner policies can bind to auth.uid(). Learner tables have no public policies.
- D12, 21 Dec: Migration supabase/migrations/0001_init.sql is applied by hand in the hosted Supabase SQL editor. Reason: direct database host is IPv6 only and unreachable from the dev machine; no Supabase CLI or management token available.
- D13, 21 Dec: T1 schema uses snake_case table and column names from TRD section 7. Reason: matches the TRD.
- D14, 21 Dec: Generated codes use the alphabet ABCDEFGHJKLMNPQRSTUVWXYZ23456789 (no 0/O, 1/I look-alikes). classes.code allows any A-Z0-9 because the fixed demo code DEMO01 must pass the check. Reason: learners type codes by hand; demo code stays fixed for the seed script.
- D15, 21 Dec: learners.class_id is ON DELETE SET NULL; other foreign keys cascade. Reason: a learner can stay in solo mode if the class is removed.
- D16, 21 Dec: `npm run test:db` is a separate script from `npm test`. Reason: CI has no Supabase secrets; `npm test` must run without them. test:db creates and removes its own test teachers with the admin API.
- D17, 22 Dec: T2 garment images are original flat-lay SVG illustrations made for the project and listed in content/garments.json as CC0-1.0 with StyleSchool as author. Reason: no licence ambiguity, works offline and in demo mode; real licensed photos can replace them later through the same manifest.
- D18, 22 Dec: Lesson content is validated by a small hand-written validator in src/lib/content.ts, not a schema library. Reason: avoids a new dependency and keeps first-load JavaScript small.
- D19, 22 Dec: Add heic-to (LGPL-3.0) for HEIC/HEIF photo conversion. Reason: iPhone photos are often HEIC and browsers cannot always decode them; it is imported dynamically inside prepareImage only for HEIC/HEIF files, so first-load JavaScript stays small.
- D20, 22 Dec: Photo gate thresholds are placeholder constants in one file, src/lib/photo-gate/config.ts. Quality checks are pure functions on RGBA pixel arrays so they can be unit-tested without a browser canvas. Reason: easy to tune with real photos later; no server imports in photo-gate.
