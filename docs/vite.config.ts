import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";
import { defineConfig, type Plugin } from "vite";

/** The library's Node player imports `node:` builtins. The browser build never calls it. */
function stubNodePlayer(): Plugin {
  return {
    name: "stub-node-player",
    enforce: "pre",
    resolveId(id) {
      if (id.includes("node-player")) return "\0node-player-stub";
      return null;
    },
    load(id) {
      if (id !== "\0node-player-stub") return null;
      return [
        "export function startNodePlayback() { throw new Error('Node only'); }",
        "export function resolvePlayer() { return null; }",
        "export function buildPlayerInvocation() { throw new Error('Node only'); }",
        "export function commandExists() { return false; }",
        "export function atempoFilters() { return ''; }",
      ].join("\n");
    },
  };
}

const src = fileURLToPath(new URL("./src", import.meta.url));
const packageRoot = fileURLToPath(new URL("../packages/bombaclart", import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss(), stubNodePlayer()],
  resolve: {
    alias: [
      { find: "bombaclart.js/react", replacement: `${packageRoot}/src/react.tsx` },
      { find: /^bombaclart\.js$/, replacement: `${packageRoot}/src/index.ts` },
      { find: "@", replacement: src },
    ],
  },
  server: {
    host: "0.0.0.0",
    fs: { allow: [".."] },
  },
});
