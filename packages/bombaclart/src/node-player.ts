import { spawn, spawnSync, type ChildProcess } from "node:child_process";
import { BombaclartError } from "./errors.js";
import { fileUrlToPath } from "./files.js";
import type { Sound } from "./catalog.js";
import type { NormalizedPlayOptions } from "./options.js";
import type { Playback } from "./types.js";

export type SpawnLike = (
  command: string,
  args: readonly string[],
  options: { stdio: "ignore"; windowsHide: boolean },
) => ChildProcess;

export interface PlayerInvocation {
  command: string;
  args: string[];
}

/** aplay only decodes WAV, and mpg123 only decodes MPEG audio, so neither is a general fallback. */

export function commandExists(command: string, platform: NodeJS.Platform = process.platform): boolean {
  const checker = platform === "win32" ? "where" : "which";
  try {
    const result = spawnSync(checker, [command], { stdio: "ignore" });
    return result.status === 0;
  } catch {
    return false;
  }
}

/** Preferred OS player for this platform, or null when nothing we know about is installed. */
export function resolvePlayer(
  platform: NodeJS.Platform,
  exists: (command: string) => boolean = commandExists,
  format: "mp3" | "ogg" = "mp3",
): string | null {
  if (format === "ogg" && (platform === "darwin" || platform === "win32")) {
    return exists("ffplay") ? "ffplay" : null;
  }
  if (platform === "darwin") return exists("afplay") ? "afplay" : null;
  if (platform === "win32") return exists("powershell") ? "powershell" : null;
  const order =
    format === "ogg" ? (["ffplay", "paplay"] as const) : (["ffplay", "mpg123", "paplay"] as const);
  for (const command of order) {
    if (exists(command)) return command;
  }
  return null;
}

/** ffplay's atempo filter only accepts 0.5–2, so larger changes are chained. */
export function atempoFilters(rate: number): string {
  const parts: number[] = [];
  let remaining = rate;
  while (remaining > 2.0001) {
    parts.push(2);
    remaining /= 2;
  }
  while (remaining < 0.4999) {
    parts.push(0.5);
    remaining /= 0.5;
  }
  parts.push(Math.round(remaining * 1000) / 1000);
  return parts.map((part) => `atempo=${part}`).join(",");
}

export function buildPlayerInvocation(
  player: string,
  file: string,
  options: Pick<NormalizedPlayOptions, "volume" | "playbackRate"> & { durationMs: number },
): PlayerInvocation {
  const { volume, playbackRate, durationMs } = options;
  switch (player) {
    case "afplay":
      return { command: "afplay", args: ["-v", String(volume), "-r", String(playbackRate), file] };
    case "ffplay": {
      const filters = [`volume=${volume}`];
      if (playbackRate !== 1) filters.push(atempoFilters(playbackRate));
      return {
        command: "ffplay",
        args: ["-nodisp", "-autoexit", "-loglevel", "error", "-af", filters.join(","), file],
      };
    }
    case "mpg123":
      return {
        command: "mpg123",
        args: ["-q", "-f", String(Math.round(volume * 32768)), file],
      };
    case "paplay":
      return {
        command: "paplay",
        args: [`--volume=${Math.round(volume * 65536)}`, file],
      };
    case "aplay":
      return { command: "aplay", args: ["-q", file] };
    case "powershell": {
      const safe = file.replace(/'/g, "''");
      const wait = Math.max(200, Math.ceil(durationMs / playbackRate) + 300);
      const script = [
        "Add-Type -AssemblyName PresentationCore",
        "$p = New-Object System.Windows.Media.MediaPlayer",
        `$p.Open([uri]'${safe}')`,
        `$p.Volume = ${volume}`,
        `$p.SpeedRatio = ${playbackRate}`,
        "$p.Play()",
        `Start-Sleep -Milliseconds ${wait}`,
        "$p.Stop()",
        "$p.Close()",
      ].join("; ");
      return {
        command: "powershell",
        args: ["-NoProfile", "-NonInteractive", "-Command", script],
      };
    }
    default:
      throw new BombaclartError(`Unsupported player "${player}".`, "NO_PLAYER");
  }
}

export interface NodePlaybackInput {
  sound: Sound;
  url: string;
  options: NormalizedPlayOptions;
  spawnImpl?: SpawnLike;
  player?: string | null;
  exists?: (command: string) => boolean;
}

export function startNodePlayback(input: NodePlaybackInput): Playback {
  const player =
    input.player === undefined
      ? resolvePlayer(process.platform, input.exists ?? commandExists, input.options.format)
      : input.player;
  if (!player) {
    throw new BombaclartError(
      "No supported audio player found. Install ffmpeg (ffplay). mpg123 can play mp3, and paplay can play either format when PulseAudio can decode it. aplay only reads WAV, so it is not used. The file is at " +
        fileUrlToPath(input.url),
      "NO_PLAYER",
    );
  }

  const file = fileUrlToPath(input.url);
  const spawnImpl = input.spawnImpl ?? (spawn as SpawnLike);
  let stopped = false;
  let settled = false;
  let child: ChildProcess | null = null;
  let remaining = input.options.loop === true ? Number.POSITIVE_INFINITY : input.options.loop;
  let resolveFinished!: () => void;
  let rejectFinished!: (error: Error) => void;

  const finished = new Promise<void>((resolve, reject) => {
    resolveFinished = resolve;
    rejectFinished = reject;
  });
  void finished.catch(() => undefined);

  const detachAbort = () => {
    input.options.signal?.removeEventListener("abort", stop);
  };
  const resolveOnce = () => {
    if (settled) return;
    settled = true;
    detachAbort();
    resolveFinished();
  };
  const rejectOnce = (error: unknown) => {
    if (settled) return;
    settled = true;
    detachAbort();
    rejectFinished(
      error instanceof BombaclartError
        ? error
        : new BombaclartError(error instanceof Error ? error.message : "Playback failed.", "PLAYBACK_FAILED"),
    );
  };

  const stop = () => {
    if (stopped) return;
    stopped = true;
    if (child && child.exitCode == null && !child.killed) child.kill("SIGTERM");
    resolveOnce();
  };

  const step = () => {
    if (stopped || settled) {
      resolveOnce();
      return;
    }
    if (remaining <= 0) {
      resolveOnce();
      return;
    }
    remaining -= 1;
    let invocation;
    try {
      invocation = buildPlayerInvocation(player, file, {
        volume: input.options.volume,
        playbackRate: input.options.playbackRate,
        durationMs: input.sound.durationMs,
      });
    } catch (error) {
      rejectOnce(error);
      return;
    }

    try {
      child = spawnImpl(invocation.command, invocation.args, { stdio: "ignore", windowsHide: true });
    } catch (error) {
      rejectOnce(error);
      return;
    }

    child.once("error", (error) => {
      child = null;
      rejectOnce(error);
    });
    child.once("close", (code, signal) => {
      child = null;
      if (stopped) {
        resolveOnce();
        return;
      }
      if (code !== 0) {
        const detail = signal ? `signal ${signal}` : `code ${code}`;
        rejectOnce(
          new BombaclartError(`${player} exited with ${detail}. The clip is at ${file}.`, "PLAYBACK_FAILED"),
        );
        return;
      }
      step();
    });
  };

  if (input.options.signal) {
    if (input.options.signal.aborted) {
      stopped = true;
      resolveOnce();
      return { id: input.sound.id, stop, finished };
    }
    input.options.signal.addEventListener("abort", stop, { once: true });
  }

  step();
  return { id: input.sound.id, stop, finished };
}
