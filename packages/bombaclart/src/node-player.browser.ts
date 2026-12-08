import { BombaclartError } from "./errors.js";

/** Browser builds never load the Node player. Importing it here would pull in `node:` builtins. */
export function startNodePlayback(): never {
  throw new BombaclartError("This build plays through the browser audio element.", "NO_PLAYER");
}
