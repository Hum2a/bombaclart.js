import { isBrowser } from "./browser.js";
import { play } from "./play.js";
import type { SoundId } from "./ids.js";

export interface OnErrorOptions {
  /** Clip to play. Defaults to `disbelief`. */
  sound?: SoundId;
  volume?: number;
}

interface ProcessHost {
  on: (event: string, listener: (...args: unknown[]) => void) => void;
  off: (event: string, listener: (...args: unknown[]) => void) => void;
  exit: (code: number) => void;
}

function nodeProcess(): ProcessHost | undefined {
  const host = globalThis as { process?: ProcessHost };
  return host.process;
}

/**
 * Play a clip the next time something blows up.
 *
 * In the browser, listens for `error` and `unhandledrejection`.
 * In Node, listens for `uncaughtException` and `unhandledRejection`, plays the
 * clip, then exits with status 1 so the process still fails.
 *
 * Returns an unsubscribe function. Only the first event plays a sound.
 */
export function bombaclartOnError(options: OnErrorOptions = {}): () => void {
  const sound = options.sound ?? "disbelief";
  const volume = options.volume ?? 1;
  let handled = false;

  const playOnce = () => {
    if (handled) return;
    handled = true;
    return play(sound, { volume }).catch(() => undefined);
  };

  if (isBrowser()) {
    const onError = () => {
      void playOnce();
    };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onError);
    return () => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onError);
    };
  }

  const proc = nodeProcess();
  if (!proc) return () => {};

  const onUncaught = (error: unknown) => {
    console.error(error);
    void Promise.resolve(playOnce())
      .then((playback) => playback?.finished)
      .catch(() => undefined)
      .finally(() => proc.exit(1));
  };
  const onRejection = (error: unknown) => {
    console.error(error);
    void Promise.resolve(playOnce())
      .then((playback) => playback?.finished)
      .catch(() => undefined)
      .finally(() => proc.exit(1));
  };

  proc.on("uncaughtException", onUncaught);
  proc.on("unhandledRejection", onRejection);
  return () => {
    proc.off("uncaughtException", onUncaught);
    proc.off("unhandledRejection", onRejection);
  };
}
