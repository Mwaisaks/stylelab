# Technical Requirements: Styling Learning App

Companion to the Product Requirements. Working title: *StyleSchool*. Facts about the Clothsy API below come from its public documentation as read on 18 December 2026; re-check them before relying on them.

## 1. Architecture overview

A mobile-first web app. The browser prepares and checks photos, a backend (section 5) holds the API keys, the database and the rules for roles, classes and points, and talks to Clothsy and the coach model; lesson content is static JSON.

```
Browser (Next.js UI)
  - lesson player, photo gate, results in browser storage
  - teacher dashboard (signed-in teachers only)
      |
      v
Backend: Next.js API routes on Vercel (server-only secrets)
  - learners join, resume      - tryon (idempotency, cache, budget guard)
  - coach (rubric, schema)     - progress, points, leaderboard
  - classes, dashboard, export
      |                  |                      |
      v                  v                      v
Clothsy API        Coach LLM API       Supabase (Postgres, Auth, RLS)
                                       learners, classes, progress,
                                       xp_events, cache, counters
```

## 2. Stack

| Layer | Choice | Reason |
| --- | --- | --- |
| Frontend | Next.js, TypeScript, Tailwind | Familiar, fast to build, mobile-first |
| Backend | Next.js route handlers (Spring Boot alternative in section 5.1) | One repo and deploy; secrets stay server-side |
| Database and auth | Supabase (Postgres, Auth, row-level security) | Teacher sign-in, roles and class data without extra plumbing |
| Hosting | Vercel | Quick deploys, serverless routes, env secrets |
| Try-on | Clothsy API through the official TypeScript SDK | Required by the hackathon |
| Coach | One LLM (Gemini or Claude) with JSON output | Cheap, structured feedback |
| Tests | Vitest, a Node test harness, optional Playwright | Your QA strength is a visible asset |
| CI | GitHub Actions | Lint, type check, unit tests on every push |

## 3. Clothsy integration (from the docs)

- Sign in with Google on the platform, create a key under Developer API. One active key per account. A new account starts with 20 free credits; the hackathon form gives the team extra credits.
- Person photo: JPEG or PNG up to 4 MB; resizing to about 1600 px is advised. Exactly one adult must be clearly visible, otherwise the API rejects it (code PERSON\_PHOTO\_REJECTED).
- Upload the person image first, then start the try-on with the garment given as an uploaded image or a URL. Send the garment title, since the docs say a title improves results.
- Idempotency: send an Idempotency-Key header on try-on requests so retries do not charge twice.
- Consent: the request carries an adult-consent confirmation; show the checkbox in the UI first.
- Result: most results arrive in under 30 seconds, in sync or polling mode; result links expire after 24 hours.
- Limits: about 12 try-on starts per minute per account. Failed try-ons are refunded.
- Keep the key on the server only. Never ship it to the browser.

## 4. Modules

### 4.1 Photo gate (client)

- Convert HEIC to JPEG, strip metadata, resize to a long side of about 1600 px, re-encode under 4 MB.
- Checks: minimum resolution, blur (variance of Laplacian), brightness, portrait orientation, file type by magic bytes.
- On failure show a specific, friendly tip (“stand back so your whole body fits”) and spend no credit.
- Should have: a client pose or person-count check to catch group shots and cropped bodies.

### 4.2 Try-on service (server)

- Idempotency key = hash(person photo hash + garment id + title).
- Cache by the same key; return cached result URLs while still valid, otherwise a stored sample for demo content.
- Queue so starts stay under 12 per minute; retry transient failures with backoff.
- Map documented API errors to plain user messages; never show raw errors.
- Record timings (queued, started, finished) with no personal data.

### 4.3 Credit and abuse guard

- Per-session cap (for example 6 live try-ons), a global daily budget counter, and a kill switch variable that forces demo mode.
- Rate limit each IP on all routes.
- Demo mode serves cached results for sample models and catalogue items; this is the default path for judges.

### 4.4 Coach

- Input: lesson id, scenario, the learner’s chosen garment ids and attributes (colour, cut, formality, price band).
- Output (validated JSON): {verdict, score 0-4, criteriaMissed\[\], strengths\[\], improvements\[\], principle, nextStep}.
- System prompt carries the lesson rubric and a tone rule: no body-shaming, no judging bodies, advice about colour, balance, fit, occasion only.
- Fallback to canned feedback if the model call fails or the JSON does not validate.
- Optional later: send the result image to a vision model.

### 4.5 Lessons and catalogue

Lesson file schema (JSON): id, title, minutes, steps\[\] (text or image), scenario, garmentIds\[\], rubric{criteria\[\]}, reviewerNotes. Garment manifest: id, title, category, colour, image path, source URL, author, licence. A test fails if any entry lacks a licence field.

### 4.6 Progress

Nickname and a short progress code per learner, stored with lesson completion and scores. No email for learners; they may also join a teacher’s class with a class code (section 5).

## 5. Backend

The backend is a set of server-side API routes with a managed Postgres database. It owns secrets, roles, classes, points, and the try-on and coach calls.

### 5.1 Stack decision

| Option | What it is | Speed and risk | Fit |
| --- | --- | --- | --- |
| A (recommended) | Next.js route handlers on Vercel with Supabase (Postgres, Auth, row-level security) | Fastest: one repo, one deploy; low risk | Fits 11 days, solo |
| B | Spring Boot REST API with Postgres and a Next.js front end | Slower: separate deploy, CORS, auth plumbing (about 1.5 to 2 extra days, my estimate); medium risk | Shows your Java strength; weaker on time |

This document assumes option A. Choosing B changes only this section and the stack table; the modules and the API list stay the same.

### 5.2 API

| Route | Purpose | Caller |
| --- | --- | --- |
| POST /api/learners/start | Start solo with a nickname, or join a class with a class code and nickname; returns a session | Learner |
| POST /api/learners/resume | Resume with a progress code | Learner |
| GET /api/lessons/:id | Lesson content | Learner |
| POST /api/tryon | Try-on service (section 4.2) | Learner |
| POST /api/coach | Coach feedback and rubric score | Learner |
| POST /api/progress | Record completion and award points | Learner |
| GET /api/leaderboard | Class weekly board | Class member |
| POST /api/classes | Create a class and its code | Teacher |
| GET /api/classes/:id/dashboard | Class progress and most-missed principles | Teacher |
| GET /api/classes/:id/export | CSV export | Teacher |
| PATCH /api/classes/:id | Leaderboard switch, assignments | Teacher |

### 5.3 Authentication and roles

- Teachers sign in with Supabase Auth (email link or Google).
- Learners get a signed session cookie created on join; a progress code lets them resume on another device. No learner email.
- Row-level security: a teacher reads only their own classes and members; a learner reads their own rows plus nickname and points of classmates; no table holds photos.
- Class codes are six random characters, with failed attempts rate-limited.
- Nicknames pass a basic profanity filter; teachers can remove a learner.

### 5.4 Server rules

- Every route validates input against a schema and returns plain error messages.
- Secrets (Clothsy, coach model, database service key) live only in server environment variables.
- Rate limits per IP and per session; the credit guard (section 4.3) sits in front of /api/tryon.
- Timestamps in UTC; day boundaries for streaks use Africa/Nairobi.

## 6. Points, leaderboard and teacher dashboard

- **Points are computed on the server.** The xp\_events table holds one row per award with a unique key (learner, kind, reference), so a retry never awards twice.
- **Mapping:** the coach returns a rubric score from 0 to 4 and the criteria missed; the server validates both and converts the score to points.
- **Streaks and levels** are derived from events, not stored counters.
- **Badges** are rules over events, for example three Colour lessons scored 3 or more.
- **Leaderboard:** the sum of the last seven days of points per class member, plus a Most Improved view that compares this week with last week. Both read only nickname and points.
- **Teacher dashboard:** reads aggregates only: lessons completed, average score and last active per learner, and per lesson the criteria missed most often. It never touches images.
- **Tests:** idempotent awards, streak edge cases around midnight in Nairobi, leaderboard ordering and ties, and access control (a teacher cannot read another teacher’s class).

## 7. Data model

| Table | Fields |
| --- | --- |
| teachers | id (auth user), name, createdAt |
| classes | id, teacherId, name, code, leaderboardOn, createdAt |
| learners | id, nickname, progressCode, classId (optional), createdAt |
| progress | learnerId, lessonId, completedAt, score |
| practice\_results | learnerId, lessonId, score 0-4, criteriaMissed\[\], createdAt |
| xp\_events | id, learnerId, kind, refId, points, createdAt; unique (learnerId, kind, refId) |
| badges\_earned | learnerId, badgeId, earnedAt |
| assignments | classId, lessonId, dueAt |
| tryon\_cache | key, resultUrl, expiresAt |
| counters | scope (session or global), value, resetAt |
| consent\_log | learnerId, acceptedAt, version (no photo, no face data) |

## 8. Security and privacy

- Secrets in environment variables; not committed.
- Validate uploads by magic bytes and size; reject anything else.
- Do not persist user photos on the server; hold results in the browser (IndexedDB).
- A short, honest privacy note: processed by Clothsy; disclose their retention once confirmed.
- CSP and basic security headers; CORS closed to other origins.
- Adults only; never accept a photo without the consent step.

## 9. Performance and low-data targets

- First load JavaScript under about 200 KB gzipped; lazy-load lesson images.
- Show a progress state during the wait and prepare the next screen while it runs.
- Targets: interactive in about 3 seconds on a mid-range phone over 3G; try-on time depends on the API, so measure and publish p50 and p95.

### 9.1 Optional 3D Style Room and VR

- **Platform:** one web app (a PWA). The 3D room and VR mode are optional layers on the same site; there is no native app.
- **three.js loads lazily,** only when the learner opens the room. The core app never depends on it.
- **Generated low-poly shapes** (planes, boxes, simple lights) instead of heavy models, so there are no asset licences to manage. Target: 3D code and assets under about 1.5 MB, to be measured.
- **The mirror is a texture.** The try-on result from the API is shown on a mirror plane; the realism comes from that image, not from the scene.
- **Fallback:** detect WebGL and frame rate; use the 2D home screen on weak devices or in low-data mode.
- **VR:** a WebXR session on the same page in a headset browser, as in Robotics Lab. Same screens, no new features; used for a short demo clip.
- **Order of work:** only after lessons 1 to 4 and the teacher dashboard work. Timebox: two days.

## 10. Test plan

| Layer | What |
| --- | --- |
| Unit | Photo gate checks, cache key, budget guard, error mapping, coach schema validation |
| Integration | Try-on route against a mocked Clothsy; cache hit, retry, timeout, refund paths |
| Quality harness | A script runs the 15 to 20 test pairs and writes a table: time, success, 1 to 5 scores for garment, body, skin tone, length, print |
| End to end | Lesson 1 from landing to coach feedback in demo mode |
| Accessibility | Keyboard path, contrast, alt text check |
| Manual | Five consenting adult beginners try lesson 1; record where they stall |

The harness output goes into the README as the accuracy and latency evidence.

## 11. Repository and conventions

- Monorepo with /app, /content (lessons, manifest), /scripts (test harness), /tests, /docs (PRD, TRD).
- Never add a Co-Authored-By trailer to commits.
- Small commits; main branch always deployable.
- README sections: what it is, how it works, setup, accuracy and latency results, limitations, content licences, credits to the reviewer.

## 12. Delivery plan

| Dates | Milestone |
| --- | --- |
| Dec 20-21 | Scaffold, database schema and auth, photo gate, try-on service, cache |
| Dec 22-23 | Lesson 1 end to end with coach, points and progress; then lesson 2 |
| Dec 24-26 | Lessons 3 and 4, classes, teacher dashboard, leaderboard, low-data mode |
| Dec 27-28 | Reviewer edits, demo mode, seeded demo class, harness report |
| Dec 29 | Video and Devpost write-up |
| Dec 30-31 | Buffer, final checks, submit (the 3D Style Room only if everything else is done) |

## 13. Open technical questions

1. Does the hackathon key add credits to the same account as the free 20?
2. Does the API support footwear or accessories (not needed for v1)?
3. Exact error codes and rate-limit headers (read the errors page again when coding).
4. Which LLM and quota will run the coach?
5. Vercel KV versus Supabase for the cache and counters.
