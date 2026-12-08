# bombaclart.js docs

Vite + React site for [bombaclart.humza.website](https://bombaclart.humza.website). It imports the library source so the soundboard plays the same files the package ships.

| | |
| --- | --- |
| Production | [bombaclart.humza.website](https://bombaclart.humza.website) |
| workers.dev | [bombaclart.humzab.workers.dev](https://bombaclart.humzab.workers.dev) |
| Worker | `bombaclart`, configured in [`wrangler.jsonc`](./wrangler.jsonc) |

From the repository root:

```bash
npm run docs:dev      # http://localhost:5173
npm run docs:build    # docs/dist
npm run docs:deploy   # wrangler deploy of docs/dist
```

> [!IMPORTANT]
> Run `docs:build` before `docs:deploy`. Deploy uploads whatever is already in `docs/dist`. It does not build.

> [!NOTE]
> `workers_dev` is on and `preview_urls` is off. Pushes to `main` also deploy through [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) once `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are set as repository secrets. A local deploy needs `wrangler login` on an account that can attach `bombaclart.humza.website`. If that login can see more than one account, set `CLOUDFLARE_ACCOUNT_ID` in the shell.

<details>
<summary>What a local deploy does</summary>

1. `docs:build` builds the library, then `tsc -b && vite build` writes `docs/dist`.
2. `wrangler deploy` reads [`wrangler.jsonc`](./wrangler.jsonc) and uploads that directory as Workers static assets.
3. Unknown paths fall through to the single-page app. A clip on the site is a hashed file such as `/assets/classic-….mp3`.

</details>
