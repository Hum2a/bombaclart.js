import { BombaclartError } from "./errors.js";

/** Browser builds never load the Node player. Importing it here would pull in `node:` builtins. */
export function startNodePlayback(): never {
  throw new BombaclartError(
    "No HTMLAudioElement is available in this environment, so the browser build cannot play audio.",
    "NO_PLAYER",
  );
}
