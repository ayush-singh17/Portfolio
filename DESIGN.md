# DESIGN.md: Developer Portfolio

## 1. Purpose
Tell the story of how my development work evolved, from first interfaces to AI and systems work, using my real GitHub repositories, public and private.

- **Readers:** recruiters skimming for about a minute, and engineers reading in depth.
- **Success:** a skimmer gets the arc from chapter titles alone; an engineer can check claims against public repos, and see clearly which work is private.

## 2. Gallery direction
The approved `prototype/journalfinder-room.html` takes precedence over both documents for Home layout, copy and motion. Give each chapter a room. Let the visitor move through the work by scrolling. Use the prototype’s own screen captures and writing for JournalFinder.

## 3. Color tokens
| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#FFFFFF` | `#121821` | Page |
| `--surface` | `#F4F5F1` | `#1A222D` | Detail panel, code, diagrams |
| `--text` | `#171B22` | `#E8EBF0` | Headings and body |
| `--muted` | `#565D66` | `#98A2B1` | Dates, stacks, captions |
| `--line` | `#D5D8D2` | `#2C3643` | 1px dividers |
| `--accent` | `#2B47C9` | `#93A9FF` | Links, focus, active thread |

- Follow the system theme by default, with a visible toggle that remembers the choice.
- Cobalt is the only accent. Color is never the only signal.

## 4. Typography and space
Use Bricolage Grotesque 700 for display headings, Source Serif 4 at 18px/1.6 for prose and IBM Plex Mono at 13px for labels. Project introductions and closing notes have 18vh vertical padding, 8vw side padding, an 80vh minimum height, 24px gaps and a 34em reading measure. The project heading scales from 48px to 120px at 9vw. Stop titles are 28px. Preserve the full images on the pale or dark wall.

## 5. Home
Open with Ayush Singh, one sentence and an index of four linked rooms. Fix Light / dark 16px from the top right. Use native vertical scrolling. End with plain navigation and the approved contact links. Omit the résumé, logo, illustration, hero, carousel and terminal on Home.

## 6. Rooms
Room III opens with JournalFinder as Work 1. Follow its introduction with four stops, then the supplied closing note including the pilot qualification. Link to the existing full study. Data for each feature lives on its project in `src/data/projects.json`. The same component renders any approved set of stops, each with an image, alternative text, title and note.

End each room with compact Studies for its remaining projects, in chapter order. Where there is no approved walkthrough, show just the room heading and Studies. Group the three Little Lemon backends on one row with separate links. Never extrapolate captions or results from existing project summaries. Keep case studies, detail panels and thread tracing accessible through the secondary routes.

## 7. Story arc
Ordered by each repo's first commit. ★ is a case study.

| Chapter | Period | Repositories |
|---|---|---|
| I. First interfaces and prompts | Jul–Aug 2025 | Little-Lemon-Project, Notes-App, Prompt-Engineering-Article-Summary-Chatbot, Prompt-Engineering-Chatbot-Resume-Builder- |
| II. Backends that have to hold up | Mar–Jun 2026 | ★ movie_booking_system, Hotel_Management_system, LittleLemonAPI, LittleLemon_Project, LittleLemon, ayush-singh17 |
| III. AI products | May–Nov 2026 | ★ multi_domain_recommendation_system (JournalFinder), ★ Pminds, Web-tech, Portfolio, weather, gullak |
| IV. Under the hood | Nov–Dec 2026 | ★ anime-assistant, gpt2-from-scratch, ★ Provenance Engine (private), RDetect, Digital-Speedometer, Flappy-Bird, VampSurvivor |

## 8. Components
**Standalone case study** (in this order): the problem, what I built, architecture diagram, one hard decision and its trade-off, evidence (tests or measurements), what I would change, repo link.

**Private project:** marked "Private repository", with no GitHub link or dead button. The case study shows only what I choose to publish. Dates and stack are typed into `projects.json` by hand.

**Provenance Engine case study**
- Status: first milestone, in progress.
- Problem: sources disagree; trace each claim and pick a value under an explicit authority policy.
- Built: a LangGraph pipeline, quote checks against the named source, ranking by authority then date, SQLite checkpoints, offline and single-provider (Groq) modes.
- Hard decision: models extract claims; plain Python checks quotes and resolves declared conflicts. A matching quote does not prove the claim follows from it.
- Evidence, always with its context: development set (Greyhaven), two completed runs, precision 88% and 92%, recall 92% in both; a third run failed on a rate limit. First hard-corpus run: precision 50%, recall 67% on 3 expected claims.
- Still planned: semantic conflict detection, entailment checks, chunking, parallelism, provider fallback. Don't describe these as built, or the current pipeline as multi-agent.

**Milestone row:** name, one line, main technology, date. The three Little Lemon backend repos share a row with three links.

**Detail panel:** opens from any milestone. Shows summary, stack, first and last commit, main folders and, for public repos, a GitHub link.
- Side panel on desktop, full screen on mobile.
- Each repo has its own URL (`#repo-<slug>`); the Back button closes the panel.
- Escape closes it, focus moves in on open and returns on close.

## 9. Work index
Keep the existing Work replay, 160px date rail, margin notes, and six thread filters on /work/. A selected thread connects matching nodes, dims unrelated entries and counts individual repositories. Selecting it again clears the line.

## 10. Motion and accessibility
At 900px or wider with motion allowed, follow the prototype’s 520vh track with a sticky 100vh stage. Place the image frame at 4vw, 10vh, sized 64vw by 80vh. Put notes 4vw from the right and 14vh above the bottom in a 23vw column. Drive crossfades, scale, vertical drift and a 3px cobalt progress bar directly from scroll position. Use the prototype’s exact interpolation and final zoom out.

Below 900px, without JavaScript or with reduced motion, stack every image and note in order with 40px vertical and 6vw side padding. No sticky stage, transforms or progress animation. React immediately to resizing and preference changes. Keep a visible focus outline, 44px controls, AA contrast and no horizontal overflow at 360px.

## 11. Content rules
- Use only facts I can show in a repo or explain in an interview.
- Never copy private code, data or keys into the site or its public repo.
- Label group projects and state my part. Label unfinished work "in progress".
- No skill percentage bars, star ratings or buzzwords.
- Don't link a repo until it has been checked for private data and secrets.

- Use only genuine project captures from reviewed public materials or the running apps. Attribute each capture in the project data. Never fabricate a screen or show private records. Use a diagram or text where no suitable capture exists.

## 12. Avoid
Purple or neon gradients, identical three-card grids, glass effects on reading surfaces, stock illustrations, emoji as icons.

## 13. Build
- React, TypeScript, Vite, and Tailwind CSS (`@tailwindcss/vite`), with static output in `dist/`. All generated HTML includes robots noindex. Review locally. Do not deploy.
- Build inside `src/` (entry `src/main.tsx`, root component `src/App.tsx`, styles `src/index.css`), preserving `index.html` and `vite.config.ts` rather than replacing Vite with standalone HTML files.
- Project data lives in one `projects.json` (e.g. `src/data/projects.json`) imported with TypeScript types, so adding a repo means adding one entry.
- Include a concise `<noscript>` fallback in `index.html` if JavaScript is disabled.
- Check both themes at desktop and mobile widths, and verify `npm run build` and `npm run lint` pass before calling it done.

## 14. Review
Run the build, type check, lint and Playwright verification. Supply a gallery recording and review captures for both themes and widths. Keep changes on the review branch.
