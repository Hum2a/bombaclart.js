import { soundUrl, type AudioFormat } from "./catalog.js";
import { fileUrlToPath } from "./files.js";
import type { SoundId } from "./ids.js";

export { SOUND_IDS, isSoundId, type SoundId } from "./ids.js";
export { BombaclartError, type BombaclartErrorCode } from "./errors.js";
export { list, get, random, sounds, soundUrl, type Sound, type AudioFormat } from "./catalog.js";
export { play, type PlayOptions, type Playback } from "./play.js";
export { chaos, type ChaosOptions } from "./chaos.js";
export { bombaclartOnError, type OnErrorOptions } from "./on-error.js";
export { version } from "./version.js";

/** Filesystem path in Node (`file:` URLs), or the URL itself in the browser. */
export function soundPath(id: SoundId, format: AudioFormat = "mp3"): string {
  return fileUrlToPath(soundUrl(id, format));
}
