# DESIGN.md: Developer Portfolio

## 1. Purpose
Tell the story of how my development work evolved, from first interfaces to AI and systems work, using my real GitHub repositories, public and private.

- **Readers:** recruiters skimming for about a minute, and engineers reading in depth.
- **Success:** a skimmer gets the arc from chapter titles alone; an engineer can check claims against public repos, and see clearly which work is private.

## 2. Mood
An annotated engineering journal with the pacing of a visual essay. Use adamperlis.com as a reference for rhythm and restraint only. Write original code and copy. Use the portfolio owner’s projects and screenshots. Let an expansive project image follow a short entry, then leave room for the reader to pause before a new chapter.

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

## 4. Typography
- **Display:** Bricolage Grotesque, 600–700
- **Body:** Source Serif 4, 400 and 600
- **Meta:** IBM Plex Mono, 400 (dates, stacks, repo names)

| Style | Desktop | Mobile | Line height |
|---|---|---|---|
| Home title | 96px | 52px | 1.05 |
| Chapter title | 52px | 32px | 1.1 |
| Project title | 36px | 26px | 1.2 |
| Body | 19px | 17px | 1.65 |
| Meta | 13px | 13px | 1.5 |

Scale headings fluidly between viewports. Keep reading text within 68ch. Give photographs and screenshots their natural proportions.

## 5. Spacing and surfaces
Use generous margins, a 4px spacing unit, 40px desktop gutters, fine rules and a clear pause between chapters. Let the work fill the frame. Reserve the accent for navigation, focus, progress and selected threads. Keep the document flat and free of decorative cards.

## 6. Home layout
- Open with Ayush Singh, a single sentence, a terminal replay within the four-line chapter index, and a corner theme toggle. Keep the opening compact enough to show the beginning of the journal in a desktop viewport.
- Maintain a 160px date rail, a central reading column and a technical margin. Wide screenshots can span the reading column and margin. Place a concise caption with each image.
- Use one column on phones with a thin left rule, dates above the entries and no horizontal scroll. Keep headings clear of content and keyboard focus.
- Keep all four chapters in the document in chronological order. Use sticky chapter titles within their own sections. Keep the six thread filters and inline case studies. End with the approved contact links. Omit the résumé.
- This iteration changes Home only. Preserve existing secondary routes, panel links, case study URLs and the footer. No hero, logo bar or carousel.

## 7. Story arc
Ordered by each repo's first commit. ★ is a case study.

| Chapter | Period | Repositories |
|---|---|---|
| I. First interfaces and prompts | Jul–Aug 2025 | Little-Lemon-Project, Notes-App, Prompt-Engineering-Article-Summary-Chatbot, Prompt-Engineering-Chatbot-Resume-Builder- |
| II. Backends that have to hold up | Mar–Jun 2026 | ★ movie_booking_system, Hotel_Management_system, LittleLemonAPI, LittleLemon_Project, LittleLemon, ayush-singh17 |
| III. AI products | May–Nov 2026 | ★ multi_domain_recommendation_system (JournalFinder), ★ Pminds, Web-tech, Portfolio, codex, weather, gullak |
| IV. Under the hood | Nov–Dec 2026 | ★ anime-assistant, gpt2-from-scratch, ★ Provenance Engine (private), RDetect, Digital-Speedometer, Flappy-Bird, VampSurvivor |

## 8. Components
**Case study** (in this order): the problem, what I built, architecture diagram, one hard decision and its trade-off, evidence (tests or measurements), what I would change, repo link.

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

## 9. Signature interaction: trace a thread
- A small set of threads: React, Django, APIs, databases, AI/ML, security.
- Selecting one draws a single cobalt line down the rail through every matching project; others fade but stay readable.
- A text count appears, for example "Django: N projects".
- Works by click, tap and keyboard. Selecting again clears it.
- The selected thread takes over the commit rail, draws in about 400ms and clears back to scroll progress on deselection. Both states are instantaneous with reduced motion.

## 10. Motion and accessibility
- Use GSAP and ScrollTrigger with Lenis on Home. Synchronize wheel smoothing, trigger updates and the animation clock. Keep the browser scrollbar, touch scrolling, keyboard navigation, anchors and Back working. Do not snap or force the reader through scenes.
- Animate the terminal command and four chapter lines once per visit, in under four seconds. Support Skip and Escape. Keep navigation available throughout.
- Reveal entries and screenshots as they enter the viewport. Use subtle upward movement, a soft fade and a considered pause around large images. Sticky chapter headings mark the current section. Draw a single continuous commit line as the reader scrolls.
- With reduced motion, including a live preference change, stop smoothing and animations. Show the final index, entries, screenshots and full rail immediately. Keep the same content usable without JavaScript.
- Meet WCAG AA, show a 2px accent focus outline, use semantic headings.
- Touch targets at least 44px. No horizontal scroll at 360px wide.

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
- React, TypeScript, Vite, and Tailwind CSS (`@tailwindcss/vite`), with static output in `dist/`. Review locally. Do not deploy.
- Build inside `src/` (entry `src/main.tsx`, root component `src/App.tsx`, styles `src/index.css`), preserving `index.html` and `vite.config.ts` rather than replacing Vite with standalone HTML files.
- Project data lives in one `projects.json` (e.g. `src/data/projects.json`) imported with TypeScript types, so adding a repo means adding one entry.
- Include a concise `<noscript>` fallback in `index.html` if JavaScript is disabled.
- Check both themes at desktop and mobile widths, and verify `npm run build` and `npm run lint` pass before calling it done.

## 14. Review
Run the build, type check, lint and Playwright tests on the production output. Record a real browser walkthrough of Home showing the opening, chapter transitions, project images, thread selection and theme switch. Leave the changes on a review branch. Keep private repository dates undisclosed.
