import manifest from "../manifest.json";
import { FILE_URLS } from "./files.js";
import { SOUND_IDS, isSoundId, type SoundId } from "./ids.js";
import { BombaclartError } from "./errors.js";

export type AudioFormat = "mp3" | "ogg";

export interface Sound {
  id: SoundId;
  description: string;
  durationMs: number;
  /** Kokoro voice id used to synthesise the clip. See CREDITS.md. */
  voice: string;
  loudnessLUFS: number;
  truePeakDb: number;
  /** Path inside the published package, e.g. `sounds/classic.mp3`. */
  file: string;
  ogg: string;
  mp3Url: string;
  oggUrl: string;
}

interface ManifestEntry {
  id: string;
  file: string;
  ogg: string;
  durationMs: number;
  description: string;
  voice: string;
  loudnessLUFS: number;
  truePeakDb: number;
}

const rawSounds = manifest.sounds as ManifestEntry[];

function hydrate(id: SoundId): Sound {
  const raw = rawSounds.find((entry) => entry.id === id);
  if (!raw) {
    throw new Error(`manifest.json is missing sound "${id}"`);
  }
  const urls = FILE_URLS[id];
  return Object.freeze({
    id,
    description: raw.description,
    durationMs: raw.durationMs,
    voice: raw.voice,
    loudnessLUFS: raw.loudnessLUFS,
    truePeakDb: raw.truePeakDb,
    file: raw.file,
    ogg: raw.ogg,
    mp3Url: urls.mp3,
    oggUrl: urls.ogg,
  });
}

const ALL: readonly Sound[] = Object.freeze(SOUND_IDS.map(hydrate));
const BY_ID = new Map<SoundId, Sound>(ALL.map((sound) => [sound.id, sound]));

export function list(): readonly Sound[] {
  return ALL;
}

export function get(id: string): Sound {
  if (!isSoundId(id)) {
    throw new BombaclartError(
      `Unknown sound "${id}". Call list() for the ${SOUND_IDS.length} available ids.`,
      "UNKNOWN_SOUND",
    );
  }
  const sound = BY_ID.get(id);
  if (!sound) {
    throw new BombaclartError(`Unknown sound "${id}".`, "UNKNOWN_SOUND");
  }
  return sound;
}

export function random(): Sound {
  const index = Math.floor(Math.random() * ALL.length);
  return ALL[index] ?? ALL[0];
}

export function soundUrl(id: SoundId, format: AudioFormat = "mp3"): string {
  const sound = get(id);
  return format === "ogg" ? sound.oggUrl : sound.mp3Url;
}

export const sounds: { readonly [K in SoundId]: Sound } = Object.freeze(
  Object.fromEntries(ALL.map((sound) => [sound.id, sound])),
) as { readonly [K in SoundId]: Sound };
