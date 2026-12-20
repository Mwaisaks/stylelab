# Prompt templates
Copy, fill the brackets, paste. Start a NEW chat for each task so context stays small.

## 1. Session start (every task)
Read AGENTS.md, then docs/STATE.md. Then read task [T#] in docs/TASKS.md. Read only the PRD and TRD sections it names: [list]. Before changing anything, reply with: (a) your understanding of the task in 3 lines, (b) the files you expect to create or change, (c) any question you cannot answer from the docs. Wait for my go-ahead.

## 2. Do the task
Go ahead with [T#]. Stay inside the scope. Write or update tests as the task requires. Do not start any other task. If something is unclear or the docs conflict, stop and ask.

## 3. Session end (every task)
Run npm run typecheck, npm run lint and npm test and show me the results. Update docs/STATE.md (done, in progress, next, blockers, files touched). Append any decision to docs/DECISIONS.md. Then give me a commit message in imperative form, with no co-author line.

## 4. If the agent seems to have lost context
Stop. Re-read AGENTS.md and docs/STATE.md. Tell me what you believe the current task and the last completed step are. Do not edit files until I confirm.

## 5. Review before commit
Review the diff for [T#] against its "Done when" and against AGENTS.md rules. List problems by severity. Do not change files yet.

## First task prompt, T0 (fill after scaffolding)
Read AGENTS.md, then docs/STATE.md. Do task T0 in docs/TASKS.md. The Next.js app is already scaffolded. Install Vitest and set up the npm scripts dev, typecheck, lint and test, add a minimal passing test, add a GitHub Actions workflow that runs lint, typecheck and test, and confirm .env.example is present and .env.local is ignored. Do nothing else. At the end follow the session-end steps.
