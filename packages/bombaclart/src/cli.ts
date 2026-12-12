import { realpathSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { list, type AudioFormat } from "./catalog.js";
import { isSoundId } from "./ids.js";
import { chaos, type ChaosOptions } from "./chaos.js";
import { BombaclartError } from "./errors.js";
import { SOUND_IDS } from "./ids.js";
import { play, type PlayOptions, type Playback } from "./play.js";
import { version } from "./version.js";

export interface CliIo {
  stdout?: (chunk: string) => void;
  stderr?: (chunk: string) => void;
  play?: typeof play;
  chaos?: typeof chaos;
}

interface ParsedCli {
  help: boolean;
  version: boolean;
  list: boolean;
  random: boolean;
  chaos: boolean;
  loop?: number | true;
  volume?: number;
  rate?: number;
  format?: AudioFormat;
  sound?: string;
}

const HELP = `bombaclart.js ${version}

Play a bombaclart. Thirty-one of them, precisely.

Usage
  bombaclart [sound] [options]
  npx bombaclart.js [sound] [options]

With no sound, a random clip plays.

Options
  -l, --list            List every clip
  -r, --random          Play a random clip
      --chaos           Play a short run of random clips (default 6)
      --loop <n|inf>    Repeat n times, or until Ctrl+C. With --chaos, n is the count
      --volume <0-1>    Linear volume (default 1)
      --rate <0.25-4>   Playback speed (default 1)
      --format <mp3|ogg>  File to open (default mp3)
  -h, --help            Show this help
  -v, --version         Print the version

Sounds
  ${SOUND_IDS.join(", ")}

Examples
  bombaclart
  bombaclart classic --volume 0.4
  bombaclart whisper --loop 3
  bombaclart --chaos --loop 4
`;

function takeValue(argv: string[], index: number, flag: string): string {
  const value = argv[index + 1];
  if (value === undefined || value.startsWith("-")) {
    throw new BombaclartError(`Missing value for ${flag}.`, "INVALID_OPTION");
  }
  return value;
}

export function parseArgs(argv: string[]): ParsedCli | { error: string } {
  const parsed: ParsedCli = {
    help: false,
    version: false,
    list: false,
    random: false,
    chaos: false,
  };

  try {
    for (let index = 0; index < argv.length; index += 1) {
      const token = argv[index] ?? "";
      if (token === "--help" || token === "-h") parsed.help = true;
      else if (token === "--version" || token === "-v") parsed.version = true;
      else if (token === "--list" || token === "-l") parsed.list = true;
      else if (token === "--random" || token === "-r") parsed.random = true;
      else if (token === "--chaos") parsed.chaos = true;
      else if (token === "--loop") {
        const value = takeValue(argv, index, token);
        index += 1;
        if (value === "inf" || value === "infinite") parsed.loop = true;
        else {
          const count = Number(value);
          if (!Number.isInteger(count) || count < 1) {
            return { error: "--loop expects a positive integer, or inf." };
          }
          parsed.loop = count;
        }
      } else if (token === "--volume") {
        const value = Number(takeValue(argv, index, token));
        index += 1;
        if (!Number.isFinite(value) || value < 0 || value > 1) {
          return { error: "--volume expects a number from 0 to 1." };
        }
        parsed.volume = value;
      } else if (token === "--rate") {
        const value = Number(takeValue(argv, index, token));
        index += 1;
        if (!Number.isFinite(value) || value < 0.25 || value > 4) {
          return { error: "--rate expects a number from 0.25 to 4." };
        }
        parsed.rate = value;
      } else if (token === "--format") {
        const value = takeValue(argv, index, token);
        index += 1;
        if (value !== "mp3" && value !== "ogg") return { error: "--format expects mp3 or ogg." };
        parsed.format = value;
      } else if (token.startsWith("-")) {
        return { error: `Unknown option ${token}.` };
      } else if (parsed.sound) {
        return { error: `Unexpected argument "${token}".` };
      } else {
        parsed.sound = token;
      }
    }
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not parse arguments." };
  }

  if (parsed.sound && !isSoundId(parsed.sound)) {
    return {
      error: `Unknown sound "${parsed.sound}". Try --list.`,
    };
  }
  if (parsed.sound && parsed.random) return { error: "Pass a sound or --random, not both." };
  if (parsed.sound && parsed.chaos) {
    return { error: "--chaos picks the clips. Drop the sound name, or drop --chaos." };
  }
  return parsed;
}

function printList(write: (chunk: string) => void): void {
  write("id            time    description\n");
  for (const sound of list()) {
    const seconds = (sound.durationMs / 1000).toFixed(2).padStart(4, " ");
    const id = sound.id.padEnd(12, " ");
    write(`${id}  ${seconds}s  ${sound.description}\n`);
  }
}

function playOptions(parsed: ParsedCli): PlayOptions {
  return {
    volume: parsed.volume,
    playbackRate: parsed.rate,
    loop: parsed.loop,
    format: parsed.format,
  };
}

export async function main(argv: string[], io: CliIo = {}): Promise<number> {
  const stdout = io.stdout ?? ((chunk: string) => process.stdout.write(chunk));
  const stderr = io.stderr ?? ((chunk: string) => process.stderr.write(chunk));
  const playFn = io.play ?? play;
  const chaosFn = io.chaos ?? chaos;
  const parsed = parseArgs(argv);

  if ("error" in parsed) {
    stderr(`${parsed.error}\n\n${HELP}`);
    return 1;
  }
  if (parsed.help) {
    stdout(HELP);
    return 0;
  }
  if (parsed.version) {
    stdout(`${version}\n`);
    return 0;
  }
  if (parsed.list) {
    printList(stdout);
    return 0;
  }

  let active: Playback | undefined;
  const onSigint = () => {
    active?.stop();
    process.exit(0);
  };
  process.once("SIGINT", onSigint);

  try {
    if (parsed.chaos) {
      const chaosOptions: ChaosOptions = {
        ...playOptions(parsed),
        loop: false,
        count: parsed.loop === true ? Number.POSITIVE_INFINITY : (parsed.loop ?? 6),
      };
      active = await chaosFn(chaosOptions);
    } else if (parsed.sound && isSoundId(parsed.sound)) {
      active = await playFn(parsed.sound, playOptions(parsed));
    } else if (parsed.sound) {
      stderr(`Unknown sound "${parsed.sound}". Try --list.\n`);
      return 1;
    } else {
      active = await playFn(playOptions(parsed));
    }
    stdout(`${active.id}\n`);
    await active.finished;
    return 0;
  } catch (error) {
    if (error instanceof BombaclartError) stderr(`${error.message}\n`);
    else stderr(`${error instanceof Error ? error.message : "Playback failed."}\n`);
    return 1;
  } finally {
    process.off("SIGINT", onSigint);
  }
}

function invokedDirectly(): boolean {
  const argvPath = process.argv[1];
  if (!argvPath) return false;
  try {
    return import.meta.url === pathToFileURL(realpathSync(argvPath)).href;
  } catch {
    return import.meta.url === pathToFileURL(argvPath).href;
  }
}

if (invokedDirectly()) {
  process.stdout.on("error", (error: NodeJS.ErrnoException) => {
    if (error.code === "EPIPE") process.exit(0);
  });
  main(process.argv.slice(2))
    .then((code) => {
      process.exitCode = code;
    })
    .catch((error: unknown) => {
      console.error(error instanceof Error ? error.message : error);
      process.exitCode = 1;
    });
}
