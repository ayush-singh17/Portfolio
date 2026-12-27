# FEATURE_MAP.md: Developer Portfolio

What a visitor can do, and how `verify.mjs` proves it. Read with `DESIGN.md`; where they differ, this file wins.

## Rules for the builder (Codex)
- Build Phase 1 only. Ask before starting Phase 2.
- Write `verify.mjs` with Playwright. Every **Verify** line becomes a check that prints PASS or FAIL with its feature ID.
- Never invent facts, dates, numbers, links or screenshots. Show a visible `TODO` and list it at the end.
- A build with any `TODO` is not ready to publish.

## Overrides to DESIGN.md
- Open, minimal look. Light `--bg` is `#FFFFFF`, light `--surface` is `#F4F5F1`.
- Several pages, built with Astro as static output for GitHub Pages.
- Case studies have their own pages. Other repos open in a detail panel.
- A skippable terminal intro and gentle reveals are allowed. No scroll hijacking.

## Routes
`/`, `/work/`, `/work/<slug>/` (five), `/about/`, `/contact/`, `404`. Phase 2: `/how-i-built-this/`. Phase 3: `/playground/`.

## Phase 1: launch

### F1. Light and dark themes
The visitor gets their system theme and can switch from any page. The choice persists.

| Token | Light | Dark |
|---|---|---|
| bg | `#FFFFFF` | `#121821` |
| surface | `#F4F5F1` | `#1A222D` |
| text | `#171B22` | `#E8EBF0` |
| muted | `#565D66` | `#98A2B1` |
| line | `#D5D8D2` | `#2C3643` |
| accent | `#2B47C9` | `#93A9FF` |

- Applied before first paint, so no flash. Diagrams, panel and browser theme color follow it.
- If storage is unavailable, the toggle still works for the current page.
- **Verify:** both system settings on first visit; toggle and reload; every route in both themes; text contrast is AA.

### F2. Header and footer
Floating pill header with Home, Work, About, Contact and the theme toggle. Footer with email, GitHub, LinkedIn and résumé.
- **Verify:** every link resolves; menu works by keyboard and Escape closes it; all fits at 360px.

### F3. Opening
Name, one sentence on what I do, "See the work" button, "Contact" link and a four-line chapter index.
- **Verify:** readable without JavaScript; each chapter link lands on `/work/#chapter-N`.

### F4. Terminal intro
Replays my history as `git log --oneline`, one line per chapter. Under 4 seconds, skippable, once per visit.
- **Verify:** skip works by click, tap and key; absent with reduced motion; never hides F3.

### F5. Flagship carousel
Five cards on Home: screenshot or diagram, name, one line, status. No autoplay.
- **Verify:** five cards open the right pages; works by swipe, buttons and keyboard.

### F6. Story timeline (`/work/`)
Four chapters ordered by first commit, with every repo in DESIGN.md section 7. Desktop: date rail, reading column, margin notes. Mobile: one column, dates above.
- The three Little Lemon backend repos share one row with three links.
- **Verify:** every `projects.json` entry appears exactly once; no horizontal scroll at 360px.

### F7. Case studies
Order: JournalFinder, PMinds, anime assistant, Provenance Engine, Movie Booking. Each has: problem, what I built, my role, architecture diagram, one hard decision, evidence with its conditions, limits and what I'd change, repo link, next project.
- Provenance Engine says "Private repository", with no link or dead button.
- **Verify:** all blocks present and in order; diagrams readable at 360px.

### F8. Repo detail panel
For repos without a case study. Side panel on desktop, full screen on mobile. Shows summary, stack, first and last commit, main folders and GitHub link.
- URL becomes `/work/#repo-<slug>`. Back and Escape close it.
- Focus moves in, stays in, and returns on close.
- **Verify:** open by click and by direct URL; both ways of closing; focus behavior.

### F9. Honest labels
Private, group project (with my part), and in progress.
- **Verify:** RDetect and Digital-Speedometer show group; Provenance Engine shows private and in progress; gpt2-from-scratch shows in progress.

### F10. About, contact, 404
About: story, education, research, how I work. Contact: direct links and copy-email, no form.
- **Verify:** copy button confirms; an unknown URL shows 404 with links home and to Work.

### F11. Basics
Each page has a title, description, link preview and favicon. 2px focus outline, 44px touch targets, reduced motion respected.
- **Verify:** metadata unique per page; keyboard-only pass; no console errors.

### F12. Data and safety
One `projects.json`: `slug, name, chapter, summary, stack, threads, firstCommit, lastCommit, mainFolders, repoUrl, visibility, status, teamRole, flagship, screenshots`.
- No private code, personal data or keys in the site or its repo.
- **Verify:** required fields present; private entries have `repoUrl: null`.

## Phase 2
- **F13. Trace a thread:** React, Django, APIs, databases, AI/ML, security. One cobalt line through matching projects, others fade but stay readable, with a count. Selecting again clears. About 400ms, instant with reduced motion.
  - **Verify:** matches and count equal the data; works by click, tap, Enter and Space.
- **F14. How I built this:** dated build log with failures and screenshots. Start logging on day one.

## Phase 3
Project reel (muted, pausable), anime avatar guide (dismissible, never covers content), playground demos (no API keys in the browser).

## Done means
All Phase 1 checks PASS, no `TODO` left, and desktop and mobile screenshots in both themes reviewed by me.