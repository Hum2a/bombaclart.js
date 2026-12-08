# Releasing bombaclart.js

Publishing is a GitHub Release. [`.github/workflows/release.yml`](../.github/workflows/release.yml) checks out the tagged commit, installs dependencies, upgrades npm, runs lint, tests, and the typecheck, then runs `npm publish --access public --provenance` in `packages/bombaclart`.

The workflow does not bump the version. It publishes whatever `packages/bombaclart/package.json` says on that commit. Publishing `1.0.0` again fails, because that version is already on the registry.

## What is already true

Checked against the registry on 2026-12-08:

- `bombaclart.js@1.0.0` is the `latest` dist-tag. It was published at `2026-12-08T01:17:58.238Z`. The tarball contains eighteen clips, `classic` through `airhorn`.
- `bombaclart.js@0.0.0-stage` is still installable. It was published a few minutes earlier (`2026-12-08T01:14:50.525Z`) and is not a dist-tag. It is not a supported release. Optional cleanup, from a machine logged in as the package owner: `npm deprecate bombaclart.js@0.0.0-stage "Staging publish. Install bombaclart.js@1.0.0."`
- This repository has no `NPM_TOKEN`, and it should stay that way.
- **Trusted publishing is not configured yet.** A GitHub Release today fails at `npm publish` with an authentication error. The settings below are the ones that make the workflow succeed. npm does not check them when you save the form. A typo only shows up on the next publish.

The twelve clips from `bright` through `storyteller` are on `main` and are not in the 1.0.0 tarball. The next release is how they get onto npm. Ship them by bumping the version. Do not republish 1.0.0.

## One-time npm trusted publisher

You need to be signed in on npm as an owner of `bombaclart.js`. Open the package settings:

<https://www.npmjs.com/package/bombaclart.js/access>

Add a trusted publisher. The form fields, and the only values that match `release.yml`:

| Field                | Value           |
| -------------------- | --------------- |
| Publisher            | GitHub Actions  |
| Organization or user | `Hum2a`         |
| Repository           | `bombaclart.js` |
| Workflow filename    | `release.yml`   |
| Environment name     | _(leave empty)_ |

`npm stage publish` is allowed for every trusted publisher. This workflow does not call it. It calls `npm publish`. On **Allowed actions**, turn on direct **`npm publish`**. Leave `npm dist-tag` off unless you later add a job that retags.

Do not type a path. The filename is `release.yml`, not `.github/workflows/release.yml`. The workflow file has to be on the default branch (`main`) before a release from that workflow can authenticate.

The workflow already has what GitHub must mint:

- `permissions: id-token: write` and `contents: read`
- `runs-on: ubuntu-latest` (a GitHub-hosted runner; self-hosted runners cannot use trusted publishing)
- `npm install -g npm@^11.5.1` before publish (trusted publishing needs npm 11.5.1 or newer; Node 22's bundled npm is too old)
- `registry-url: https://registry.npmjs.org` on `actions/setup-node`
- no `environment:` key on the job, which is why the npm environment name stays empty

`packages/bombaclart/package.json` has `repository.url` set to `git+https://github.com/Hum2a/bombaclart.js.git`. npm requires that field to point at this repository. Do not drop it.

Provenance is attached because the publish runs with `--provenance` on a GitHub-hosted runner. With trusted publishing, npm also records provenance from the OIDC token. Keep the flag.

There is nothing to store in GitHub Actions secrets for publish. If someone adds `NPM_TOKEN`, remove it. The workflow will not read it.

## GitHub settings that have to match

These are repository settings, not files. Exact values:

**Actions access.** Settings → Actions → General.

- Actions permissions: **Allow all actions and reusable workflows**. The workflows use `actions/checkout@v4`, `actions/setup-node@v4`, and `cloudflare/wrangler-action@v3`.
- Workflow permissions: **Read repository contents and packages permissions**. The release job sets `id-token: write` itself. Do not switch this to a token that cannot be overridden, and do not grant write to every workflow by default.
- Leave "Allow GitHub Actions to create and approve pull requests" off unless you want Dependabot or Actions opening and approving their own PRs. Dependabot does not need it to open version-update PRs.

**Private vulnerability reporting.** Settings → Code security and analysis (some accounts label this Advanced Security) → **Private vulnerability reporting: Enabled**. [SECURITY.md](../SECURITY.md) links to the advisory form. Until this is on, that link does not accept reports.

**Social preview.** Settings → General → Social preview → **Upload an image**. Use [`.github/social-preview.png`](../.github/social-preview.png) in this repository (1280×640 PNG). GitHub does not read that file on its own. You have to upload it. Edit the image here if the copy changes, then upload the new file again.

**About.** Settings → General → About, or the gear on the repository home.

- Description: `Thirty bombaclart noises, typed for the browser, Node, and the terminal.`
- Website: `https://bombaclart.humza.website` (already set)
- Topics to add, keeping the ones already there (`javascript`, `meme`, `npm`, `react`, `soundboard`, `typescript`): `audio`, `cli`

**Code owners.** [`.github/CODEOWNERS`](../.github/CODEOWNERS) is `* @Hum2a`. It does nothing until a ruleset says so. Settings → Rules → Rulesets → new ruleset, or the classic branch protection rule for `main`:

- Target branch: `main`
- Require a pull request before merging: on
- Required approvals: `1`
- Require review from Code Owners: on
- Required status checks, once they have run on `main`: `check`, `library (18)`, `library (20)` (the job names from [ci.yml](../.github/workflows/ci.yml))

**Dependabot.** [`.github/dependabot.yml`](../.github/dependabot.yml) requests weekly npm and GitHub Actions updates. Settings → Code security and analysis:

- Dependabot alerts: **Enabled**
- Dependabot security updates: **Enabled**

Create a label named `dependencies` if you want those PRs coloured. The config asks for it. Create `bug`, `enhancement`, and `sound` so the issue forms can apply them. GitHub drops a label from a form if it does not exist.

**Docs deploy secrets**, if [Deploy docs](../.github/workflows/deploy.yml) is failing. The live site is still the eighteen-clip build, so either this workflow has not succeeded since the extra clips landed, or it has not been re-run. Settings → Secrets and variables → Actions:

- `CLOUDFLARE_API_TOKEN` — API token with Workers Scripts:Edit
- `CLOUDFLARE_ACCOUNT_ID` — the account id from the Cloudflare dashboard

Then Actions → Deploy docs → Run workflow, branch `main`. That workflow only deploys. It does not publish npm. Do not put the Cloudflare token in the release workflow.

## Cutting a release

1. On `main`, bump `version` in `packages/bombaclart/package.json`. The twelve unpublished clips want a minor bump (`1.1.0`) if you are only adding ids. A breaking change to `play()` would be `2.0.0`. Do not republish `1.0.0`.
2. Move the notes in [CHANGELOG.md](../CHANGELOG.md) from `Unreleased` to that version, with the date.
3. Update the root README and `packages/bombaclart/README.md` so the "1.0.0" column matches the tarball you are about to publish. After 1.1.0, every current id is in the package.
4. `npm test`, `npm run lint`, `npm run typecheck`, `npm run build -w bombaclart.js`.
5. Merge to `main`.
6. On GitHub: Releases → Draft a new release.
   - Choose a tag. Create `v1.1.0` (or whatever the version is) on `main`. The tag is not what npm reads. The version field is. Keep them the same so the changelog links make sense.
   - There is no `v1.0.0` tag today. The publish of 1.0.0 happened while `a0c30c5` was HEAD (18 clips, `version` already `1.0.0`). Optional, and separate from the next release: tag that commit `v1.0.0` so the old version has a git name. Do not point `v1.0.0` at current `main`. Current `main` has thirty clips.
   - Title: `v1.1.0`
   - Description: the changelog section for that version.
   - Publish the release. That is the `release: types: [published]` event. A draft does not publish to npm.
7. Watch the Release workflow. A green run means the version is on the registry with provenance. Then `npm view bombaclart.js version dist-tags`.

`prepublishOnly` runs `tsup` inside the package, so the tarball contains `dist/` even though the release job does not call `npm run build` itself. The lint and test steps run first, against the source.

If publish fails with `ENEEDAUTH` or "Unable to authenticate", the trusted publisher fields do not match this file. Check the filename, including `.yml`, the empty environment name, and that direct `npm publish` is allowed. All of those fields are case-sensitive.
