import { afterEach, describe, expect, it } from "vitest";
import { play } from "../src/play.js";

interface FakeAudio {
  src: string;
  volume: number;
  playbackRate: number;
  loop: boolean;
  preload: string;
  currentTime: number;
  error: { code: number } | null;
  playCount: number;
  paused: boolean;
  addEventListener: (type: string, listener: () => void) => void;
  emit: (type: string) => void;
  play: () => Promise<void>;
  pause: () => void;
}

function installAudio(playImpl?: () => Promise<void>) {
  const instances: FakeAudio[] = [];
  class FakeAudioElement implements FakeAudio {
    src: string;
    volume = 1;
    playbackRate = 1;
    loop = false;
    preload = "";
    currentTime = 0;
    error: { code: number } | null = null;
    paused = true;
    playCount = 0;
    private listeners = new Map<string, Set<() => void>>();

    constructor(src?: string) {
      this.src = src ?? "";
      instances.push(this);
    }

    addEventListener(type: string, listener: () => void) {
      const set = this.listeners.get(type) ?? new Set<() => void>();
      set.add(listener);
      this.listeners.set(type, set);
    }

    emit(type: string) {
      for (const listener of this.listeners.get(type) ?? []) listener();
    }

    play() {
      if (playImpl) return playImpl();
      this.playCount += 1;
      this.paused = false;
      return Promise.resolve();
    }

    pause() {
      this.paused = true;
    }
  }

  const host = globalThis as { window?: unknown; Audio?: unknown };
  const previous = { window: host.window, Audio: host.Audio };
  host.window = { Audio: FakeAudioElement };
  host.Audio = FakeAudioElement;
  return {
    instances,
    restore() {
      host.window = previous.window;
      host.Audio = previous.Audio;
    },
  };
}

describe("browser playback", () => {
  let restore = () => {};
  afterEach(() => restore());

  it("starts an HTMLAudioElement and replays for a numeric loop", async () => {
    const audio = installAudio();
    restore = audio.restore;
    const playback = await play("whisper", { volume: 0.3, playbackRate: 1.5, loop: 2 });
    const element = audio.instances[0];
    expect(element?.src).toMatch(/whisper\.mp3$/);
    expect(element?.volume).toBe(0.3);
    expect(element?.playbackRate).toBe(1.5);
    expect(element?.playCount).toBe(1);
    expect(playback.element).toBe(element);

    element?.emit("ended");
    await Promise.resolve();
    expect(element?.playCount).toBe(2);
    element?.emit("ended");
    await playback.finished;
  });

  it("stop() resolves finished", async () => {
    const audio = installAudio();
    restore = audio.restore;
    const playback = await play({ format: "ogg" });
    expect(audio.instances[0]?.src).toMatch(/\.ogg$/);
    playback.stop();
    await playback.finished;
    expect(audio.instances[0]?.paused).toBe(true);
  });

  it("does not start an already-aborted signal", async () => {
    const audio = installAudio();
    restore = audio.restore;
    const controller = new AbortController();
    controller.abort();
    const playback = await play("classic", { signal: controller.signal });
    expect(audio.instances[0]?.playCount).toBe(0);
    await playback.finished;
  });

  it("resolves when playback is stopped while play() is still pending", async () => {
    let rejectPlay: (error: Error) => void = () => {};
    const audio = installAudio(
      () =>
        new Promise<void>((_resolve, reject) => {
          rejectPlay = reject;
        }),
    );
    restore = audio.restore;
    const controller = new AbortController();
    const pending = play("classic", { signal: controller.signal });
    controller.abort();
    rejectPlay(new DOMException("The operation was aborted.", "AbortError"));
    const playback = await pending;
    expect(playback.id).toBe("classic");
    expect(audio.instances[0]?.paused).toBe(true);
    await playback.finished;
  });

  it("surfaces a blocked play() call", async () => {
    const audio = installAudio(() => Promise.reject(new Error("not allowed")));
    restore = audio.restore;
    await expect(play("classic")).rejects.toMatchObject({ code: "PLAYBACK_FAILED" });
  });
});
