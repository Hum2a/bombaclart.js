import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import {
  BombaclartError,
  get,
  isSoundId,
  list,
  play,
  random,
  soundPath,
  soundUrl,
  sounds,
  version,
  SOUND_IDS,
} from "../src/index.js";

describe("catalogue API", () => {
  it("lists every sound once", () => {
    const listed = list();
    expect(listed).toHaveLength(SOUND_IDS.length);
    expect(new Set(listed.map((sound) => sound.id)).size).toBe(SOUND_IDS.length);
    expect(sounds.classic.id).toBe("classic");
    expect(sounds["double-slow"].file).toBe("sounds/double-slow.mp3");
  });

  it("resolves urls and filesystem paths for both formats", () => {
    for (const id of SOUND_IDS) {
      const mp3 = soundPath(id, "mp3");
      const ogg = soundPath(id, "ogg");
      expect(existsSync(mp3)).toBe(true);
      expect(existsSync(ogg)).toBe(true);
      expect(soundUrl(id)).toMatch(/^file:.*\.mp3$/);
      expect(soundUrl(id, "ogg")).toMatch(/\.ogg$/);
    }
  });

  it("rejects unknown ids", () => {
    expect(isSoundId("classic")).toBe(true);
    expect(isSoundId("airhorn-2")).toBe(false);
    expect(() => get("nope")).toThrow(BombaclartError);
    try {
      get("nope");
    } catch (error) {
      expect(error).toBeInstanceOf(BombaclartError);
      expect((error as BombaclartError).code).toBe("UNKNOWN_SOUND");
    }
  });

  it("returns a real clip from random()", () => {
    for (let i = 0; i < 20; i += 1) {
      expect(SOUND_IDS).toContain(random().id);
    }
  });

  it("rejects nonsense playback options before opening a player", async () => {
    await expect(play("classic", { volume: 2 })).rejects.toMatchObject({ code: "INVALID_OPTION" });
    await expect(play("classic", { playbackRate: 0 })).rejects.toMatchObject({ code: "INVALID_OPTION" });
    await expect(play("classic", { loop: 0 })).rejects.toMatchObject({ code: "INVALID_OPTION" });
    await expect(play("" as "classic")).rejects.toMatchObject({ code: "UNKNOWN_SOUND" });
    await expect(play("nope" as "classic")).rejects.toMatchObject({ code: "UNKNOWN_SOUND" });
  });

  it("publishes a version", () => {
    expect(version).toMatch(/^\d+\.\d+\.\d+$/);
  });
});
