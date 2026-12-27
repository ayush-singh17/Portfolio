# Ayush Singh — portfolio

A static React, TypeScript, Vite and Tailwind site. The build generates HTML for Home, Work, five case studies, About, Contact and the 404 page. React hydrates the generated markup for the gallery, theme switching, thread tracing, the Work page replay, repository dialogs and clipboard support.

## Local development

Use Node 24 and npm. Run `npm ci` and `npm run dev`. Use a new branch for each edit.

## Check a production build

```sh
npx playwright install chromium
npm run build
npx tsc --noEmit
npm run lint
node verify.mjs
```

To use an existing Chromium binary, set `CHROMIUM_PATH` to its absolute path. The verifier starts a loopback server for `dist/` on an available port, runs Playwright and axe-core, and closes the server. It prints feature IDs and exits with a failure code on a failed check. It checks external link destinations against the approved public URLs without requiring third-party services to accept automated requests.

The four full-page screenshots are written to the repo root as `check-desktop-light.png`, `check-desktop-dark.png`, `check-mobile-light.png` and `check-mobile-dark.png`. A fifth screenshot, `check-thread.png`, shows the desktop view with React selected. All five are ignored by Git. Review them before publishing.

## Content

Edit `src/data/projects.json` to change projects. Keep entries in first-commit order within their chapters. Projects without a public date follow the dated entries. The three related restaurant backends share a group label. A flagship entry includes an ordered study with its role, evidence and architecture steps. Use a null URL for private projects. Only include public material approved for publication.

Provenance Engine uses only the public design brief. For JournalFinder and the grouped backends, the links point to individual reviewed files. The contact section omits the résumé at the owner’s request.

## Hosting

Serve `dist/` at the site root with directory indexes and `404.html` as the error document. The site uses root-relative URLs. No API, credentials or deployment workflow are needed. Work includes the six thread filters. Each filter selects or clears a thread without hiding any entries. The rail connects the first and last matching rows. A grouped row counts each matching repository separately.

## Gallery

Home follows `prototype/journalfinder-room.html`. Add an `exhibit` to a project only after receiving approved material. Each stop contains an image path, alt text, title and note. The gallery uses native scroll and stacks content on narrow screens or when motion is reduced. Other entries remain compact studies. All generated pages use `noindex`.
