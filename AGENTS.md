# StyleSchool (working title)

A web app (PWA) that teaches beginners personal and professional styling through short lessons. Each lesson ends with a practice try-on (Clothsy API) and coaching. Solo builder: Phenny. Hackathon: HackTheFashion Global'26. Hard deadline 1:00 am, 1 Jan 2027, Kenya time; aim to submit by 30 Dec.

## Read first, every session
1. docs/STATE.md (where we are, what is next)
2. The task you were given, in docs/TASKS.md
3. Only then the sections of docs/PRD.md or docs/TRD.md that the task names. Do not read whole documents unless asked.

## Stack
Next.js (App Router), TypeScript, Tailwind. API routes are the backend. Supabase (Postgres, Auth, row-level security). Vercel. Clothsy API through its official TypeScript SDK. Vitest for tests. three.js only for the optional 3D room, loaded lazily.

## Commands
- npm run dev
- npm run typecheck
- npm run lint
- npm test

## Rules
- Do one task at a time. Stop when its "Done when" checks pass. Do not start the next task.
- Do not touch files the task does not need. Do not rewrite working code.
- Secrets live only in .env.local. Never commit them, print them, or read .env files. Clothsy and coach keys are server-side only.
- Adults only. No minors in any image. No celebrity or scraped photos. Garment images only from the licence manifest.
- Coach and UI copy: never body-shaming. No "slimming" or "flattering". Talk about colour, balance, fit, occasion.
- Always label try-on as "AI preview, not size advice".
- Keep first-load JavaScript small. The 3D room is optional and lazy.
- New dependency: add one line to docs/DECISIONS.md saying why.
- Commits: small, imperative messages. NEVER add a Co-authored-by line or any co-author or collaborator trailer. A commit-msg hook rejects them.

## End of every session (required)
1. Run npm run typecheck and npm test; report the results honestly.
2. Update docs/STATE.md: done, in progress, next, blockers, files touched.
3. Append any decision to docs/DECISIONS.md.

## Docs
docs/PRD.md (what), docs/TRD.md (how), docs/TASKS.md (work list), docs/STATE.md (handoff note), docs/DECISIONS.md (why), docs/PROMPTS.md (prompt templates).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
