# bombaclart.js

[![npm](https://img.shields.io/npm/v/bombaclart.js)](https://www.npmjs.com/package/bombaclart.js)
[![downloads](https://img.shields.io/npm/dm/bombaclart.js)](https://www.npmjs.com/package/bombaclart.js)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE)
[![CI](https://github.com/Hum2a/bombaclart.js/actions/workflows/ci.yml/badge.svg)](https://github.com/Hum2a/bombaclart.js/actions/workflows/ci.yml)

Thirty-one bombaclart noises, as a typed sound library. Zero runtime dependencies. ESM and CJS, a CLI, and an optional React hook.

The clips are original [Kokoro-82M](https://github.com/hexgrad/kokoro) speech (Apache-2.0), loudness-normalised and shipped under the MIT licence. Nothing here is a ripped meme. See [CREDITS.md](./CREDITS.md).

This file is the copy that ships in the package. The repository [README](https://github.com/Hum2a/bombaclart.js#readme) is the long version: badges, a picture of the docs app, and the release notes. The playable soundboard is [bombaclart.humza.website](https://bombaclart.humza.website).

## Install

```bash
npm i bombaclart.js
pnpm add bombaclart.js
yarn add bombaclart.js
bun add bombaclart.js
```

Node 18 or newer. React is an optional peer, and only if you import `bombaclart.js/react`.

**What you get from the registry today is 1.0.1, which has thirty clips** (`classic` through `storyteller`). The `wallahi` anthem in the table below is in this repository and lands on the registry with the next release. `get("wallahi")` throws `UNKNOWN_SOUND` on 1.0.1.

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

`loop: true` repeats until `stop()`. `loop: 2` plays the clip twice. `volume` is `0` to `1`. `playbackRate` is `0.25` to `4`. `format` is `"mp3"` or `"ogg"`.

## Node

The same `play()` talks to the OS player: `afplay` on macOS, a PowerShell `MediaPlayer` on Windows, and on Linux `ffplay`, then `mpg123` for mp3 or `paplay`. Ogg on macOS and Windows uses `ffplay`, because those OS players do not decode it. `aplay` only reads WAV, so it is not used. If none of the supported players exist it throws `BombaclartError` with code `NO_PLAYER` and the file path, instead of crashing the process.

```ts
import { play, soundPath } from "bombaclart.js";

await play("whisper", { volume: 0.4 });
console.log(soundPath("classic"));
```

`afplay`, `ffplay`, and the PowerShell player honour `playbackRate`. `ffplay` chains `atempo` outside 0.5–2. `mpg123` and `paplay` ignore rate.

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

The hook stops playback when the component unmounts. The module starts with `"use client"`.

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

## The rest of the API

`sounds.classic` is the metadata object. `list()` returns every clip. `get(id)` throws `BombaclartError` (`UNKNOWN_SOUND`) for anything else. `isSoundId` is the type guard. `SOUND_IDS` is the tuple of legal ids. `soundUrl(id, format?)` is a static `new URL(...)`. `version` is the package version.

```ts
import { bombaclartOnError, chaos } from "bombaclart.js";

const off = bombaclartOnError({ sound: "disbelief" });
const handle = await chaos({ count: 6, gapMs: 90 });
```

The next `error` / `unhandledrejection` (browser) or `uncaughtException` / `unhandledRejection` (Node) plays one clip. In Node the process still exits with code 1 after the clip. Call `off()` to remove the listeners. `handle.stop()` ends a chaos run.

Error codes: `UNKNOWN_SOUND`, `INVALID_OPTION`, `NO_PLAYER`, `PLAYBACK_FAILED`.

## Sounds

Lengths match `bombaclart --list`. The 1.0.0 column is the published tarball.

| id            | length | 1.0.1 | what you hear                                               |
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
| `bright`      | 0.88s  | yes   | Bright, upbeat bombaclart.                                  |
| `soft`        | 1.10s  | yes   | Soft, gentle bombaclart.                                    |
| `stern`       | 0.94s  | yes   | Stern, measured bombaclart.                                 |
| `melodic`     | 0.90s  | yes   | Melodic, sing-song bombaclart.                              |
| `smooth`      | 0.88s  | yes   | Smooth, laid-back bombaclart.                               |
| `calm`        | 1.29s  | yes   | Calm, even bombaclart.                                      |
| `gravelly`    | 0.85s  | yes   | Gravelly, rough-edged bombaclart.                           |
| `cheeky`      | 0.93s  | yes   | Playful, cheeky bombaclart.                                 |
| `posh`        | 1.04s  | yes   | Posh British bombaclart.                                    |
| `soft-uk`     | 1.07s  | yes   | Soft British bombaclart.                                    |
| `proper`      | 1.24s  | yes   | Deep, proper British bombaclart.                            |
| `storyteller` | 1.03s  | yes   | Warm, storyteller British bombaclart.                       |

Mono, 44.1 kHz. MP3 is 96 kbps CBR. Ogg is Vorbis q3. Integrated loudness is about −16 LUFS (`soft` is −16.5).

## Credits

Speech from Kokoro-82M, then mastered in this repo (`tools/`). The model is Apache-2.0. The audio in this package is MIT, © Humza Butt. Full wording is in [CREDITS.md](./CREDITS.md).
