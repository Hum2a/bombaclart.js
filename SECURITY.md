# Security policy

bombaclart.js plays short audio files from a typed list. It does not take accounts, payments, or remote audio URLs from callers. The realistic problems are a swapped-in audio file, a CLI or player argument that breaks out of the intended command, or a path that reads something other than `sounds/`.

## Supported versions

| Version     | Supported                                                 |
| ----------- | --------------------------------------------------------- |
| 1.0.0       | Yes                                                       |
| 0.0.0-stage | No. An early publish the same morning. `latest` is 1.0.0. |

Versions in this repository that are not on npm yet (the twelve clips after `airhorn`) are supported as source on `main`. They are not a published release.

## Reporting a vulnerability

Please use GitHub private vulnerability reporting:

<https://github.com/Hum2a/bombaclart.js/security/advisories/new>

That form goes to @Hum2a. Do not open a public issue, and do not post a proof of concept on the docs site.

If private reporting is not enabled on the repository yet, mention that in the advisory form once it is, or open an issue titled `security` that says you have a report and does not include the details. The maintainer should turn the feature on. The setting is listed in the releasing notes.

Include:

- the version (`bombaclart.js` version, or the commit)
- the runtime (browser, Node and OS, or the CLI)
- what an attacker can do, and what they already need
- whether the published npm tarball is affected, or only `main`

You should hear back within 7 days. A fix for a supported version is a release, not a silent commit, when the issue is in the published package. You will be credited in the advisory if you want to be.

There is no bug bounty.
