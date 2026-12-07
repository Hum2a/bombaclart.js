import { BombaclartError } from "./errors.js";
import { play, type PlayOptions, type Playback } from "./play.js";

export interface ChaosOptions extends PlayOptions {
  /** How many random clips to chain. Defaults to 6. */
  count?: number;
  /** Silence between clips, in milliseconds. Defaults to 90. */
  gapMs?: number;
}

function delay(ms: number, isStopped: () => boolean): Promise<void> {
  const slice = 40;
  return new Promise((resolve) => {
    const step = () => {
      if (isStopped() || ms <= 0) {
        resolve();
        return;
      }
      const wait = Math.min(slice, ms);
      ms -= wait;
      setTimeout(step, wait);
    };
    step();
  });
}

/**
 * Play a short run of random clips. `stop()` ends the sequence.
 * The returned id is the first clip. Tasteful default: six clips, tiny gaps.
 */
export async function chaos(options: ChaosOptions = {}): Promise<Playback> {
  const count = options.count ?? 6;
  if (!(count === Number.POSITIVE_INFINITY || (Number.isInteger(count) && count >= 1))) {
    throw new BombaclartError("chaos count must be a positive integer.", "INVALID_OPTION");
  }
  const gapMs = options.gapMs ?? 90;
  if (!Number.isFinite(gapMs) || gapMs < 0 || gapMs > 10_000) {
    throw new BombaclartError("gapMs must be a finite number from 0 to 10000.", "INVALID_OPTION");
  }

  const { count: _count, gapMs: _gap, loop: _loop, ...playOptions } = options;
  let stopped = false;
  let current: Playback | undefined;

  const first = await play({ ...playOptions, loop: false });
  current = first;
  if (stopped) first.stop();

  let resolveFinished!: () => void;
  const finished = new Promise<void>((resolve) => {
    resolveFinished = resolve;
  });

  void (async () => {
    try {
      await first.finished;
      for (let index = 1; index < count; index += 1) {
        if (stopped) break;
        if (gapMs > 0) await delay(gapMs, () => stopped);
        if (stopped) break;
        current = await play({ ...playOptions, loop: false });
        if (stopped) {
          current.stop();
          break;
        }
        await current.finished;
      }
    } catch {
      stopped = true;
    } finally {
      resolveFinished();
    }
  })();

  const stop = () => {
    stopped = true;
    current?.stop();
  };

  if (options.signal) {
    if (options.signal.aborted) stop();
    else options.signal.addEventListener("abort", stop, { once: true });
  }

  return {
    id: first.id,
    element: first.element,
    finished,
    stop,
  };
}
