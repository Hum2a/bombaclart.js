import { BombaclartError } from "./errors.js";
import type { AudioFormat } from "./catalog.js";

export interface PlayOptions {
  /** Linear gain from 0 to 1. Defaults to 1. */
  volume?: number;
  /** Playback speed. 1 is original. Clamped by the host player when it cannot honour the value. Range 0.25–4. */
  playbackRate?: number;
  /** `true` repeats until `stop()`. A number plays that many times. `false` plays once. Defaults to 1. */
  loop?: boolean | number;
  /** Which encoded file to open. Defaults to mp3, which every supported player can read. */
  format?: AudioFormat;
  /** Aborts playback the same way as `stop()`. */
  signal?: AbortSignal;
}

export interface NormalizedPlayOptions {
  volume: number;
  playbackRate: number;
  loop: number | true;
  format: AudioFormat;
  signal?: AbortSignal;
}

export function normalizeOptions(options: PlayOptions | undefined): NormalizedPlayOptions {
  const volume = options?.volume ?? 1;
  const playbackRate = options?.playbackRate ?? 1;
  if (!Number.isFinite(volume) || volume < 0 || volume > 1) {
    throw new BombaclartError("volume must be a finite number from 0 to 1.", "INVALID_OPTION");
  }
  if (!Number.isFinite(playbackRate) || playbackRate < 0.25 || playbackRate > 4) {
    throw new BombaclartError("playbackRate must be a finite number from 0.25 to 4.", "INVALID_OPTION");
  }

  let loop: number | true = 1;
  if (options?.loop === true) {
    loop = true;
  } else if (options?.loop === false || options?.loop == null) {
    loop = 1;
  } else if (typeof options.loop === "number") {
    if (!Number.isInteger(options.loop) || options.loop < 1) {
      throw new BombaclartError("loop must be true, false, or a positive integer.", "INVALID_OPTION");
    }
    loop = options.loop;
  } else {
    throw new BombaclartError("loop must be true, false, or a positive integer.", "INVALID_OPTION");
  }

  const format = options?.format ?? "mp3";
  if (format !== "mp3" && format !== "ogg") {
    throw new BombaclartError('format must be "mp3" or "ogg".', "INVALID_OPTION");
  }

  return { volume, playbackRate, loop, format, signal: options?.signal };
}
