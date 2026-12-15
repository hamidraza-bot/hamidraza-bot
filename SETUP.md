# Setup — cinematic GitHub profile (hamidraza-bot)

Black + red terminal / pixel-matrix profile. Nine SVG cards (dark + light),
generated from real GitHub data, regenerated every 6 hours by GitHub Actions.

## 6 steps to go live

1. **Create the profile repo** — github.com/new → name it exactly
   `hamidraza-bot` (same as your username), Public, add a README. GitHub
   shows this repo's README on your profile page.
2. **Push this project** into that repo (all files except `preview/`):
   `README.md`, `assets/`, `data/`, `scripts/`, `test/`, `tokens.json`,
   `package.json`, `assets-src/photo.jpg`, `.github/workflows/profile.yml`.
3. **Secrets: none to add.** The workflow uses the built-in `GITHUB_TOKEN`
   only. Just check Settings → Actions → General → Workflow permissions =
   "Read and write permissions" so it can commit regenerated cards.
4. **First run** — Actions tab → "Regenerate profile" → Run workflow.
   It fetches live data, re-renders every card, runs tests, and commits
   only if something changed. After that it runs itself every 6 hours.
5. **Customize** — brand copy lives in `scripts/config.js` (tagline,
   commits, stack, pinned repos, links); colors in `tokens.json`.
   Replace `assets-src/photo.jpg` with any portrait and delete
   `data/portrait.json` to re-dither. Push → cards rebuild automatically.
6. **Verify** — open github.com/hamidraza-bot in dark and light mode,
   check the phone view (cards scale to 360px), and confirm the Actions
   tab shows a green run.

## Local development

```bash
npm run build           # fetch live data + render assets/ + README.md
npm run build:offline   # render from data/ cache only
npm test                # node:test suite (determinism, size, sanitizer)
npm run preview         # PNG previews into preview/ (needs cairosvg)
```

## How it works

- `scripts/fetch.js` — public REST API + contribution-calendar HTML.
  Real numbers only; stars/followers show honestly even at 0.
- `scripts/portrait.py` — Floyd–Steinberg dither of the photo into a
  5-level red square grid (cached in `data/portrait.json`).
- `scripts/matrix-font.js` — 5×7 dot-matrix glyphs for the name.
- `scripts/render/*.js` — one pure renderer per card: hero, about
  (`git log --graph`), stack, stats, languages heatmap, streak grid,
  projects, now (`tail -f now.log`), footer (`git push origin main`).
- Animation is SMIL/CSS inside the SVGs only (staggered assemble,
  blinking cursor, CRT scanline, name glitch, count-up, progress fill)
  with a `prefers-reduced-motion` static fallback. No scripts, no
  external fonts/images — GitHub-sanitizer safe.

## 5 future upgrade ideas

1. WakaTime coding-hours line in the `now` card.
2. Animated snake eating the contribution grid (red edition).
3. Per-repo mini cards in each project repo README, same identity.
4. Seasonal token packs (e.g. green-matrix for a week) via tokens.json.
5. Typing-effect tagline rotation in the hero (SMIL text swap).
