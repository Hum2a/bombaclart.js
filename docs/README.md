# bombaclart.js docs

Vite + React site for [bombaclart.humza.website](https://bombaclart.humza.website). It imports the library source so the soundboard plays the same files the package ships.

From the repository root:

```bash
npm run docs:dev      # http://localhost:5173
npm run docs:build    # docs/dist
npm run docs:deploy   # wrangler deploy of docs/dist
```

Run `docs:build` before `docs:deploy`. Deploy uploads whatever is already in `docs/dist`. `docs:deploy` needs `wrangler login` on a machine that can attach the custom domain `bombaclart.humza.website`.

Pushes to `main` also deploy automatically via `.github/workflows/deploy.yml`, once `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` are set in the repo's GitHub Actions secrets.
