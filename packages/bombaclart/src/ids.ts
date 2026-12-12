/** Stable ids. Kept as a const tuple so call sites get a literal union. The manifest test fails if this list drifts from `manifest.json`. */
export const SOUND_IDS = [
  "classic",
  "classic-uk",
  "casual",
  "hype",
  "mate",
  "claat",
  "question",
  "disbelief",
  "long",
  "shout",
  "whisper",
  "double",
  "double-slow",
  "ras",
  "deep",
  "chipmunk",
  "echo",
  "airhorn",
  "bright",
  "soft",
  "stern",
  "melodic",
  "smooth",
  "calm",
  "gravelly",
  "cheeky",
  "posh",
  "soft-uk",
  "proper",
  "storyteller",
  "wallahi",
] as const;

export type SoundId = (typeof SOUND_IDS)[number];

const ID_SET: ReadonlySet<string> = new Set(SOUND_IDS);

export function isSoundId(value: string): value is SoundId {
  return ID_SET.has(value);
}
