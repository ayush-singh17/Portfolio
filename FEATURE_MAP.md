# FEATURE_MAP.md: Developer Portfolio

The supplied `prototype/journalfinder-room.html` is the authority for Home. Test the production build in Playwright at 1440px and 360px in both themes. Each group prints PASS or FAIL. Keep existing routes and publish nothing.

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

### F3. Gallery
Four index links lead to four rooms. Home contains a single name, introduction, fixed Light / dark control, room index and footer. Verify anchors, static HTML and keyboard access. Reject hero artwork, carousels, project pagers and the former Home timeline.

### F4. Work replay
Keep the skippable terminal replay on Work alone. Verify pointer, touch, Escape, once per session, timed completion and reduced motion.

### F5. JournalFinder
Verify the four local captures byte for byte against the supplied prototype, along with the exact introduction, titles, notes, image alternatives and closing pilot context. Each stop comes from projects.json. Link the existing full study.

### F6. Studies
Every room ends with compact project links for all its other entries. No other project has stops, notes, screenshots or inline results on Home. Check project membership and order, the shared backend row, the removal of the empty repository, and the full Work index.

### F7. Standalone case studies
Preserve the five existing routes with evidence, architecture, trade-offs, limits, credit, next links and private repository handling. Verify section order, links and diagrams at 360px.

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
Each page has a robots noindex directive, a title, description, link preview and favicon. 2px focus outline, 44px touch targets, reduced motion respected.
- **Verify:** metadata unique per page; keyboard-only pass; no console errors.

### F12. Data and safety
One `projects.json`: `slug, name, chapter, summary, stack, threads, firstCommit, lastCommit, mainFolders, repoUrl, visibility, status, teamRole, flagship, screenshots, optional exhibit with stops`.
- No private code, personal data or keys in the site or its repo.
- **Verify:** required fields present; private entries have `repoUrl: null`.

### F13. Trace a thread on Work
React, Django, APIs, databases, AI/ML and security select a single thread. Draw the line between the outer matching nodes and mute unrelated projects. Count each repo separately. Select again to clear.
- **Verify:** mouse, touch, Enter and Space, exact data-derived counts, geometry, dimming, reset and reduced motion.

### F14. Room movement
Compare the actual gallery with the prototype at fixed scroll positions, including transitions and final zoom out. Verify the sticky stage, opacity, transforms, note placement, progress and end of pinning. Check stacked mobile, live reduced motion and the boundary between 899px and 900px.

## Review
Run the build, type check, lint and browser checks. Capture Home in both themes at desktop and 360px. Supply a local screen recording for human review. Do not deploy. The build log, reel, avatar and playground are outside this iteration.
