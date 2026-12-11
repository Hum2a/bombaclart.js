<p align="center">
  <img src="docs/public/favicon.svg" alt="" width="72" height="72" />
</p>

# bombaclart.js

<p align="center">
  Thirty bombaclart noises. Typed, zero dependencies, and ready for a button, a stack trace, or a terminal.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/bombaclart.js"><img alt="npm version" src="https://img.shields.io/npm/v/bombaclart.js?logo=npm&color=cb3837" /></a>
  <a href="https://www.npmjs.com/package/bombaclart.js"><img alt="npm downloads per month" src="https://img.shields.io/npm/dm/bombaclart.js?logo=npm" /></a>
  <a href="https://bundlephobia.com/package/bombaclart.js"><img alt="minified and gzipped bundle size" src="https://img.shields.io/bundlephobia/minzip/bombaclart.js" /></a>
  <a href="https://github.com/Hum2a/bombaclart.js/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/Hum2a/bombaclart.js/actions/workflows/ci.yml/badge.svg" /></a>
  <a href="./LICENSE"><img alt="MIT licence" src="https://img.shields.io/github/license/Hum2a/bombaclart.js" /></a>
  <a href="https://bombaclart.humza.website"><img alt="docs site" src="https://img.shields.io/website?url=https%3A%2F%2Fbombaclart.humza.website&label=docs&logo=cloudflare" /></a>
</p>

<p align="center">
  <a href="https://bombaclart.humza.website"><img src=".github/docs-home.png" alt="Docs homepage: bombaclart.js, a play button, a count of 30 clips, and the soundboard." width="820" /></a>
</p>

<p align="center">
  <em>The docs app in this repository. The live site still shows the 1.0.0 board (18 clips) until <a href="./.github/workflows/deploy.yml">Deploy docs</a> runs from current <code>main</code>.</em>
</p>

The clips are original [Kokoro-82M](https://github.com/hexgrad/kokoro) speech (Apache-2.0), loudness-normalised, and shipped under the MIT licence. Nothing here is a ripped meme. The word is a Jamaican patois expletive; the credits file is the place to decide if it belongs in your product. See [CREDITS.md](./packages/bombaclart/CREDITS.md).

Play them all at [bombaclart.humza.website](https://bombaclart.humza.website).

## Table of contents

- [Features](#features)
- [Install](#install)
- [Quick start](#quick-start)
- [API](#api)
- [Browser and Node](#browser-and-node)
- [Examples](#examples)
- [Sounds](#sounds)
- [FAQ](#faq)
- [Contributing](#contributing)
- [Releasing](#releasing)
- [Credits](#credits)

## Features

- **Thirty typed ids.** `SOUND_IDS` is a const tuple, so a typo is a type error. `isSoundId` is the runtime guard.
- **One `play()` for three runtimes.** Browser `HTMLAudioElement`, Node OS player, and a CLI (`bombaclart` / `npx bombaclart.js`).
- **Zero runtime dependencies.** React is an optional peer, and only if you import `bombaclart.js/react`.
- **ESM and CJS**, plus a browser build. Node 18 or newer.
- **MP3 and Ogg** for every clip. Mono, 44.1 kHz, about −16 LUFS. MP3 is 96 kbps CBR. Ogg is Vorbis q3.
- **A handle, not a fire-and-forget.** `stop()`, `finished`, `volume`, `playbackRate`, `loop`, and `AbortSignal`.
- **`chaos()`** chains random clips. **`bombaclartOnError()`** plays one when something uncaught blows up.
- **Static `new URL(...)` files**, so Vite and webpack can bundle `soundUrl()` or `bombaclart.js/sounds/hype.mp3`.

## Install

```bash
npm i bombaclart.js
pnpm add bombaclart.js
yarn add bombaclart.js
bun add bombaclart.js
```

Node 18 or newer. The package on npm today is **1.0.0**, and that tarball has the first **eighteen** clips (`classic` through `airhorn`). This repository also contains twelve more (`bright` through `storyteller`). They are in the source tree. They are not in `bombaclart.js@1.0.0`. Installing from the registry gives you 1.0.0 until the next release. See [Sounds](#sounds) and [docs/RELEASING.md](./docs/RELEASING.md).

## Quick start

Call `play()` from a click or a key handler. Browsers block audio that starts on its own.

```ts
import { play } from "bombaclart.js";

document.querySelector("#go")?.addEventListener("click", () => {
  void play("classic", { volume: 0.8 });
});
```

Omit the id and it picks a clip at random.

```ts
import { play, type Playback } from "bombaclart.js";

const handle: Playback = await play("echo", { playbackRate: 0.9, loop: 2 });
handle.stop();
await handle.finished;
```

`loop: true` repeats until `stop()`. `loop: 2` plays the clip twice. `loop: false` and the default both play once. `volume` is `0` to `1`. `playbackRate` is `0.25` to `4`. `format` is `"mp3"` (the default) or `"ogg"`.

## API

The long version, with the same names, is the [API page](https://bombaclart.humza.website/api). Everything below is exported from `bombaclart.js` unless the import says otherwise.

| Export                        | What it does                                                                               |
| ----------------------------- | ------------------------------------------------------------------------------------------ |
| `play(id?, options?)`         | Starts a clip. Omit the id for a random one. Resolves when playback has started.           |
| `Playback.stop()`             | Stops the clip or the chaos run. Safe to call twice.                                       |
| `Playback.finished`           | Resolves when playback ends or `stop()` is called. Rejects if the player fails.            |
| `Playback.element`            | The `HTMLAudioElement` in browsers. Undefined in Node.                                     |
| `Playback.id`                 | The clip that started. For `chaos()`, the first clip in the run.                           |
| `list()`                      | Every `Sound`: `id`, `description`, `durationMs`, `voice`, loudness, file names, and URLs. |
| `get(id)`                     | One `Sound`. Throws `BombaclartError` (`UNKNOWN_SOUND`) for anything else.                 |
| `random()`                    | Returns one `Sound`. Does not play it.                                                     |
| `sounds`                      | The same metadata, keyed by id. `sounds.classic` is one object.                            |
| `SOUND_IDS`                   | The const tuple of legal ids.                                                              |
| `isSoundId(value)`            | Type guard.                                                                                |
| `soundUrl(id, format?)`       | A URL bundlers can follow. One static `new URL()` per file.                                |
| `soundPath(id, format?)`      | Filesystem path in Node. The URL itself in the browser.                                    |
| `chaos(options?)`             | A short run of random clips. Default `count` is 6, default `gapMs` is 90.                  |
| `bombaclartOnError(options?)` | Plays one clip on the next uncaught error. Returns an unsubscribe function.                |
| `version`                     | The package version string.                                                                |
| `BombaclartError`             | `code` is `UNKNOWN_SOUND`, `INVALID_OPTION`, `NO_PLAYER`, or `PLAYBACK_FAILED`.            |
| `useBombaclart(options?)`     | From `bombaclart.js/react`. Stops playback on unmount.                                     |

`PlayOptions`: `volume`, `playbackRate`, `loop`, `format`, `signal`. Out-of-range values throw `INVALID_OPTION` before any audio starts.

`ChaosOptions` adds `count` (a positive integer, or `Infinity`) and `gapMs` (`0` to `10000`). Each clip in the run plays once. `loop` on the chaos options is ignored.

`OnErrorOptions`: `sound` (default `"disbelief"`) and `volume` (default `1`). Only the first event plays a clip.

## Browser and Node

**Browser.** `play()` builds an `HTMLAudioElement`, so rate and loop are exact. `handle.element` is there if you want a visualiser. Call it from a user gesture. If the browser refuses, `play()` rejects with `PLAYBACK_FAILED`.

**Node.** The same function shells out to an OS player:

| Platform | MP3                                    | Ogg                     |
| -------- | -------------------------------------- | ----------------------- |
| macOS    | `afplay`                               | `ffplay`                |
| Windows  | PowerShell `MediaPlayer`               | `ffplay`                |
| Linux    | `ffplay`, then `mpg123`, then `paplay` | `ffplay`, then `paplay` |

`afplay`, `ffplay`, and the PowerShell player honour `playbackRate`. `ffplay` chains `atempo` filters outside `0.5`–`2`. `mpg123` and `paplay` ignore rate and still play the file. `aplay` only reads WAV, so it is not used. If none of the supported players exist, `play()` throws `BombaclartError` with code `NO_PLAYER` and the file path, instead of crashing the process.

```ts
import { play, soundPath } from "bombaclart.js";

await play("whisper", { volume: 0.4 });
console.log(soundPath("classic"));
```

**React.** The hook is a separate entry so the main package does not depend on React. The module starts with `"use client"`.

```tsx
import { useBombaclart } from "bombaclart.js/react";

export function Airhorn() {
  const { play, stop, active } = useBombaclart({ volume: 0.9 });
  return (
    <button type="button" onClick={() => void (active ? stop() : play("airhorn"))}>
      {active ? "Enough" : "Airhorn"}
    </button>
  );
}
```

`play` on the hook stops whatever that hook already started. Unmounting does the same. Options passed to the hook are the defaults. Per-call options override them. The result also has `sounds`, `random`, and `error`.

**CLI.** `bombaclart` and `bombaclart.js` are the same binary.

```bash
npx bombaclart.js                  # a random clip
npx bombaclart.js classic          # one clip
npx bombaclart.js --list           # every id, duration, and description
npx bombaclart.js --random --loop 3
npx bombaclart.js --chaos          # six random clips
npx bombaclart.js --chaos --loop 12
```

`--volume` and `--rate` match `play()`. `--format mp3|ogg` picks the file. `--loop inf` repeats until Ctrl+C. With `--chaos`, `--loop` is the count, not a repeat of one clip. `--help` prints the rest. The command prints the id it started, and exits 1 if playback fails.

## Examples

Random, then the catalogue:

```ts
import { play, random, list } from "bombaclart.js";

await play();
await play(random().id);
console.log(list().map((sound) => sound.id));
```

A bundler URL, or the file itself:

```ts
import { soundUrl } from "bombaclart.js";

const src = soundUrl("hype", "ogg");
// import clip from "bombaclart.js/sounds/hype.mp3";
```

A short run, and a clip on the next uncaught error:

```ts
import { chaos, bombaclartOnError } from "bombaclart.js";

const run = await chaos({ count: 4, gapMs: 120, volume: 0.7 });
await run.finished;
// run.stop() ends the sequence early

const off = bombaclartOnError({ sound: "disbelief" });
off();
```

In the browser, `bombaclartOnError` listens for `error` and `unhandledrejection`. In Node it listens for `uncaughtException` and `unhandledRejection`, plays the clip, then exits with status 1. The process still fails.

Cancel with an `AbortSignal` the same way as `stop()`:

```ts
const controller = new AbortController();
const handle = await play("long", { signal: controller.signal });
controller.abort();
```

Next.js, in a client component:

```tsx
"use client";

import { play } from "bombaclart.js";

export function PlayClassic() {
  return (
    <button type="button" onClick={() => void play("classic")}>
      bombaclart
    </button>
  );
}
```

More of this lives on the docs site: [getting started](https://bombaclart.humza.website/getting-started), [CLI](https://bombaclart.humza.website/cli), [React](https://bombaclart.humza.website/react), [frameworks](https://bombaclart.humza.website/frameworks).

## Sounds

Durations are `durationMs / 1000`, printed the same way as `bombaclart --list` (two decimal places). The **1.0.0** column is what `npm i bombaclart.js` installs today.

| id            | length | 1.0.0 | what you hear                                               |
| ------------- | ------ | ----- | ----------------------------------------------------------- |
| `classic`     | 0.84s  | yes   | The standard bombaclart. Clean, punchy, everyday use.       |
| `classic-uk`  | 1.20s  | yes   | "Bumbo-claat" style read with an English (UK) voice.        |
| `casual`      | 1.05s  | yes   | Laid-back, conversational bombaclart.                       |
| `hype`        | 0.92s  | yes   | Brighter, higher-energy delivery.                           |
| `mate`        | 1.16s  | yes   | Another voice, slightly drawn out "clarts".                 |
| `claat`       | 1.12s  | yes   | "Bomba-claat" with the short Caribbean-style "claat" vowel. |
| `question`    | 0.86s  | yes   | Rising, disbelieving "bombaclart?"                          |
| `disbelief`   | 1.02s  | yes   | Slower "...bombaclart?" of utter disbelief.                 |
| `long`        | 2.14s  | yes   | BOMBACLAAAART: long, stretched out.                         |
| `shout`       | 1.16s  | yes   | Shouted, compressed and a bit crunchy.                      |
| `whisper`     | 1.08s  | yes   | Whispered, breathy bombaclart (for discreet emergencies).   |
| `double`      | 1.03s  | yes   | Fast double: "bomba-bombaclart!"                            |
| `double-slow` | 1.30s  | yes   | Measured double: "bomba... bombaclart".                     |
| `ras`         | 1.45s  | yes   | "Ras bombaclart!"                                           |
| `deep`        | 1.05s  | yes   | Deep, pitched-down bass voice.                              |
| `chipmunk`    | 0.84s  | yes   | Chipmunk: pitched way up.                                   |
| `echo`        | 2.60s  | yes   | Stadium announcer: big reverb and echo tail.                |
| `airhorn`     | 2.10s  | yes   | Synthesized airhorn blasts followed by a bombaclart.        |
| `bright`      | 0.88s  | no    | Bright, upbeat bombaclart.                                  |
| `soft`        | 1.10s  | no    | Soft, gentle bombaclart.                                    |
| `stern`       | 0.94s  | no    | Stern, measured bombaclart.                                 |
| `melodic`     | 0.90s  | no    | Melodic, sing-song bombaclart.                              |
| `smooth`      | 0.88s  | no    | Smooth, laid-back bombaclart.                               |
| `calm`        | 1.29s  | no    | Calm, even bombaclart.                                      |
| `gravelly`    | 0.85s  | no    | Gravelly, rough-edged bombaclart.                           |
| `cheeky`      | 0.93s  | no    | Playful, cheeky bombaclart.                                 |
| `posh`        | 1.04s  | no    | Posh British bombaclart.                                    |
| `soft-uk`     | 1.07s  | no    | Soft British bombaclart.                                    |
| `proper`      | 1.24s  | no    | Deep, proper British bombaclart.                            |
| `storyteller` | 1.03s  | no    | Warm, storyteller British bombaclart.                       |

`soft` is the loudness exception, at −16.5 LUFS. The others sit at about −16 LUFS integrated, true peak at or below −1 dBTP.

## FAQ

**Will the browser play it by itself?**
No. Call `play()` from a click or a key handler. If autoplay is blocked, the promise rejects with `PLAYBACK_FAILED`.

**What if Node cannot find a player?**
`play()` throws `BombaclartError` with code `NO_PLAYER` and the path of the file. Install ffmpeg so `ffplay` is on `PATH`, or `mpg123` for MP3. macOS already has `afplay`. Windows uses PowerShell.

**Does `playbackRate` always work?**
In the browser, on `afplay`, on `ffplay`, and in the PowerShell player, yes. `mpg123` and `paplay` ignore it.

**Which ids can I import from the registry today?**
The eighteen marked yes in the table. `get("bright")` throws `UNKNOWN_SOUND` on 1.0.0. It works in this repository.

**Why does the website still say eighteen?**
[bombaclart.humza.website](https://bombaclart.humza.website) is still serving the build from before the extra twelve clips. Current `main` says thirty. Redeploy with the [Deploy docs](./.github/workflows/deploy.yml) workflow. This pull request does not deploy it.

**Can I ship this in a real app?**
The code and the audio are MIT. The sounds are short synthetic clips, and the word is rude. Read [CREDITS.md](./packages/bombaclart/CREDITS.md) before you drop one into a product people did not ask for.

**Why are there two bins?**
`npx bombaclart.js` matches the package name. `bombaclart` is the shorter command on `PATH` after a local or global install.

**How does a new version get published?**
From the Actions tab. See [Releasing](#releasing).

## Contributing

Bugs, ideas, and requests for a new delivery all have forms. Read [CONTRIBUTING.md](./CONTRIBUTING.md) before you open a pull request. The short version: `npm ci`, then `npm test`, `npm run lint`, and `npm run typecheck`.

Be decent to people. That is the whole of [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md). Vulnerability reports go through [SECURITY.md](./SECURITY.md), not a public issue.

## Releasing

Humza publishes from GitHub. Open the Actions tab, choose **Release**, run it on `main`, and pick the bump: `patch` (the default), `minor`, or `major`. The workflow bumps `bombaclart.js`, runs the build, lint, tests, and typecheck, publishes that version to npm, pushes the version commit and `vX.Y.Z` tag to `main`, and opens a GitHub Release with generated notes. Set `dry_run` to walk through the same steps without publishing or pushing.

One-time setup on [npmjs.com](https://www.npmjs.com/package/bombaclart.js/access): package **Settings → Trusted publisher → GitHub Actions**. Organization or user `Hum2a`, repository `bombaclart.js`, workflow filename `release.yml`. Leave the environment name empty, and allow direct `npm publish`. The longer checklist is [docs/RELEASING.md](./docs/RELEASING.md).

## Credits

Speech from Kokoro-82M, then mastered in this repo (`packages/bombaclart/tools/`). The model is Apache-2.0. The audio in this package is MIT, © 2026 Humza Butt. Full wording, voices, and the cultural note are in [CREDITS.md](./packages/bombaclart/CREDITS.md).

Humza Butt made the library, the CLI, the React hook, and the docs site. [GitHub](https://github.com/Hum2a) · [docs](https://bombaclart.humza.website).
