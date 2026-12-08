/** @vitest-environment happy-dom */
import { cleanup, renderHook, act, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useBombaclart } from "../src/react.js";

class FakeAudio {
  static instances: FakeAudio[] = [];
  src: string;
  volume = 1;
  playbackRate = 1;
  loop = false;
  preload = "";
  paused = true;
  error = null;
  private listeners = new Map<string, Set<() => void>>();

  constructor(src?: string) {
    this.src = src ?? "";
    FakeAudio.instances.push(this);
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
    this.paused = false;
    return Promise.resolve();
  }

  pause() {
    this.paused = true;
  }
}

describe("useBombaclart", () => {
  const host = globalThis as { window?: { Audio?: unknown }; Audio?: unknown };
  const originalAudio = host.Audio;
  const originalWindowAudio = host.window?.Audio;

  afterEach(() => {
    cleanup();
    FakeAudio.instances = [];
    if (originalAudio) host.Audio = originalAudio;
    else delete host.Audio;
    if (host.window) {
      if (originalWindowAudio) host.window.Audio = originalWindowAudio;
      else delete host.window.Audio;
    }
  });

  it("plays, tracks the active id, and stops on demand", async () => {
    const host = globalThis as { window: { Audio?: unknown }; Audio?: unknown };
    host.Audio = FakeAudio;
    host.window.Audio = FakeAudio;

    const { result } = renderHook(() => useBombaclart({ volume: 0.5 }));
    expect(result.current.sounds).toHaveLength(18);
    expect(result.current.active).toBeNull();

    await act(async () => {
      await result.current.play("claat");
    });
    expect(result.current.active).toBe("claat");
    expect(FakeAudio.instances[0]?.volume).toBe(0.5);
    expect(FakeAudio.instances[0]?.src).toMatch(/claat\.mp3$/);

    act(() => result.current.stop());
    expect(result.current.active).toBeNull();
    expect(FakeAudio.instances[0]?.paused).toBe(true);
  });

  it("clears the active id when the clip ends", async () => {
    const host = globalThis as { window: { Audio?: unknown }; Audio?: unknown };
    host.Audio = FakeAudio;
    host.window.Audio = FakeAudio;
    const { result } = renderHook(() => useBombaclart());
    await act(async () => {
      await result.current.play("question");
    });
    act(() => FakeAudio.instances[0]?.emit("ended"));
    await waitFor(() => expect(result.current.active).toBeNull());
  });

  it("stops a clip that resolves after a newer play, stop, or unmount", async () => {
    const releases: Array<() => void> = [];
    class SlowAudio extends FakeAudio {
      override play() {
        this.paused = false;
        return new Promise<void>((resolve) => {
          releases.push(() => resolve());
        });
      }
    }
    const host = globalThis as { window: { Audio?: unknown }; Audio?: unknown };
    host.Audio = SlowAudio;
    host.window.Audio = SlowAudio;

    const first = renderHook(() => useBombaclart());
    let pending!: Promise<unknown>;
    act(() => {
      pending = first.result.current.play("claat");
    });
    act(() => {
      pending = first.result.current.play("echo");
    });
    await act(async () => {
      releases[0]?.();
      await Promise.resolve();
    });
    expect(SlowAudio.instances[0]?.paused).toBe(true);
    await act(async () => {
      releases[1]?.();
      await pending;
    });
    expect(first.result.current.active).toBe("echo");
    first.unmount();

    const second = renderHook(() => useBombaclart());
    act(() => {
      pending = second.result.current.play("deep");
    });
    act(() => second.result.current.stop());
    await act(async () => {
      releases.at(-1)?.();
      await pending;
    });
    expect(SlowAudio.instances.at(-1)?.paused).toBe(true);
    expect(second.result.current.active).toBeNull();

    const third = renderHook(() => useBombaclart());
    act(() => {
      pending = third.result.current.play("shout");
    });
    third.unmount();
    await act(async () => {
      releases.at(-1)?.();
      await pending;
    });
    expect(SlowAudio.instances.at(-1)?.paused).toBe(true);
  });
});
