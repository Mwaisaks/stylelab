# Tasks
Work in order. One task per session. Each task ends when "Done when" passes.

## T0 Tooling
Install dependencies and set up Vitest, ESLint, scripts (dev, typecheck, lint, test), .env.example check, a GitHub Actions workflow (lint, typecheck, test). Done when: all four npm scripts run clean on the empty app and CI passes.

## T1 Data and auth
Supabase schema from TRD section 7, row-level security, teacher auth, a seed script that creates a demo class. Done when: a test proves a teacher cannot read another teacher's class.

## T2 Lesson content and garments
Lesson JSON schema and loader; lesson 1 file; garment manifest with source, author, licence; a test that fails if any garment lacks a licence. Done when: lesson 1 loads and the licence test passes.

## T3 Photo gate
Client-side resize to about 1600 px, HEIC to JPEG, size under 4 MB, quality checks (blur, brightness, orientation, resolution) with plain guidance. Done when: unit tests cover each check.

## T4 Try-on service
/api/tryon with idempotency key, cache, per-session cap, daily budget, rate limit, error mapping, mocked Clothsy for tests, real calls behind LIVE_TRYON_ENABLED. Done when: tests cover cache hit, retry, cap and failure paths.

## T5 Lesson player and practice flow
Mobile-first lesson screens; person photo choice (own with consent checkbox, or sample adult model); garment choice; progress state; result with the AI-preview label. Done when: lesson 1 works end to end in demo mode.

## T6 Coach
/api/coach with the lesson rubric, validated JSON output {verdict, score 0-4, criteriaMissed[], strengths[], improvements[], principle, nextStep}, canned fallback. Done when: schema and fallback tests pass.

## T7 Learners and points
/api/learners/start and resume, progress, xp_events with idempotent awards, streak (Africa/Nairobi), levels, badges. Done when: tests cover double-award, midnight streak and levels.

## T8 Lessons 2 to 4
Add lessons 2, 3 and 4 content and practice challenges, using reviewer corrections if they have arrived. Done when: all four lessons play end to end.

## T9 Teachers
Teacher sign-in, create class and code, learners join, dashboard, leaderboard (opt-in, weekly), CSV export. Done when: access-control tests pass and the dashboard shows seeded data.

## T10 Demo and judge path
Demo mode with cached results and sample adult models, seeded demo class, a visible demo switch. Done when: a stranger can finish lesson 1 and see the dashboard with no credits.

## T11 Quality harness
Script that runs the try-on test pairs and writes a results table (time, success, 1 to 5 scores). Done when: it outputs a table ready for the README.

## T12 Polish
Low-data mode, accessibility pass, share card, empty and error states. Done when: keyboard path works and first-load JavaScript is within budget.

## T13 Optional: 3D Style Room and VR
Only after T0 to T12 pass. Lazy-loaded three.js room, mirror texture for the latest try-on, 2D fallback, WebXR in a headset browser. Two days maximum.

## T14 Submission
README (what, how, setup, results, limits, licences, reviewer credit), screenshots, video script, Devpost text, final checks. Done when: the checklist in docs/PRD.md section 16 is complete.
