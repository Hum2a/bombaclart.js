import { defineConfig } from "tsup";

export default defineConfig([
  {
    entry: { index: "src/index.ts" },
    format: ["esm", "cjs"],
    dts: true,
    sourcemap: true,
    clean: true,
    shims: true,
    splitting: false,
    target: "es2022",
    outDir: "dist",
  },
  {
    entry: { react: "src/react.tsx" },
    format: ["esm", "cjs"],
    dts: true,
    sourcemap: true,
    clean: false,
    shims: true,
    splitting: false,
    target: "es2022",
    external: ["react", "react/jsx-runtime", "react-dom"],
    outDir: "dist",
  },
  {
    entry: { cli: "src/cli.ts" },
    format: ["esm"],
    sourcemap: true,
    clean: false,
    shims: true,
    splitting: false,
    target: "es2022",
    banner: { js: "#!/usr/bin/env node" },
    outDir: "dist",
  },
]);
