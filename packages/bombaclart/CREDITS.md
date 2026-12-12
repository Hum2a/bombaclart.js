# Credits: bombaclart.js sounds

Every clip in `sounds/` is **original synthetic speech** made for this package. No recordings, samples or meme clips were downloaded or reused. The sounds ship under the package's **MIT** licence.

## How they were made

- **Engine:** [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) v1.0, a neural text-to-speech model that runs offline. We ran it through [kokoro-onnx](https://github.com/thewh1teagle/kokoro-onnx) 0.6.1 with `kokoro-v1.0.onnx` and `voices-v1.0.bin`.
  - **Licence:** Apache-2.0, covering the model weights and the bundled voice embeddings. The model card says the weights "can be deployed anywhere from production environments to personal projects".
  - Apache-2.0 places no conditions on generated output. We do **not** redistribute the model or the voice files.
- **Voices** (Kokoro's synthetic voices, which are not clones of real people): `am_puck`, `am_michael`, `am_eric`, `am_liam`, `am_onyx`, `am_echo`, `am_fenrir`, `am_adam` (American English male); `af_bella`, `af_nicole`, `af_sarah`, `af_aoede`, `af_kore` (American English female); `bm_fable`, `bm_daniel`, `bm_george`, `bm_lewis` (British English male); `bf_emma`, `bf_isabella` (British English female).
- **Pronunciation:** we passed hand-written IPA phonemes straight to the model to get a patois-leaning "bom-bah-clart" / "bumbo-claat" sound. We did not use spelling-based text-to-speech. eSpeak NG (GPL-3.0) was only used as a phonemizer to explore spellings during development. None of its code or data is in the audio.
- **Anthem (`wallahi`):** an original dancehall-style loop composed and synthesized in code (kick, clap, hats, bassline and chord stabs generated sample-by-sample; A minor, 100 BPM, two bars) with the `am_eric` Kokoro voice chanting "bombaclart, wallahi" over it, time-fitted to the bar. No part of any existing recording, melody or arrangement was used.
- **Airhorn:** synthesized from scratch with SoX: detuned sawtooth oscillators at 440/444.5/659/880 Hz, then tremolo, band-limiting, EQ and overdrive.
- **Effects** (FFmpeg 7 / SoX 14.4): rubberband time-stretch and pitch-shift (`long`, `deep`, `chipmunk`), white noise gated by the voice for `whisper`, SoX reverb plus echo for `echo`, and EQ, compression and soft-clip for `shout`.
- **Mastering:**
  - Silence trimmed, with 4 ms and 12 ms edge fades.
  - Loudness normalized to **-16 LUFS integrated**, with true peak at or below -1 dBTP. Each clip was measured as a seamless loop, because these clips are shorter than the EBU R128 gating window. `soft` is the exception at -16.5 LUFS: its delivery is very dynamic, so it needed extra compression to stay under -1 dBTP.
  - Encoded as mono 44.1 kHz MP3 (96 kbps CBR) and Ogg Vorbis (q3).
- **Rebuild:** `tools/build.py` and `tools/loud.py` reproduce the processing, but they expect the source takes in the working directory.

### Source takes

| take                | voice       | phonemes                     | speed |
| ------------------- | ----------- | ---------------------------- | ----- |
| `classic_puck`      | am_puck     | `bˈɑːmbɐ klˈɑːɹt!`           | 1.0   |
| `classic_michael`   | am_michael  | `bˈɑːmbɐ klˈɑːɹt!`           | 1.0   |
| `classic_fable`     | bm_fable    | `bˈɑːmbɐ klˈɑːɹt!`           | 1.0   |
| `classic_eric`      | am_eric     | `bˈɑːmbɐ klˈɑːɹt!`           | 1.0   |
| `classic_liam`      | am_liam     | `bˈɑːmbɐ klˈɑːɹt!`           | 1.0   |
| `classic_adam`      | am_adam     | `bˈɑːmbɐ klˈɑːɹt!`           | 1.0   |
| `classic_daniel`    | bm_daniel   | `bˈɑːmbɐ klˈɑːɹt!`           | 1.0   |
| `deep_onyx`         | am_onyx     | `bˈɑːmbɐ klˈɑːɹt!`           | 0.95  |
| `deep_lewis`        | bm_lewis    | `bˈɑːmbɐ klˈɑːɹt!`           | 0.95  |
| `long_puck`         | am_puck     | `bˈɑːmbɐ klˈɑːɹt!`           | 0.8   |
| `long_michael`      | am_michael  | `bˈɑːmbɐ klˈɑːɹt!`           | 0.8   |
| `long_onyx`         | am_onyx     | `bˈɑːmbɐ klˈɑːɹt!`           | 0.8   |
| `double_puck`       | am_puck     | `bˈɑːmbɐ bˈɑːmbɐklˈɑːɹt!`    | 1.15  |
| `double_michael`    | am_michael  | `bˈɑːmbɐ bˈɑːmbɐklˈɑːɹt!`    | 1.1   |
| `ras_puck`          | am_puck     | `ɹˈɑːs bˈɑːmbɐ klˈɑːɹt!`     | 1.0   |
| `ras_michael`       | am_michael  | `ɹˈɑːs bˈɑːmbɐ klˈɑːɹt!`     | 1.0   |
| `ras_liam`          | am_liam     | `ɹˈæːs bˈɑːmbɐ klˈɑːɹt!`     | 1.0   |
| `q_puck`            | am_puck     | `bˈɑːmbɐ klˈɑːɹt?`           | 1.0   |
| `q_michael`         | am_michael  | `bˈɑːmbɐ klˈɑːɹt?`           | 1.0   |
| `claat_puck`        | am_puck     | `bˈɒmbə klˈɑːt!`             | 1.0   |
| `claat_fable`       | bm_fable    | `bˈɒmbə klˈɑːt!`             | 1.0   |
| `claat_daniel`      | bm_daniel   | `bˈɒmbə klˈɑːt!`             | 1.0   |
| `bright_bella`      | af_bella    | `bˈɑːmbɐ klˈɑːɹt!`           | 1.0   |
| `soft_nicole`       | af_nicole   | `bˈɑːmbɐ klˈɑːɹt!`           | 1.0   |
| `stern_sarah`       | af_sarah    | `bˈɑːmbɐ klˈɑːɹt!`           | 1.0   |
| `melodic_aoede`     | af_aoede    | `bˈɑːmbɐ klˈɑːɹt!`           | 1.0   |
| `smooth_kore`       | af_kore     | `bˈɑːmbɐ klˈɑːɹt!`           | 1.0   |
| `calm_echo`         | am_echo     | `bˈɑːmbɐ klˈɑːɹt!`           | 1.0   |
| `gravelly_fenrir`   | am_fenrir   | `bˈɑːmbɐ klˈɑːɹt!`           | 1.0   |
| `cheeky_adam`       | am_adam     | `bˈɑːmbɐ klˈɑːɹt!`           | 1.0   |
| `posh_emma`         | bf_emma     | `bˈɑːmbɐ klˈɑːɹt!`           | 1.0   |
| `softuk_isabella`   | bf_isabella | `bˈɑːmbɐ klˈɑːɹt!`           | 1.0   |
| `proper_george`     | bm_george   | `bˈɑːmbɐ klˈɑːɹt!`           | 1.0   |
| `storyteller_lewis` | bm_lewis    | `bˈɑːmbɐ klˈɑːɹt!`           | 1.0   |
| `wallahi_eric`      | am_eric     | `bˈɑːmbɐ klˈɑːɹt! wɑlˈɑːhi!` | 1.0   |

## Licence caveat

Kokoro's model card says its training data included public-domain audio, permissively licensed audio, and synthetic audio from closed commercial TTS providers. The maintainers have not formally answered open questions about voice-specific rights (hexgrad/kokoro issues #385 and #397). We consider the risk low for short novelty clips, but it is disclosed here for transparency.

## Cultural note

"Bombaclart" (also spelled bumbaclot or bomboclaat) is a Jamaican patois expletive. These clips are a light-hearted tribute and are not meant to mock anyone.
