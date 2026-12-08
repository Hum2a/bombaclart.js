import { EventEmitter } from "node:events";
import { describe, expect, it } from "vitest";
import type { ChildProcess } from "node:child_process";
import { get } from "../src/catalog.js";
import { normalizeOptions } from "../src/options.js";
import {
  atempoFilters,
  buildPlayerInvocation,
  resolvePlayer,
  startNodePlayback,
  type SpawnLike,
} from "../src/node-player.js";

function fakeChild(closeWith: number | null, autoClose = true): ChildProcess {
  const child = new EventEmitter() as ChildProcess & { killed: boolean; exitCode: number | null };
  child.killed = false;
  child.exitCode = null;
  child.kill = () => {
    child.killed = true;
    queueMicrotask(() => child.emit("close", closeWith, "SIGTERM"));
    return true;
  };
  if (autoClose) queueMicrotask(() => child.emit("close", closeWith, closeWith === null ? "SIGTERM" : null));
  return child;
}

describe("OS player selection", () => {
  it("prefers afplay, powershell, then ffplay", () => {
    const exists = (command: string) => ["afplay", "powershell", "ffplay", "aplay"].includes(command);
    expect(resolvePlayer("darwin", exists)).toBe("afplay");
    expect(resolvePlayer("darwin", exists, "ogg")).toBe("ffplay");
    expect(resolvePlayer("darwin", (command) => command === "afplay", "ogg")).toBeNull();
    expect(resolvePlayer("win32", exists)).toBe("powershell");
    expect(resolvePlayer("win32", exists, "ogg")).toBe("ffplay");
    expect(resolvePlayer("linux", exists)).toBe("ffplay");
    expect(resolvePlayer("linux", () => false)).toBeNull();
  });

  it("falls through the linux players in order", () => {
    expect(resolvePlayer("linux", (command) => command === "mpg123")).toBe("mpg123");
    expect(resolvePlayer("linux", (command) => command === "mpg123", "ogg")).toBeNull();
    expect(resolvePlayer("linux", (command) => command === "paplay" || command === "aplay")).toBe("paplay");
    expect(resolvePlayer("linux", (command) => command === "aplay")).toBeNull();
  });

  it("treats loop: false as a single play", () => {
    expect(normalizeOptions({ loop: false }).loop).toBe(1);
  });

  it("builds player arguments", () => {
    const afplay = buildPlayerInvocation("afplay", "/tmp/classic.mp3", {
      volume: 0.5,
      playbackRate: 1.25,
      durationMs: 800,
    });
    expect(afplay).toEqual({
      command: "afplay",
      args: ["-v", "0.5", "-r", "1.25", "/tmp/classic.mp3"],
    });

    const ffplay = buildPlayerInvocation("ffplay", "/tmp/classic.mp3", {
      volume: 1,
      playbackRate: 4,
      durationMs: 800,
    });
    expect(ffplay.args).toContain("volume=1,atempo=2,atempo=2");
    expect(atempoFilters(0.25)).toBe("atempo=0.5,atempo=0.5");

    const powershell = buildPlayerInvocation("powershell", "C:\\clips\\classic.mp3", {
      volume: 0.2,
      playbackRate: 1,
      durationMs: 1000,
    });
    expect(powershell.args.at(-1)).toContain("$p.Volume = 0.2");
    expect(powershell.args.at(-1)).toContain("C:\\clips\\classic.mp3");
  });
});

describe("node playback", () => {
  const sound = get("classic");
  const options = normalizeOptions({ volume: 0.4, loop: 2 });

  it("spawns once per loop and resolves when the player exits", async () => {
    const calls: string[][] = [];
    const spawnImpl: SpawnLike = (command, args) => {
      calls.push([command, ...args]);
      return fakeChild(0);
    };
    const playback = startNodePlayback({
      sound,
      url: sound.mp3Url,
      options,
      player: "afplay",
      spawnImpl,
    });
    await playback.finished;
    expect(calls).toHaveLength(2);
    expect(calls[0]?.[0]).toBe("afplay");
    expect(calls[0]).toContain("-v");
    expect(calls[0]).toContain("0.4");
  });

  it("stop() kills the child and resolves", async () => {
    let child: ChildProcess | undefined;
    const spawnImpl: SpawnLike = () => {
      child = fakeChild(0, false);
      return child;
    };
    const playback = startNodePlayback({
      sound,
      url: sound.mp3Url,
      options: normalizeOptions({ loop: true }),
      player: "ffplay",
      spawnImpl,
    });
    playback.stop();
    playback.stop();
    await playback.finished;
    expect(child?.killed).toBe(true);
  });

  it("rejects when the player exits with an error", async () => {
    const playback = startNodePlayback({
      sound,
      url: sound.mp3Url,
      options: normalizeOptions({}),
      player: "mpg123",
      spawnImpl: () => fakeChild(1),
    });
    await expect(playback.finished).rejects.toMatchObject({ code: "PLAYBACK_FAILED" });
  });

  it("rejects when the player emits an error or closes without a status", async () => {
    const missing = startNodePlayback({
      sound,
      url: sound.mp3Url,
      options: normalizeOptions({}),
      player: "ffplay",
      spawnImpl: () => {
        const child = fakeChild(null, false);
        queueMicrotask(() => child.emit("error", new Error("spawn ENOENT")));
        return child;
      },
    });
    await expect(missing.finished).rejects.toMatchObject({ code: "PLAYBACK_FAILED" });

    const killed = startNodePlayback({
      sound,
      url: sound.mp3Url,
      options: normalizeOptions({}),
      player: "ffplay",
      spawnImpl: () => fakeChild(null),
    });
    await expect(killed.finished).rejects.toThrow(/signal SIGTERM/);
  });

  it("throws when no player exists", () => {
    expect(() =>
      startNodePlayback({
        sound,
        url: sound.mp3Url,
        options: normalizeOptions({}),
        player: null,
      }),
    ).toThrow(/No supported audio player/);
  });
});
