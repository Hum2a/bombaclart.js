import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { list } from "../src/index.js";
import { SOUND_IDS } from "../src/ids.js";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

interface ManifestFile {
  sounds: Array<{
    id: string;
    file: string;
    ogg: string;
    durationMs: number;
    description: string;
  }>;
}

describe("manifest", () => {
  const manifest = JSON.parse(readFileSync(join(root, "manifest.json"), "utf8")) as ManifestFile;

  it("has a unique id for every clip", () => {
    const ids = manifest.sounds.map((sound) => sound.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual([...SOUND_IDS]);
  });

  it("points at mp3 and ogg files that exist", () => {
    expect(manifest.sounds.length).toBe(18);
    for (const sound of manifest.sounds) {
      expect(sound.file).toBe(`sounds/${sound.id}.mp3`);
      expect(sound.ogg).toBe(`sounds/${sound.id}.ogg`);
      expect(existsSync(join(root, sound.file))).toBe(true);
      expect(existsSync(join(root, sound.ogg))).toBe(true);
      expect(sound.durationMs).toBeGreaterThan(0);
      expect(sound.description.trim().length).toBeGreaterThan(0);
    }
  });

  it("matches the runtime catalogue", () => {
    const listed = list();
    expect(listed.map((sound) => sound.id)).toEqual(manifest.sounds.map((sound) => sound.id));
    for (const sound of listed) {
      const raw = manifest.sounds.find((entry) => entry.id === sound.id);
      expect(sound.durationMs).toBe(raw?.durationMs);
      expect(sound.description).toBe(raw?.description);
      expect(sound.file).toBe(raw?.file);
      expect(sound.ogg).toBe(raw?.ogg);
      expect(decodeURIComponent(sound.mp3Url)).toContain(sound.file);
      expect(decodeURIComponent(sound.oggUrl)).toContain(sound.ogg);
    }
  });
});
