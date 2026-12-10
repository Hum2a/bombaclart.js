# Contributing to bombaclart.js

Thanks for offering. The library is small on purpose. A change should keep `play()` obvious, the audio original, and the ids in `SOUND_IDS`, `manifest.json`, and `src/files.ts` in lockstep.

By contributing, you agree that your work is licensed under the [MIT licence](./LICENSE) that covers this repository.

## Ground rules

- Be decent. [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) is the standard.
- Report vulnerabilities in private. [SECURITY.md](./SECURITY.md) says how. Do not open a public issue for one.
- Do not publish the package, deploy the docs site, or bump `packages/bombaclart/package.json` unless the maintainer has asked you to cut a release. The release steps are [docs/RELEASING.md](./docs/RELEASING.md).
- Do not add ripped audio, recordings of real people, or samples you do not have the right to ship. The clips in `sounds/` are synthetic. The story is [CREDITS.md](./packages/bombaclart/CREDITS.md).

## Set up

Node 22.22 or later on the 22 line, Node 24.11 or later on the 24 line, or Node 26 or later, and npm. Vitest 5 and tsup 9 do not run on Node 18 or 20. ESLint 10 does run on Node 20.19 and newer, but the rest of this toolchain does not. The published library still supports Node 18, and CI smoke-tests the built package there. From a fresh clone:

```bash
npm ci
npm test
npm run lint
npm run typecheck
npm run docs:dev
```

`npm test` is Vitest for the library. `npm run lint` is ESLint on the library and oxlint on the docs. `npm run format` writes Prettier (print width 110, double quotes, trailing commas). `npm run format:check` only checks.

The docs app is Vite, at `http://localhost:5173` after `npm run docs:dev`. It imports the library source, so the soundboard plays the files in this repo, not whatever 1.0.0 published.

## What to change

Bugs and small fixes are welcome. Open an issue first for a new clip or a new public API, so the id and the shape get agreed before the files land.

A new sound has to touch all of these, or `packages/bombaclart/test/manifest.test.ts` fails:

- `packages/bombaclart/sounds/<id>.mp3` and `<id>.ogg`
- an entry in `packages/bombaclart/manifest.json` (`durationMs`, description, voice, loudness)
- `SOUND_IDS` in `packages/bombaclart/src/ids.ts`, in the same order as the manifest
- a `FILE_URLS` entry in `packages/bombaclart/src/files.ts`
- the sound table in the root `README.md` and `packages/bombaclart/README.md`

Mastering notes live in `packages/bombaclart/tools/`. `tools/build.py` and `tools/loud.py` expect the source takes in the working directory. They are not a one-command rebuild from a fresh clone.

Keep the public surface typed and free of runtime dependencies. React stays an optional peer behind `bombaclart.js/react`.

## Pull requests

1. Branch from `main`.
2. Add or update a test when the behaviour changes. The library tests live in `packages/bombaclart/test/`.
3. Run `npm test`, `npm run lint`, and `npm run typecheck`.
4. Fill in the pull request template. Say which runtime you tried (browser, Node, CLI) if you touched playback.
5. One concern per PR. Drive-by reformats of unrelated files make the diff harder to read. Prettier on the files you touched is enough.

@Humza (`@Hum2a`) reviews the repository. CODEOWNERS names him on every path. That only blocks a merge once branch protection requires a review from code owners.

## Issues

Use the forms:

- a bug in playback, the CLI, types, or the docs
- a feature that is not a new clip
- a new sound, with the delivery you can hear in your head

Questions about how to call `play()` belong on the [docs site](https://bombaclart.humza.website) first. [SUPPORT.md](./SUPPORT.md) lists the other doors.
