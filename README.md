# bombaclart.js

[![npm](https://img.shields.io/npm/v/bombaclart.js)](https://www.npmjs.com/package/bombaclart.js)
[![downloads](https://img.shields.io/npm/dm/bombaclart.js)](https://www.npmjs.com/package/bombaclart.js)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![CI](https://github.com/Hum2a/bombaclart.js/actions/workflows/ci.yml/badge.svg)](https://github.com/Hum2a/bombaclart.js/actions/workflows/ci.yml)

Thirty bombaclart noises, as a typed sound library. Zero runtime dependencies. ESM and CJS, a CLI, and an optional React hook.

The clips are original [Kokoro-82M](https://github.com/hexgrad/kokoro) speech (Apache-2.0), loudness-normalised and shipped under the MIT licence. Nothing here is a ripped meme. See [CREDITS.md](./packages/bombaclart/CREDITS.md).

## Install

```bash
npm i bombaclart.js
```

[npmjs.com/package/bombaclart.js](https://www.npmjs.com/package/bombaclart.js) · docs and a playable soundboard at [bombaclart.humza.website](https://bombaclart.humza.website).

Node 18 or newer. React is an optional peer, and only if you import `bombaclart.js/react`.

## Browser

```ts
import { play } from "bombaclart.js";

document.querySelector("#go")?.addEventListener("click", () => {
  void play("classic", { volume: 0.8 });
});
```

`play()` with no id picks a clip at random. Call it from a click or key handler. Browsers block audio that starts on its own.

```ts
import { play, type Playback } from "bombaclart.js";

const handle: Playback = await play("echo", { playbackRate: 0.9, loop: 2 });
handle.stop();
await handle.finished;
```

`loop: true` repeats until `stop()`. `loop: 2` plays the clip twice. `volume` is `0` to `1`. `playbackRate` is `0.25` to `4`.

## Node

The same `play()` talks to the OS player: `afplay` on macOS, a PowerShell `MediaPlayer` on Windows, and on Linux `ffplay`, then `mpg123` for mp3 or `paplay`. Ogg on macOS and Windows uses `ffplay`, because those OS players do not decode it. `aplay` only reads WAV, so it is not used. If none of the supported players exist it throws `BombaclartError` with code `NO_PLAYER` and the file path, instead of crashing the process.

```ts
import { play, soundPath } from "bombaclart.js";

await play("whisper", { volume: 0.4 });
console.log(soundPath("classic"));
```

`ffplay` honours `playbackRate`. `mpg123` and `paplay` do not.

## React

```tsx
import { useBombaclart } from "bombaclart.js/react";

export function Airhorn() {
  const { play, stop, active } = useBombaclart({ volume: 0.9 });
  return (
    <button type="button" onClick={() => void play("airhorn")}>
      {active ? "Enough" : "Airhorn"}
    </button>
  );
}
```

The hook stops playback when the component unmounts. The module starts with `"use client"` so it drops into a React Server Components app as a client component.

## CLI

```bash
npx bombaclart.js                 # a random clip
npx bombaclart.js classic         # one clip
npx bombaclart.js --list          # every id
npx bombaclart.js --random --loop 3
npx bombaclart.js --chaos         # six random clips
npx bombaclart.js --chaos --loop 12
```

`bombaclart` is the same binary once the package is installed. `--volume` and `--rate` match the `play()` options. `--format mp3|ogg` picks the file. `--help` prints the rest.

## Import a file

Each clip is a static `new URL(...)`, so Vite and webpack can bundle it.

```ts
import { soundUrl, sounds } from "bombaclart.js";

const src = soundUrl("hype", "ogg");
// or, as a raw package file:
// import clip from "bombaclart.js/sounds/hype.mp3";
```

`sounds.classic` is the metadata object. `list()` returns every clip. `get(id)` throws `BombaclartError` (`UNKNOWN_SOUND`) for anything else. `isSoundId` is the type guard. `SOUND_IDS` is the tuple of legal ids.

## On an uncaught error

```ts
import { bombaclartOnError } from "bombaclart.js";

const off = bombaclartOnError({ sound: "disbelief" });
```

The next `error` / `unhandledrejection` (browser) or `uncaughtException` / `unhandledRejection` (Node) plays one clip. In Node the process still exits with code 1 after the clip. Call `off()` to remove the listeners.

`const handle = await chaos({ count, gapMs })` plays a short run of random clips. `handle.stop()` ends the run, and `handle.finished` settles when it does.

## Sounds

| id            | length | what you hear                                               |
| ------------- | ------ | ----------------------------------------------------------- |
| `classic`     | 0.84s  | The standard bombaclart. Clean, punchy, everyday use.       |
| `classic-uk`  | 1.20s  | "Bumbo-claat" style read with an English (UK) voice.        |
| `casual`      | 1.05s  | Laid-back, conversational bombaclart.                       |
| `hype`        | 0.92s  | Brighter, higher-energy delivery.                           |
| `mate`        | 1.16s  | Another voice, slightly drawn out "clarts".                 |
| `claat`       | 1.12s  | "Bomba-claat" with the short Caribbean-style "claat" vowel. |
| `question`    | 0.86s  | Rising, disbelieving "bombaclart?"                          |
| `disbelief`   | 1.02s  | Slower "...bombaclart?" of utter disbelief.                 |
| `long`        | 2.14s  | BOMBACLAAAART: long, stretched out.                         |
| `shout`       | 1.16s  | Shouted, compressed and a bit crunchy.                      |
| `whisper`     | 1.08s  | Whispered, breathy bombaclart (for discreet emergencies).   |
| `double`      | 1.03s  | Fast double: "bomba-bombaclart!"                            |
| `double-slow` | 1.30s  | Measured double: "bomba... bombaclart".                     |
| `ras`         | 1.45s  | "Ras bombaclart!"                                           |
| `deep`        | 1.05s  | Deep, pitched-down bass voice.                              |
| `chipmunk`    | 0.84s  | Chipmunk: pitched way up.                                   |
| `echo`        | 2.60s  | Stadium announcer: big reverb and echo tail.                |
| `airhorn`     | 2.10s  | Synthesized airhorn blasts followed by a bombaclart.        |
| `bright`      | 0.88s  | Bright, upbeat bombaclart.                                  |
| `soft`        | 1.10s  | Soft, gentle bombaclart.                                    |
| `stern`       | 0.94s  | Stern, measured bombaclart.                                 |
| `melodic`     | 0.90s  | Melodic, sing-song bombaclart.                              |
| `smooth`      | 0.88s  | Smooth, laid-back bombaclart.                               |
| `calm`        | 1.29s  | Calm, even bombaclart.                                      |
| `gravelly`    | 0.85s  | Gravelly, rough-edged bombaclart.                           |
| `cheeky`      | 0.93s  | Playful, cheeky bombaclart.                                 |
| `posh`        | 1.05s  | Posh British bombaclart.                                    |
| `soft-uk`     | 1.07s  | Soft British bombaclart.                                    |
| `proper`      | 1.24s  | Deep, proper British bombaclart.                            |
| `storyteller` | 1.03s  | Warm, storyteller British bombaclart.                       |

Mono, 44.1 kHz. MP3 is 96 kbps CBR. Ogg is Vorbis q3. Integrated loudness is about −16 LUFS.

## Credits

Speech from Kokoro-82M, then mastered in this repo (`packages/bombaclart/tools/`). The model is Apache-2.0. The audio in this package is MIT, © Humza Butt. Full wording is in [CREDITS.md](./packages/bombaclart/CREDITS.md).

## Publishing

[`bombaclart.js`](https://www.npmjs.com/package/bombaclart.js) is on npm. Publishing a GitHub Release runs `.github/workflows/release.yml`, which calls `npm publish --provenance` with OIDC (`id-token: write`). No `NPM_TOKEN`.
