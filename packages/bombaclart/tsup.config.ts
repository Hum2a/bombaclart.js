import { fileURLToPath } from "node:url";
import { defineConfig, type Options } from "tsup";

const browserPlayer = fileURLToPath(new URL("./src/node-player.browser.ts", import.meta.url));

const stubNodePlayer = {
  name: "stub-node-player",
  setup(build: { onResolve: (options: { filter: RegExp }, callback: () => { path: string }) => void }) {
    build.onResolve({ filter: /node-player\.js$/ }, () => ({ path: browserPlayer }));
  },
};

const shared: Options = {
  format: ["esm", "cjs"],
  sourcemap: true,
  clean: false,
  shims: true,
  splitting: false,
  target: "es2022",
  outDir: "dist",
};

export default defineConfig([
  {
    ...shared,
    entry: { index: "src/index.ts" },
    format: ["esm", "cjs"],
    dts: true,
    clean: true,
  },
  {
    ...shared,
    entry: { react: "src/react.tsx" },
    dts: true,
    external: ["react", "react/jsx-runtime", "react-dom"],
  },
  {
    ...shared,
    entry: { cli: "src/cli.ts" },
    format: ["esm"],
    banner: { js: "#!/usr/bin/env node" },
  },
  {
    ...shared,
    entry: { "index.browser": "src/index.ts" },
    esbuildPlugins: [stubNodePlayer],
  },
  {
    ...shared,
    entry: { "react.browser": "src/react.tsx" },
    external: ["react", "react/jsx-runtime", "react-dom"],
    esbuildPlugins: [stubNodePlayer],
  },
]);
