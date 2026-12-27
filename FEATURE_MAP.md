# FEATURE_MAP.md: Developer Portfolio

What a visitor can do, and how `verify.mjs` proves it. Read with `DESIGN.md`; where they differ, this file wins.

## Current scope
Redesign Home only, using React, TypeScript, Vite and Tailwind. Keep the other routes working. Use original content and genuine project screenshots. Use GSAP ScrollTrigger and Lenis for the motion described below. No deployment.

Run Playwright against the built pages. Each verification group prints PASS or FAIL with its feature ID. Never invent data, dates or screenshots. An unavailable private history stays undisclosed. An empty repo has no commit dates.

## Routes
`/`, `/work/`, `/work/<slug>/` (five), `/about/`, `/contact/`, `404`. Phase 2: `/how-i-built-this/`. Phase 3: `/playground/`.

## Home and regression checks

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

### F2. Navigation
Use a corner theme control on Home and plain navigation in the footer. Keep email, GitHub and LinkedIn. Preserve secondary route navigation.
- **Verify:** keyboard navigation, Escape on the secondary menu, approved destinations, theme placement and 44px controls.

### F3. Opening
Name, one sentence and four chapter links. Let the type and whitespace establish the pace.
- **Verify:** static HTML remains readable without JavaScript. Each link reaches the corresponding Home chapter. No hero, illustration, floating navigation bar or promotional button.

### F4. Terminal
A GSAP timeline runs a brief `git log --oneline` introduction inside the index on first entry to Home. All chapter links remain operable. Keep the existing Work replay separate.
- **Verify:** skip by click, tap and Escape, natural end under four seconds, once per session and absent with reduced motion.

### F5. Real project captures
Show large inline screenshots, with intrinsic dimensions, descriptive alternatives, captions and source information. Projects without a safe capture keep their text and architecture.
- **Verify:** images decode, use local assets, retain aspect ratio and fit the page at both widths. No carousel, illustration or project pager.

### F6. Story timeline
All four chapters and every project from DESIGN.md section 7 flow down Home. Use a 160px desktop rail, a reading column up to 68ch and aligned margin notes. Group the three Little Lemon backends with individual links. Retain the compact Work index.
- **Verify:** each project once per index, chronological placement, sticky chapter headings, mobile stacking, normal scroll access and no overflow at 360px.

### F7. Case studies
Home shows the seven parts in DESIGN.md in chapter order with roles in the margin. The existing standalone sequence is JournalFinder, PMinds, anime assistant, Provenance Engine, Movie Booking. Each has: problem, what I built, my role, architecture diagram, one hard decision, evidence with its conditions, limits and what I'd change, repo link, next project.
- Provenance Engine says "Private repository", with no link or dead button.
- **Verify:** all blocks present and in order; diagrams readable at 360px.

### F8. Repo detail panel
For repos without a case study. Side panel on desktop, full screen on mobile. Shows summary, stack, first and last commit, main folders and GitHub link.
- URL becomes `/#repo-<slug>` or `/work/#repo-<slug>`. Back and Escape close it.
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

### F13. Trace a thread
React, Django, APIs, databases, AI/ML and security select a single thread. Draw the line between the outer matching nodes and mute unrelated projects. Count each repo separately. Select again to clear.
- **Verify:** mouse, touch, Enter and Space, exact data-derived counts, geometry, dimming, reset and reduced motion.

### F14. Scroll choreography
Use Lenis with GSAP ScrollTrigger on Home. Reveal projects and screenshots as the reader reaches them. Keep each chapter heading in view until the next chapter takes over. Draw the commit line with scroll progress.
- **Verify:** real scrolling advances the rail, reveals project content and keeps the current heading in view. Check same-page anchors, line restoration after filtering and live reduced-motion changes. With reduced motion disable smoothing, intro and reveal animations, display all content and the full line, and preserve both themes.

## Review
Run the build, type check, lint and browser checks. Capture Home in both themes at desktop and 360px. Supply a local screen recording for human review. Do not deploy. The build log, reel, avatar and playground are outside this iteration.
