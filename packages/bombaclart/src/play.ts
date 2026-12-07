import { get, random, soundUrl, type AudioFormat } from "./catalog.js";
import type { SoundId } from "./ids.js";
import { isBrowser, startBrowserPlayback } from "./browser.js";
import { normalizeOptions, type PlayOptions } from "./options.js";
import type { Playback } from "./types.js";

export type { PlayOptions } from "./options.js";
export type { Playback } from "./types.js";

function isOptions(value: SoundId | PlayOptions | undefined): value is PlayOptions | undefined {
  return typeof value !== "string";
}

/**
 * Play a clip.
 *
 * Omit the id (or pass options only) to play a random one.
 * Resolves once playback has started, with a handle whose `finished` promise
 * settles when the clip ends or `stop()` is called.
 */
export async function play(id: SoundId, options?: PlayOptions): Promise<Playback>;
export async function play(options?: PlayOptions): Promise<Playback>;
export async function play(
  idOrOptions?: SoundId | PlayOptions,
  maybeOptions?: PlayOptions,
): Promise<Playback> {
  const id = isOptions(idOrOptions) ? undefined : idOrOptions;
  const options = isOptions(idOrOptions) ? idOrOptions : maybeOptions;
  const sound = id ? get(id) : random();
  const normalized = normalizeOptions(options);
  const format: AudioFormat = normalized.format;
  const url = soundUrl(sound.id, format);

  if (isBrowser()) {
    return startBrowserPlayback({ sound, url, options: normalized });
  }

  const { startNodePlayback } = await import("./node-player.js");
  return startNodePlayback({ sound, url, options: normalized });
}
