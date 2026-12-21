# Decisions
Append one line per decision: ID, date, decision, reason.

- D1, 20 Dec: Backend = Next.js route handlers + Supabase (Postgres, Auth, RLS). Reason: fastest for one person in about 10 days. Spring Boot is the alternative if Phenny prefers it; it costs about 1.5 to 2 extra days (estimate). CONFIRM.
- D2, 20 Dec: One responsive web app (PWA). 3D Style Room and VR are optional layers on the same site, built last.
- D3, 20 Dec: Garment images from free licensed stock, recorded in a manifest with source, author and licence.
- D4, 20 Dec: English first; Kiswahili later.
- D5, 20 Dec: Learners need no email. Solo mode is the default; classes are optional. Classes are for adults only.
- D6, 20 Dec: Tests use Vitest with React Testing Library and jsdom, per the Next.js guide. Reason: AGENTS.md names Vitest; minimal setup for component and unit tests.
- D7, 20 Dec: Coding agent is Freebuff only until further notice. Antigravity is installed but not used as an agent for now.
- D8, 21 Dec: Add @supabase/supabase-js, @supabase/ssr and server-only. Reason: Supabase Auth and Postgres (TRD section 5); server-only keeps the secret key out of client bundles. The hosted project uses the new publishable and secret keys, mapped to NEXT_PUBLIC_SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY in .env.local.
- D9, 21 Dec: Teacher access is enforced by RLS policies for role authenticated. Learner access (own rows plus classmates' nickname and points) is enforced in server API routes with a signed session cookie and the service role, starting in T7. Reason: learners have no Supabase Auth accounts (D5); no learner policies can bind to auth.uid().
- D10, 21 Dec: Migration supabase/migrations/0001_init.sql is applied by hand in the hosted Supabase SQL editor. Reason: direct database host is IPv6 only and unreachable from the dev machine; no Supabase CLI or management token available.
