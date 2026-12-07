# bombaclart.js docs

Vite + React site for [bombaclart.humza.website](https://bombaclart.humza.website). It imports the library source so the soundboard plays the same files the package ships.

From the repository root:

```bash
npm run docs:dev      # http://localhost:5173
npm run docs:build    # docs/dist
npm run docs:deploy   # wrangler deploy
```

`docs:deploy` needs `wrangler login` on a machine that can attach the custom domain `bombaclart.humza.website`. This repository does not deploy from CI.
