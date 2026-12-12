# Changelog

All notable changes to [bombaclart.js](https://www.npmjs.com/package/bombaclart.js) are documented here.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Dates are the publish date on the npm registry.

## [Unreleased]

In this repository, not yet on the registry (latest there is `1.0.1`, thirty clips).

### Added

- `wallahi`: the anthem. An original synthetic dancehall loop (100 BPM, two bars, composed and synthesized in code) with a Kokoro voice chanting "bombaclart, wallahi" over it. Loops cleanly. Same `play()` API. `SOUND_IDS` is now thirty-one names.

## [1.0.0] - 2026-12-08

First public release. Published by hand. Trusted publishing was not configured. See [docs/RELEASING.md](./docs/RELEASING.md).

### Added

- Eighteen original clips, MP3 and Ogg: `classic`, `classic-uk`, `casual`, `hype`, `mate`, `claat`, `question`, `disbelief`, `long`, `shout`, `whisper`, `double`, `double-slow`, `ras`, `deep`, `chipmunk`, `echo`, `airhorn`.
- `play()`, `chaos()`, `bombaclartOnError()`, `list()`, `get()`, `random()`, `sounds`, `soundUrl()`, `soundPath()`, `SOUND_IDS`, `isSoundId`, and `version`.
- `BombaclartError` with codes `UNKNOWN_SOUND`, `INVALID_OPTION`, `NO_PLAYER`, and `PLAYBACK_FAILED`.
- ESM, CJS, and a browser build. No runtime dependencies. Node 18 or newer.
- CLI bins `bombaclart` and `bombaclart.js`.
- Optional `useBombaclart()` on `bombaclart.js/react` (`"use client"`, React 18 or newer as an optional peer).
- Docs site source for [bombaclart.humza.website](https://bombaclart.humza.website).

`0.0.0-stage` was published earlier the same day and is not a supported release. The `latest` dist-tag is `1.0.0`.

[Unreleased]: https://github.com/Hum2a/bombaclart.js/compare/a0c30c55c3eb8ed99aac292c703ffddc12e0df86...HEAD
[1.0.0]: https://www.npmjs.com/package/bombaclart.js/v/1.0.0

`a0c30c5` is the commit that was HEAD when 1.0.0 was published. There is no `v1.0.0` git tag. Creating that tag on `a0c30c5` is listed in [docs/RELEASING.md](./docs/RELEASING.md).
