# AGENTS.md — Verification Process & Engineering Rules

Read `DESIGN.md` and `FEATURE_MAP.md` before starting any UI or feature work.

## 1. Done Means Proven (Pass / Fail Gate)
Never declare a task finished from code inspection alone. Before saying "done":
- Run the build (`npm run build`) and typecheck (`npx tsc --noEmit`).
- Run `node verify.mjs` (Playwright) and confirm it prints `PASS`.
- If anything fails, read the error output, fix the root cause, and re-run until it passes.

## 2. Use It Like a Real Person
Do not rely only on unit tests or type checks. `verify.mjs` must open the built app in a real headless browser and interact with it from a user's point of view against `FEATURE_MAP.md`:
- Verify desktop and mobile (360px wide) viewports in **both light and dark themes**.
- Test real interactions: toggling the theme (and persistence on reload), clicking a thread filter (verifying rail highlight + count + clear), opening a repo detail panel (checking `#repo-name` URL hash, Escape/Back close, and focus return), and confirming zero horizontal overflow.
- Capture and save `check-desktop.png` and `check-mobile.png` (both themes where needed) so the rendered UI can be inspected directly.

## 3. The Builder Never Grades the Build
Do not self-approve your own UI or verification results. After `verify.mjs` prints `PASS`:
- Output a concise list of changed files, test/check output, and screenshot paths.
- Stop and wait for the separate reviewer/judge (or human) to inspect the screenshots and grade the build against `DESIGN.md` and `FEATURE_MAP.md`.

## 4. One-Way Doors vs. Two-Way Doors
- **Two-way doors (reversible):** Local UI edits, CSS/token tweaks, refactoring, running builds and Playwright checks. Proceed autonomously and prove them with automated checks.
- **One-way doors (hard to reverse):** Force-pushing, deleting repos or user files, publishing/deploying to production, exposing private repo data/keys, or changing public URLs. **Hard stop**—ask for explicit human approval before executing.

## 5. Every Correction Becomes a Check
Whenever the user corrects a mistake or catches a regression:
- Do NOT just add another text reminder to a prompt or markdown note.
- Turn the fix into a **deterministic automated check** (in `verify.mjs`, ESLint, TypeScript config, or a build script) that returns PASS/FAIL so the same bug can never slip back in.
- **No unnecessary code comments:** Write self-documenting code and names. Do not leave explanatory comments, TODOs, or narrated blocks in source files (enforced by check/review).