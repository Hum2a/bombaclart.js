import type { SoundId } from "./ids.js";

export interface Playback {
  /** The clip that is playing. For `chaos()`, this is the first clip in the sequence. */
  readonly id: SoundId;
  /** Stop now. Safe to call more than once. Resolves `finished`. */
  stop: () => void;
  /** Resolves when playback ends or is stopped. Rejects if the player fails. */
  readonly finished: Promise<void>;
  /** Present in browsers. Useful for visualisers. Absent under Node. */
  readonly element?: HTMLAudioElement;
}
