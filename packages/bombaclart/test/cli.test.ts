import { describe, expect, it, vi } from "vitest";
import { main, parseArgs } from "../src/cli.js";
import type { Playback } from "../src/types.js";

function playback(id: Playback["id"]): Playback {
  return { id, stop: vi.fn(), finished: Promise.resolve() };
}

describe("parseArgs", () => {
  it("reads the documented flags", () => {
    expect(
      parseArgs(["classic", "--volume", "0.25", "--loop", "3", "--rate", "1.5", "--format", "ogg"]),
    ).toMatchObject({
      sound: "classic",
      volume: 0.25,
      loop: 3,
      rate: 1.5,
      format: "ogg",
    });
    expect(parseArgs(["--chaos", "--loop", "inf"])).toMatchObject({ chaos: true, loop: true });
    expect(parseArgs(["--list"])).toMatchObject({ list: true });
    expect(parseArgs(["--random"])).toMatchObject({ random: true });
  });

  it("rejects unknown sounds, flags, and contradictions", () => {
    expect(parseArgs(["nope"])).toEqual({ error: 'Unknown sound "nope". Try --list.' });
    expect(parseArgs(["--volume"])).toMatchObject({ error: expect.stringContaining("Missing value") });
    expect(parseArgs(["--volume", "2"])).toMatchObject({ error: expect.stringContaining("--volume") });
    expect(parseArgs(["--loop", "0"])).toMatchObject({ error: expect.stringContaining("--loop") });
    expect(parseArgs(["--nope"])).toMatchObject({ error: expect.stringContaining("Unknown option") });
    expect(parseArgs(["classic", "--random"])).toMatchObject({ error: expect.stringContaining("not both") });
    expect(parseArgs(["classic", "--chaos"])).toMatchObject({ error: expect.stringContaining("--chaos") });
  });
});

describe("main", () => {
  it("lists clips without playing", async () => {
    const play = vi.fn();
    let output = "";
    const code = await main(["--list"], {
      play,
      stdout: (chunk) => {
        output += chunk;
      },
    });
    expect(code).toBe(0);
    expect(play).not.toHaveBeenCalled();
    expect(output).toContain("classic");
    expect(output).toContain("airhorn");
    expect(output).toContain("The standard bombaclart");
  });

  it("prints help and version", async () => {
    let output = "";
    expect(
      await main(["--help"], {
        stdout: (chunk) => {
          output += chunk;
        },
      }),
    ).toBe(0);
    expect(output).toContain("npx bombaclart.js");
    output = "";
    expect(
      await main(["--version"], {
        stdout: (chunk) => {
          output += chunk;
        },
      }),
    ).toBe(0);
    expect(output.trim()).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("plays a named clip with options", async () => {
    const play = vi.fn(async () => playback("shout"));
    let output = "";
    const code = await main(["shout", "--volume", "0.5", "--loop", "2"], {
      play,
      stdout: (chunk) => {
        output += chunk;
      },
    });
    expect(code).toBe(0);
    expect(output.trim()).toBe("shout");
    expect(play).toHaveBeenCalledWith("shout", {
      volume: 0.5,
      playbackRate: undefined,
      loop: 2,
      format: undefined,
    });
  });

  it("plays a random clip when no sound is given", async () => {
    const play = vi.fn(async () => playback("mate"));
    const code = await main([], { play, stdout: () => {} });
    expect(code).toBe(0);
    expect(play).toHaveBeenCalledWith({
      volume: undefined,
      playbackRate: undefined,
      loop: undefined,
      format: undefined,
    });
  });

  it("runs chaos with the loop count", async () => {
    const chaos = vi.fn(async () => playback("hype"));
    const play = vi.fn();
    const code = await main(["--chaos", "--loop", "4", "--volume", "0.8"], {
      play,
      chaos,
      stdout: () => {},
    });
    expect(code).toBe(0);
    expect(play).not.toHaveBeenCalled();
    expect(chaos).toHaveBeenCalledWith(expect.objectContaining({ count: 4, volume: 0.8, loop: false }));
  });

  it("returns 1 for a bad argument and a player failure", async () => {
    let error = "";
    expect(
      await main(["nope"], {
        stderr: (chunk) => {
          error += chunk;
        },
      }),
    ).toBe(1);
    expect(error).toContain("Unknown sound");

    const play = vi.fn(async () => Promise.reject(new Error("no speakers")));
    error = "";
    expect(
      await main(["classic"], {
        play,
        stderr: (chunk) => {
          error += chunk;
        },
      }),
    ).toBe(1);
    expect(error).toContain("no speakers");
  });
});
