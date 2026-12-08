import { BombaclartError } from "./errors.js";
import type { Sound } from "./catalog.js";
import type { SoundId } from "./ids.js";
import type { NormalizedPlayOptions } from "./options.js";
import type { Playback } from "./types.js";

interface BrowserPlaybackInput {
  sound: Sound;
  url: string;
  options: NormalizedPlayOptions;
}

function audioConstructor(): typeof Audio {
  const host = globalThis as { Audio?: typeof Audio; window?: { Audio?: typeof Audio } };
  const ctor = host.window?.Audio ?? host.Audio;
  if (typeof ctor !== "function") {
    throw new BombaclartError("This environment has no HTMLAudioElement.", "PLAYBACK_FAILED");
  }
  return ctor;
}

export function isBrowser(): boolean {
  const host = globalThis as { window?: unknown; Audio?: unknown };
  const audio = (host.window as { Audio?: unknown } | undefined)?.Audio ?? host.Audio;
  return typeof host.window !== "undefined" && typeof audio === "function";
}

export function startBrowserPlayback(input: BrowserPlaybackInput): Promise<Playback> {
  const { sound, url, options } = input;
  const AudioCtor = audioConstructor();
  const audio = new AudioCtor(url);
  audio.preload = "auto";
  audio.volume = options.volume;
  audio.playbackRate = options.playbackRate;
  audio.loop = options.loop === true;

  let stopped = false;
  let settled = false;
  let remaining = options.loop === true ? Number.POSITIVE_INFINITY : options.loop;
  let resolveFinished!: () => void;
  let rejectFinished!: (error: Error) => void;

  const finished = new Promise<void>((resolve, reject) => {
    resolveFinished = resolve;
    rejectFinished = reject;
  });
  void finished.catch(() => undefined);

  const resolveOnce = () => {
    if (settled) return;
    settled = true;
    resolveFinished();
  };
  const rejectOnce = (error: unknown) => {
    if (settled) return;
    settled = true;
    const wrapped =
      error instanceof BombaclartError
        ? error
        : new BombaclartError(
            error instanceof Error ? error.message : "Audio failed to play.",
            "PLAYBACK_FAILED",
          );
    rejectFinished(wrapped);
  };

  const stop = () => {
    if (stopped) return;
    stopped = true;
    audio.pause();
    resolveOnce();
  };

  audio.addEventListener("error", () => {
    const mediaError = audio.error;
    rejectOnce(
      new BombaclartError(
        mediaError ? `Audio element error (code ${mediaError.code}).` : "Audio element error.",
        "PLAYBACK_FAILED",
      ),
    );
  });

  audio.addEventListener("ended", () => {
    if (stopped || audio.loop) {
      resolveOnce();
      return;
    }
    remaining -= 1;
    if (remaining <= 0) {
      resolveOnce();
      return;
    }
    audio.currentTime = 0;
    void audio.play().catch(rejectOnce);
  });

  const handle = (): Playback => ({
    id: sound.id as SoundId,
    stop,
    finished,
    element: audio,
  });

  if (options.signal) {
    if (options.signal.aborted) {
      stop();
      return Promise.resolve(handle());
    }
    options.signal.addEventListener("abort", stop, { once: true });
  }

  return audio.play().then(
    () => handle(),
    (error: unknown) => {
      if (stopped) return handle();
      rejectOnce(error);
      throw error instanceof BombaclartError
        ? error
        : new BombaclartError(
            error instanceof Error ? error.message : "Playback was blocked.",
            "PLAYBACK_FAILED",
          );
    },
  );
}
