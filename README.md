# TruthStellar

A cinematic, scroll-driven transmedia website built on one contrast: a dreamlike, pastel galaxy of paper cutouts, and the cold black-and-white reality hidden underneath it.

The visitor arrives in a living galaxy with Stella, Milena and Andrej standing together under a red balloon. Clicking the balloon turns it into a missile, drains every color from the page, and reveals the story's dark layer: a letter, a child's drawing, and a door into an interactive visual novel.

> **Content notice:** the dark layer deals with war and death. A short notice is shown before the link to the visual novel.

---

## The two worlds

| | Light world | Dark world |
|---|---|---|
| Look | Pastel galaxy, drifting fog and hand-drawn clouds | Pure black, white and grey. No hue |
| Characters | Stella, Milena, Andrej (paper cutouts) | Stella and Milena (dark versions). Andrej is absent on purpose |
| Content | Comics showcase, two mini-games (Endless Runner, Constellation Snake) | The letter, the son's drawing, the Arcweave link |
| Trigger | Click the red balloon | The missile stays fixed in the sky |

The active world is stored as `data-world="light" | "dark"` on `<html>`. Switching worlds unmounts the light world completely rather than hiding it.

---

## Tech stack

- Vite + TypeScript
- GSAP + ScrollTrigger for the scroll narrative and transition
- CSS and a small canvas layer for fog (no fog images)
- Playwright for the end-to-end test of the balloon trigger
- Static output, hostable on Cloudflare Pages, Netlify or GitHub Pages

---

## Getting started

Requires Node.js 20 or newer.

```bash
npm install
npm run dev        # local dev server
npm run build      # production build into /dist
npm run preview    # serve the production build locally
```

Other scripts (added during Milestone 1):

```bash
npm run check-assets   # compares ASSETS.md against /public/assets
npm run test:e2e       # Playwright: clicks the balloon, expects data-world="dark"
```

---

## Project structure

```
AGENTS.md      Rules the AI agent must follow every session
SPEC.md        What we are building, plus decisions
STORY.md       Tone, characters, what must never be improvised
PLAN.md        Milestones M1-M6 and their status
ASSETS.md      Every asset: purpose, milestone, status

docs/          Decision log, milestone reports, screenshots
source/        Layered masters and discarded files (not shipped)
public/assets/ Optimized, web-ready files
src/
  core/        World state machine, typed asset paths, motion helpers
  worlds/      light/ and dark/ scenes, plus the transition
  games/       runner/ and snake/, each exposes mount(el) and unmount()
  styles/      tokens.css, light.css, dark.css, base.css
  content/     letter.txt, comics.json
  config.ts    Durations, easings, Arcweave URL, feature flags
scripts/       Asset check and image optimization
tests/e2e/     Playwright tests
```

---

## Working with the AI agent

This project is built in milestones with an AI coding agent (Google Antigravity). The documents in the repo root are the agent's memory, so a new session behaves like the last one.

Start every session with:

```
Read AGENTS.md, STORY.md, SPEC.md, PLAN.md and ASSETS.md in full.
Then follow the "Before writing any code" steps in AGENTS.md and stop
for my approval.
```

Workflow per milestone:

1. Work on a branch named for the milestone (for example `m2-light-hero`).
2. The agent builds, verifies at 1440px and 390px, and writes `docs/milestone-reports/mN.md` with screenshots.
3. The owner replies "approved", the branch is merged, and the commit is tagged (`git tag mN-approved`).
4. Only then does the next milestone begin.

---

## Milestones

| | Milestone | Status |
|---|---|---|
| M1 | Scaffold, world state machine, config | Not started |
| M2 | Light hero: galaxy, fog, clouds, characters, balloon | Not started |
| M3 | Light hub: comics showcase, empty game slots | Not started |
| M4 | The trigger: balloon to missile, color drain, world swap | Blocked: missile asset to be confirmed |
| M5 | Dark narrative: letter, son's drawing, Arcweave link | Blocked: letter, drawing and font to be supplied |
| M6 | Polish: mobile, reduced motion, performance, accessibility | Not started |

The two mini-games and all audio are deferred to a later phase.

---

## Assets

- Web-ready files live in `public/assets/`. Layered originals live in `source/` and are never shipped.
- Naming: lowercase, hyphens, no spaces. Dark variants end in `-dark`.
- Cutouts and anything with transparency are WebP with alpha, exported at 2x display size.
- Fonts are self-hosted `.woff2` files. Nothing loads from a CDN.
- Target: under about 3 MB for the first light-world load. Comics, games and the whole dark world are lazy-loaded.
- `ASSETS.md` is the source of truth. If a file isn't listed there as READY, it shouldn't be used.

---

## Accessibility

- `prefers-reduced-motion` gets a static or fade-only fallback for all animation.
- The balloon is reachable and operable by keyboard, mouse and touch.
- All meaningful images have alt text (comic alt text lives in `src/content/comics.json`).

---

## Deployment

The site is fully static. Build with `npm run build` and deploy the `/dist` folder.

- **Cloudflare Pages / Netlify:** connect the repo, build command `npm run build`, output directory `dist`.
- **GitHub Pages:** publish `/dist` from a workflow or the `gh-pages` branch. Set `base` in `vite.config.ts` to the repository name if the site isn't served from the domain root.

---

## Credits

- Story, art and comics: _your name / team here_
- Comics produced for BCM216
- Visual novel built in [Arcweave](https://arcweave.com)

## License

_To be decided. Art and story content is the owner's and is not covered by any open-source license unless stated here._
