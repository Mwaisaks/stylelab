# Decisions
Append one line per decision: ID, date, decision, reason.

- D1, 20 Dec: Backend = Next.js route handlers + Supabase (Postgres, Auth, RLS). Reason: fastest for one person in about 10 days. Spring Boot is the alternative if Phenny prefers it; it costs about 1.5 to 2 extra days (estimate). CONFIRM.
- D2, 20 Dec: One responsive web app (PWA). 3D Style Room and VR are optional layers on the same site, built last.
- D3, 20 Dec: Garment images from free licensed stock, recorded in a manifest with source, author and licence.
- D4, 20 Dec: English first; Kiswahili later.
- D5, 20 Dec: Learners need no email. Solo mode is the default; classes are optional. Classes are for adults only.
- D6, 20 Dec: Tests use Vitest with React Testing Library and jsdom, per the Next.js guide. Reason: AGENTS.md names Vitest; minimal setup for component and unit tests.
- D7, 20 Dec: Coding agent is Freebuff only until further notice. Antigravity is installed but not used as an agent for now.
