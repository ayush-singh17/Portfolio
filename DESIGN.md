# DESIGN.md: Developer Portfolio

## 1. Purpose
Tell the story of how my development work evolved, from first interfaces to AI and systems work, using my real GitHub repositories, public and private.

- **Readers:** recruiters skimming for about a minute, and engineers reading in depth.
- **Success:** a skimmer gets the arc from chapter titles alone; an engineer can check claims against public repos, and see clearly which work is private.

## 2. Mood
An annotated engineering journal: calm long-form reading with precise technical margins. Plain, specific language. The work carries the page, not decoration.

## 3. Color tokens
| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#F4F5F1` | `#121821` | Page |
| `--surface` | `#FFFFFF` | `#1A222D` | Detail panel, code, diagrams |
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
| Page title | 64px | 40px | 1.05 |
| Chapter title | 44px | 32px | 1.1 |
| Project title | 28px | 24px | 1.2 |
| Body | 18px | 17px | 1.65 |
| Meta | 13px | 13px | 1.5 |

Body text is at most 68 characters wide.

## 5. Spacing and surfaces
- Spacing scale: 4, 8, 16, 24, 40, 64, 104px.
- Corners: 2px, and 8px on the detail panel only.
- Group with whitespace and hairlines. No drop shadows, except a faint one on the panel.

## 6. Layout
- **Desktop:** date rail on the left (about 160px), reading column in the middle, margin notes on the right.
- **Mobile:** one column; dates sit above each entry and the rail becomes a thin left line.
- **Opening:** name, one sentence on what I do, and a four-line chapter index. No giant hero.
- **Scroll:** normal vertical scroll. No scroll hijacking.
- **End:** contact links and résumé.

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

**Detail panel:** opens from any repo. Shows summary, stack, first and last commit, main folders and, for public repos, a GitHub link.
- Side panel on desktop, full screen on mobile.
- Each repo has its own URL (`#repo-name`); the Back button closes the panel.
- Escape closes it, focus moves in on open and returns on close.

## 9. Signature interaction: trace a thread
- A small set of threads: React, Django, APIs, databases, AI/ML, security.
- Selecting one draws a single cobalt line down the rail through every matching project; others fade but stay readable.
- A text count appears, for example "Django: N projects".
- Works by click, tap and keyboard. Selecting again clears it.
- Line draws in about 400ms; instantly with reduced motion.

## 10. Motion and accessibility
- Transitions 150–250ms, apart from the thread line. No parallax, bouncing or fade-in on scroll.
- Meet WCAG AA, show a 2px accent focus outline, use semantic headings.
- Touch targets at least 44px. No horizontal scroll at 360px wide.

## 11. Content rules
- Use only facts I can show in a repo or explain in an interview.
- Never copy private code, data or keys into the site or its public repo.
- Label group projects and state my part. Label unfinished work "in progress".
- No skill percentage bars, star ratings or buzzwords.
- Don't link a repo until it has been checked for private data and secrets.

## 12. Avoid
Purple or neon gradients, identical three-card grids, glass effects on reading surfaces, stock illustrations, emoji as icons.

## 13. Build
- React, TypeScript, Vite, and Tailwind CSS (`@tailwindcss/vite`), deployed on Vercel (`npm run build` outputs to `dist/`).
- Build inside `src/` (entry `src/main.tsx`, root component `src/App.tsx`, styles `src/index.css`), preserving `index.html` and `vite.config.ts` rather than replacing Vite with standalone HTML files.
- Project data lives in one `projects.json` (e.g. `src/data/projects.json`) imported with TypeScript types, so adding a repo means adding one entry.
- Include a concise `<noscript>` fallback in `index.html` if JavaScript is disabled.
- Check both themes at desktop and mobile widths, and verify `npm run build` and `npm run lint` pass before calling it done.

## 14. To confirm
- [ ] Display name
- [ ] How much of Provenance Engine's design and results to make public
- [ ] Provenance Engine's first commit date
- [ ] My part in RDetect and Digital-Speedometer
