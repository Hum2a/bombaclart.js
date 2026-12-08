import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Playback } from "../src/types.js";

const { play } = vi.hoisted(() => ({ play: vi.fn() }));

vi.mock("../src/play.js", () => ({ play }));

import { chaos } from "../src/chaos.js";

function deferred() {
  let resolve: () => void = () => {};
  const finished = new Promise<void>((settle) => {
    resolve = settle;
  });
  const stop = vi.fn(() => resolve());
  const playback: Playback = { id: "echo", stop, finished };
  return { playback, resolve, stop };
}

describe("chaos", () => {
  beforeEach(() => {
    play.mockReset();
  });

  it("chains the requested number of clips", async () => {
    play.mockImplementation(async () => ({
      id: "ras",
      stop: () => {},
      finished: Promise.resolve(),
    }));
    const playback = await chaos({ count: 3, gapMs: 0, volume: 0.2 });
    await playback.finished;
    expect(play).toHaveBeenCalledTimes(3);
    expect(play).toHaveBeenCalledWith(expect.objectContaining({ volume: 0.2, loop: false }));
    expect(playback.id).toBe("ras");
  });

  it("stop() ends the sequence", async () => {
    const first = deferred();
    play.mockImplementationOnce(async () => first.playback);
    play.mockImplementation(async () => ({
      id: "deep",
      stop: () => {},
      finished: Promise.resolve(),
    }));
    const playback = await chaos({ count: 5, gapMs: 0 });
    playback.stop();
    first.resolve();
    await playback.finished;
    expect(first.stop).toHaveBeenCalled();
    expect(play).toHaveBeenCalledTimes(1);
  });

  it("rejects a nonsense count", async () => {
    await expect(chaos({ count: 0 })).rejects.toMatchObject({ code: "INVALID_OPTION" });
  });

  it("stop() during the gap does not start another clip", async () => {
    vi.useFakeTimers();
    play.mockImplementation(async () => ({
      id: "echo",
      stop: () => {},
      finished: Promise.resolve(),
    }));
    const playback = await chaos({ count: 4, gapMs: 200 });
    playback.stop();
    await vi.runAllTimersAsync();
    await playback.finished;
    expect(play).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it("aborting the signal stops the run", async () => {
    vi.useFakeTimers();
    const controller = new AbortController();
    play.mockImplementation(async () => ({
      id: "echo",
      stop: () => {},
      finished: Promise.resolve(),
    }));
    const playback = await chaos({ count: 3, gapMs: 500, signal: controller.signal });
    controller.abort();
    await vi.runAllTimersAsync();
    await playback.finished;
    expect(play).toHaveBeenCalledTimes(1);
    vi.useRealTimers();
  });

  it("rejects finished when a later clip fails", async () => {
    play.mockImplementationOnce(async () => ({
      id: "echo",
      stop: () => {},
      finished: Promise.resolve(),
    }));
    play.mockImplementationOnce(async () => {
      throw new Error("nope");
    });
    const playback = await chaos({ count: 2, gapMs: 0 });
    await expect(playback.finished).rejects.toThrow("nope");
  });
});
