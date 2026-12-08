# Portfolio entry brief — bombaclart.js

Facts below were taken from this repository (npm workspaces `packages/bombaclart` and `docs`), the npm registry, and a live check of https://bombaclart.humza.website on 2026-12-08. Paths are hints for where a fact was found.

## 1. Project identity

- **Working title:** bombaclart.js
- **`id`:** `bombaclart`
- **One-line description:** Thirty original bombaclart clips, typed for the browser, Node, and the terminal. (80 characters)
- **Categories:** `["library", "website"]` — the published package is the product; the docs site is a public website with a playable soundboard.
- **Suggested `dateAdded`:** `2026-12-08` (npm `1.0.0` publish time `2026-12-08T01:17:58.238Z`, from `npm view bombaclart.js time`).
- **Suggested `dateUpdated`:** `2026-12-08` (same publish; git history on `main` also lands that day). The first commit is `2026-12-07`.

## 2. Links and deployment

- **Production URL (`liveUrl`):** https://bombaclart.humza.website
- **Staging / preview URLs:** none found. `docs/wrangler.jsonc` names the Worker `bombaclart` and binds the custom domain `bombaclart.humza.website` only. No `*.workers.dev` route is declared.
- **Repository URL (`repoUrl`):** https://github.com/Hum2a/bombaclart.js (public).
- **npm:** https://www.npmjs.com/package/bombaclart.js — registry reports version `1.0.0`, homepage `https://bombaclart.humza.website`. A direct GET of the npm website returned a Cloudflare challenge, so the registry query is the verification, not the HTML page.
- **Embed policy:** **`embeddable: true`.** On 2026-12-08, `curl -sI https://bombaclart.humza.website` returned `HTTP/2 200` with `content-type: text/html`, `server: cloudflare`, and `cf-cache-status: HIT`. The response had **no** `X-Frame-Options` and **no** `Content-Security-Policy` (so no `frame-ancestors`). The HTML document also has no CSP `<meta>` tag. Framing from another origin is allowed by the headers that were served. Re-check before relying on an iframe long term; Cloudflare or a later Worker config could add a frame policy without a repo change.
- **API base URLs:** none. The library plays local package audio. There is no public HTTP API.

## 3. Tech stack and tooling

npm workspaces monorepo (`package.json` name `bombaclart-workspace`, private). Two packages:

- **Library** — `packages/bombaclart` (`bombaclart.js` `1.0.0`). TypeScript (`typescript` `^5.7.2`), built with tsup `^8.3.5` to ESM and CJS, plus a browser build. Entry `packages/bombaclart/src/index.ts`. Exports `.` and `./react` (`packages/bombaclart/src/react.tsx`, `"use client"`). CLI bins `bombaclart` and `bombaclart.js` (`packages/bombaclart/src/cli.ts`). `engines.node`: `>=18`. **Zero runtime dependencies.** React `>=18` is an optional peer (dev uses React `^19.0.0`). MIT licence.
- **Docs site** — `docs` (`@bombaclart/docs`, private). Vite `^8.4.0` + React `^19.3.1` + TypeScript `~5.9.3`. React Router `^8.5.3`. Tailwind CSS `^4.3.5` via `@tailwindcss/vite`. shadcn `^4.24.1`, Radix, Motion, Sonner, Shiki. Entry `docs/src/main.tsx`. Deploy script `wrangler deploy` (`wrangler` `^4.171.1`). Cloudflare Worker static assets, SPA fallback, `compatibility_date` `2026-12-07`, observability enabled. Custom domain route above.
- **Audio:** 30 clips, MP3 and Ogg, generated from Kokoro-82M speech and mastered in `packages/bombaclart/tools/` (Python). Manifest `packages/bombaclart/manifest.json`. Mono, 44.1 kHz, about −16 LUFS. npm `1.0.0` still ships the first 18 (`classic` through `airhorn`). The other 12 are on `main` and are not in that tarball.
- **Data / auth / payments / email / product analytics:** none.
- **Testing:** Vitest `^2.1.8`, happy-dom, Testing Library (`packages/bombaclart`). Docs lint is oxlint. Prettier `^3.4.2` at the workspace root. ESLint 9 on the library.
- **CI:** GitHub Actions `.github/workflows/ci.yml` — library job on Node 18 and 20; a check job on Node 22 runs lint, typecheck, test, library build, docs build, and `npm pack --dry-run`. `.github/workflows/release.yml` publishes on a GitHub Release with npm trusted publishing (OIDC, `npm@^11.5.1`, `npm publish --provenance`). No `NPM_TOKEN` in the workflow.

## 4. Case-study narrative (portfolio-ready)

- **`claim`:** Thirty original bombaclart clips, typed for the browser, Node, and the terminal.
- **`role`:** Sole author — sound library, CLI, React hook, docs site, and Cloudflare deploy.
- **`timeline`:** Shipped December 2026 · live at bombaclart.humza.website · npm 1.0.0
- **`metrics`:**
  - `{ "value": "30", "label": "original clips" }`
  - `{ "value": "0", "label": "runtime dependencies" }`
  - `{ "value": "1.0.0", "label": "on npm" }`
  - `{ "value": "Node 18+", "label": "engines field" }`
- **`problem`:** A bombaclart sting is the kind of thing people paste in from a ripped meme: no types, no licence, and a file that may not survive a bundler. That is a bad dependency for a button, an error hook, or a CLI joke.

  Humza wanted the phrase as a small library he could actually ship: original audio, one typed `play()` call, and the same ids in the browser, in Node, and from `npx`.

- **`sections`:**
  1. **title:** A typed clip, three runtimes

     **body:** `play("classic")` is the whole API surface that matters. Omit the id and it picks at random. The handle can stop, loop, change rate, and resolve when playback ends. The browser build uses an audio element. Node shells out to `afplay`, Windows MediaPlayer, or Linux `ffplay` / `mpg123` / `paplay`, and throws `BombaclartError` with `NO_PLAYER` when none of those exist.

     Each file is a static `new URL(...)`, so Vite and webpack can bundle `soundUrl()` or `bombaclart.js/sounds/hype.mp3`. React is optional: `useBombaclart` from `bombaclart.js/react` stops playback on unmount.
     **image:** `/images/Bombaclart/hero.png`
     **imageAlt:** bombaclart.js docs homepage with the title, a play button, clip count 18, and zero runtime dependencies. This PNG is the deployed site from 2026-12-08; the repository now counts 30.

  2. **title:** Soundboard on the docs site
     **body:** The docs are a Vite app on the Worker `bombaclart`, at bombaclart.humza.website. The home page is a soundboard of every clip: duration, description, copy, and a volume slider. Keys 1–9 play the first nine when shortcuts are on.

     Getting started, CLI, React, frameworks, FAQ, and credits sit beside that board. The package homepage field points at this origin.
     **image:** `/images/Bombaclart/detail.png`
     **imageAlt:** Soundboard grid of bombaclart clips, including classic, hype, whisper, echo, and airhorn, with durations and copy buttons.

  3. **title:** API reference
     **body:** The API page lists `play`, `chaos`, `bombaclartOnError`, `list` / `get` / `sounds`, and the path helpers. `chaos` runs a short burst of random clips. `bombaclartOnError` plays `disbelief` on the next uncaught error and, in Node, still lets the process exit with code 1.

     Options are narrow on purpose: volume 0–1, playback rate 0.25–4, loop as a boolean or a count, and `mp3` or `ogg`.
     **image:** `/images/Bombaclart/api.png`
     **imageAlt:** API reference page with a table of bombaclart.js exports and a short options section.
- **`decisions`:**
  1. **choice:** Zero runtime dependencies
     **why:** The package should install into a browser button or a CLI without pulling an audio framework.
     **tradeoff:** Node playback depends on an OS player already on the machine. Rate control is exact in the browser and with `ffplay`, and ignored by `mpg123` and `paplay`.
  2. **choice:** Kokoro-82M speech, mastered in-repo, shipped as MIT audio
     **why:** The clips had to be original. The README states they are not ripped memes. The model is Apache-2.0; the audio in the package is MIT, © Humza Butt (`packages/bombaclart/CREDITS.md`).
     **tradeoff:** They are synthetic reads, not a recorded voice. Loudness is normalised (about −16 LUFS) so a random pick does not jump in level.
  3. **choice:** MP3 and Ogg, both in the published `files` list
     **why:** MP3 is the practical default. Ogg covers players and bundlers that want Vorbis. `afplay` and the Windows player do not decode Ogg, so those paths use `ffplay`.
     **tradeoff:** Thirty clips times two formats increases package size versus a single encode. The published 1.0.0 tarball is still the first eighteen.
  4. **choice:** Docs as a separate workspace on a Cloudflare Worker
     **why:** The library stays free of React, Tailwind, and Vite. The site can play the real package (`docs` depends on `bombaclart.js`) and deploy with `wrangler deploy` to a custom domain.
     **tradeoff:** Two TypeScript projects and a docs prebuild that compiles the library first. The Worker is static assets plus SPA fallback, not a dynamic API.
- **`outcome`:** `bombaclart.js@1.0.0` is on the public npm registry (eighteen clips). The repository has thirty. The docs source matches the repository. https://bombaclart.humza.website still serves the eighteen-clip build until Deploy docs runs from current `main`. GitHub Releases are wired for later versions, and npm trusted publishing is not configured yet, so a release will not publish until that form is filled in (`docs/RELEASING.md`). There is no hosted multiplayer board, no account system, and no separate HTTP API.

## 5. Tech stack badges (for filtering)

`TypeScript`, `Node.js`, `React`, `Vite`, `Tailwind CSS`, `Cloudflare Workers`, `npm`, `CLI`, `ESM`, `Vitest`, `GitHub Actions`, `tsup`, `ESLint`, `Wrangler`, `shadcn/ui`, `Audio`, `Soundboard`, `MIT`, `WebApp`

(19 tags. The case-study hero shows at most 12.)

## 6. Visual branding

- **Primary colors:**
  - Ink and favicon tile: `#1c1914` (`docs/public/favicon.svg`).
  - Lime mark: `#d6f25a` (same file; matches the dark-theme primary, `--primary: oklch(0.89 0.17 128)` in `docs/src/index.css`).
  - Page background is a warm off-white, `--background: oklch(0.975 0.012 95)`. Light-theme primary is a deeper green, `--primary: oklch(0.46 0.13 135)`. Accent is a terracotta, `--accent: oklch(0.55 0.16 38)`. Those three are OKLCH tokens, not authored hex values.
  - Display type is Fraunces; UI is Outfit; code is IBM Plex Mono.
- **Suggested card gradient:** `linear-gradient(135deg, #1c1914 0%, #3f4d1c 50%, #d6f25a 100%)`
- **Logo:** `portfolio-assets/logos/Bombaclart.svg` — the docs favicon mark (`docs/public/favicon.svg`) redrawn at 64×64. Square, rounded rect, italic serif “B”. SVG, 1:1.

## 7. Media assets for the portfolio

Copy into the portfolio `public/` tree:

| This repo                                       | Portfolio path                        | `imageAlt` / note                                                                                                                        |
| ----------------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `portfolio-assets/logos/Bombaclart.svg`         | `public/logos/Bombaclart.svg`         | JSON `logo` is the filename only. Derived from the project favicon. Owned by the author.                                                 |
| `portfolio-assets/images/Bombaclart/hero.png`   | `public/images/Bombaclart/hero.png`   | Docs homepage as deployed that morning: title, play control, 18 clips, zero runtime dependencies. The repository homepage now counts 30. |
| `portfolio-assets/images/Bombaclart/detail.png` | `public/images/Bombaclart/detail.png` | Soundboard grid of the clips.                                                                                                            |
| `portfolio-assets/images/Bombaclart/api.png`    | `public/images/Bombaclart/api.png`    | API reference table.                                                                                                                     |

Screenshots are real captures of https://bombaclart.humza.website on 2026-12-08, viewport 1440×900, light theme, taken with Playwright (`playwright-core` driving system Chrome). No third-party stock. Kokoro-82M (Apache-2.0) is credited in the product; these PNGs are screenshots of the docs UI, not redistributed model weights.

Do not add a custom Open Graph image. The portfolio build generates `public/og/bombaclart.png`.

## 8. Live demo section

Recommended: **iframe is viable** (`embeddable: true`), with the homepage screenshot as the fallback the portfolio already uses when an embed fails.

Why an iframe can work: the production HTML response did not send `X-Frame-Options` or CSP `frame-ancestors`. The docs are a public static SPA. There is no login wall.

Sandbox quirks if embedded:

- Browsers still block audio that starts without a user gesture inside the frame. The soundboard is click-to-play, which matches `play()`’s own autoplay note.
- Client-side routes (`/api`, `/cli`, `/react`, and the rest) are the Worker’s SPA fallback. The iframe `src` should be the canonical origin, not a deep link that a future asset config might 404.
- If a later response adds a frame policy, set `embeddable` back to `false` and keep `hero.png` plus the outbound link.

## 9. Visibility and ordering hints

- **`visible`:** `true`. The package and the docs are public.
- **`featured`:** `false`. It is a finished, live library, and it is also a one-joke audio package. The homepage featured stack should stay with larger products unless Humza wants this one in that row.
- **`priority`:** `2`.
- **`comingSoon`:** omit. npm 1.0.0 and the docs origin are both public. This is not a locked card.

## 10. JSON snippet for `projects.json`

```json
{
  "id": "bombaclart",
  "name": "bombaclart.js",
  "description": "Thirty original bombaclart clips, typed for the browser, Node, and the terminal.",
  "logo": "Bombaclart.svg",
  "gradient": "linear-gradient(135deg, #1c1914 0%, #3f4d1c 50%, #d6f25a 100%)",
  "route": "/bombaclart",
  "tags": [
    "TypeScript",
    "Node.js",
    "React",
    "Vite",
    "Tailwind CSS",
    "Cloudflare Workers",
    "npm",
    "CLI",
    "ESM",
    "Vitest",
    "GitHub Actions",
    "tsup",
    "ESLint",
    "Wrangler",
    "shadcn/ui",
    "Audio",
    "Soundboard",
    "MIT",
    "WebApp"
  ],
  "visible": true,
  "featured": false,
  "priority": 2,
  "categories": ["library", "website"],
  "dateAdded": "2026-12-08",
  "dateUpdated": "2026-12-08",
  "embeddable": true,
  "liveUrl": "https://bombaclart.humza.website",
  "repoUrl": "https://github.com/Hum2a/bombaclart.js",
  "caseStudy": {
    "claim": "Thirty original bombaclart clips, typed for the browser, Node, and the terminal.",
    "role": "Sole author — sound library, CLI, React hook, docs site, and Cloudflare deploy.",
    "timeline": "Shipped December 2026 · live at bombaclart.humza.website · npm 1.0.0",
    "metrics": [
      { "value": "30", "label": "original clips" },
      { "value": "0", "label": "runtime dependencies" },
      { "value": "1.0.0", "label": "on npm" },
      { "value": "Node 18+", "label": "engines field" }
    ],
    "problem": "A bombaclart sting is the kind of thing people paste in from a ripped meme: no types, no licence, and a file that may not survive a bundler. That is a bad dependency for a button, an error hook, or a CLI joke.\n\nHumza wanted the phrase as a small library he could actually ship: original audio, one typed play() call, and the same ids in the browser, in Node, and from npx.",
    "sections": [
      {
        "title": "A typed clip, three runtimes",
        "body": "play(\"classic\") is the whole API surface that matters. Omit the id and it picks at random. The handle can stop, loop, change rate, and resolve when playback ends. The browser build uses an audio element. Node shells out to afplay, Windows MediaPlayer, or Linux ffplay / mpg123 / paplay, and throws BombaclartError with NO_PLAYER when none of those exist.\n\nEach file is a static new URL(...), so Vite and webpack can bundle soundUrl() or bombaclart.js/sounds/hype.mp3. React is optional: useBombaclart from bombaclart.js/react stops playback on unmount.",
        "image": "/images/Bombaclart/hero.png",
        "imageAlt": "bombaclart.js docs homepage with the title, a play button, clip count 18, and zero runtime dependencies. This PNG is the deployed site from 2026-12-08; the repository now counts 30."
      },
      {
        "title": "Soundboard on the docs site",
        "body": "The docs are a Vite app on the Worker bombaclart, at bombaclart.humza.website. The home page is a soundboard of every clip: duration, description, copy, and a volume slider. Keys 1–9 play the first nine when shortcuts are on.\n\nGetting started, CLI, React, frameworks, FAQ, and credits sit beside that board. The package homepage field points at this origin.",
        "image": "/images/Bombaclart/detail.png",
        "imageAlt": "Soundboard grid of bombaclart clips, including classic, hype, whisper, echo, and airhorn, with durations and copy buttons."
      },
      {
        "title": "API reference",
        "body": "The API page lists play, chaos, bombaclartOnError, list / get / sounds, and the path helpers. chaos runs a short burst of random clips. bombaclartOnError plays disbelief on the next uncaught error and, in Node, still lets the process exit with code 1.\n\nOptions are narrow on purpose: volume 0–1, playback rate 0.25–4, loop as a boolean or a count, and mp3 or ogg.",
        "image": "/images/Bombaclart/api.png",
        "imageAlt": "API reference page with a table of bombaclart.js exports and a short options section."
      }
    ],
    "decisions": [
      {
        "choice": "Zero runtime dependencies",
        "why": "The package should install into a browser button or a CLI without pulling an audio framework.",
        "tradeoff": "Node playback depends on an OS player already on the machine. Rate control is exact in the browser and with ffplay, and ignored by mpg123 and paplay."
      },
      {
        "choice": "Kokoro-82M speech, mastered in-repo, shipped as MIT audio",
        "why": "The clips had to be original. The README states they are not ripped memes. The model is Apache-2.0; the audio in the package is MIT, © Humza Butt.",
        "tradeoff": "They are synthetic reads, not a recorded voice. Loudness is normalised (about −16 LUFS) so a random pick does not jump in level."
      },
      {
        "choice": "MP3 and Ogg, both in the published files list",
        "why": "MP3 is the practical default. Ogg covers players and bundlers that want Vorbis. afplay and the Windows player do not decode Ogg, so those paths use ffplay.",
        "tradeoff": "Thirty clips times two formats increases package size versus a single encode. npm 1.0.0 still contains the first eighteen."
      },
      {
        "choice": "Docs as a separate workspace on a Cloudflare Worker",
        "why": "The library stays free of React, Tailwind, and Vite. The site can play the real package and deploy with wrangler to a custom domain.",
        "tradeoff": "Two TypeScript projects and a docs prebuild that compiles the library first. The Worker is static assets plus SPA fallback, not a dynamic API."
      }
    ],
    "outcome": "bombaclart.js 1.0.0 is on the public npm registry and contains eighteen clips. The repository has thirty. The docs source matches the repository; bombaclart.humza.website still shows the eighteen-clip build until it is redeployed. GitHub Releases are set up to publish later versions with provenance, and trusted publishing is not configured yet. There is no hosted multiplayer board, no account system, and no separate HTTP API."
  }
}
```

## 11. Open questions

- `npm view bombaclart.js` shows `latest` = `1.0.0` (published 2026-12-08T01:17:58Z) with eighteen clips. `0.0.0-stage` is still installable and is not a current dist-tag. Whether to deprecate it is a maintainer choice. Trusted publishing is not configured, so the next GitHub Release will not publish until the form in `docs/RELEASING.md` is filled in. The repository README now says thirty clips and names the eighteen that 1.0.0 actually ships.
- `featured: false` is a recommendation. Flip it if this project should sit in the homepage stack.
- Embeddability is header evidence from one request on 2026-12-08, not a long-running monitor. No `X-Frame-Options` and no CSP were present. A later Cloudflare or Worker header would make the iframe fail closed only if the portfolio re-checks; until then `embeddable: true` matches what was served.
- Light-theme green and terracotta are OKLCH in `docs/src/index.css`. Only the favicon ink `#1c1914` and lime `#d6f25a` are literal hex in the repo. The middle gradient stop `#3f4d1c` is a suggested bridge, not a token.
- Humza’s role line says “sole author” from the package `author` field, the copyright line, and the task brief. No other contributors showed up in the commits that were read.
- No workers.dev or staging URL was found. If one exists only in the Cloudflare dashboard, it is not in this repo.
