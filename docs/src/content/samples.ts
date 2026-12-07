export const samples = {
  install: "npm install bombaclart.js",
  browser: `import { play } from "bombaclart.js";

document.querySelector("#go")?.addEventListener("click", () => {
  void play("classic", { volume: 0.8 });
});`,
  random: `import { play, random, list } from "bombaclart.js";

await play();                 // random clip
await play(random().id);      // same idea, id in hand
console.log(list().map((sound) => sound.id));`,
  handle: `import { play } from "bombaclart.js";

const clip = await play("airhorn", { playbackRate: 1.15, loop: 2 });
clip.element;                  // HTMLAudioElement in the browser
await clip.finished;           // resolves on end or stop()
clip.stop();`,
  node: `import { play, soundPath } from "bombaclart.js";

// macOS afplay, Windows powershell, Linux ffplay → mpg123 → paplay → aplay
const clip = await play("deep", { volume: 0.5 });
console.log(soundPath("deep"));
await clip.finished;`,
  cli: `npx bombaclart.js
npx bombaclart.js whisper --volume 0.4
npx bombaclart.js --chaos --loop 4
npx bombaclart.js --list`,
  react: `import { useBombaclart } from "bombaclart.js/react";

export function Airhorn() {
  const { play, stop, active } = useBombaclart({ volume: 0.9 });
  return (
    <button onClick={() => void (active ? stop() : play("airhorn"))}>
      {active ? "Stop" : "Airhorn"}
    </button>
  );
}`,
  viteUrl: `import { soundUrl } from "bombaclart.js";

// Or import the file through the package export:
// import clip from "bombaclart.js/sounds/classic.mp3";
const url = soundUrl("classic", "ogg");`,
  next: `"use client";

import { play } from "bombaclart.js";

export function PlayClassic() {
  return (
    <button type="button" onClick={() => void play("classic")}>
      bombaclart
    </button>
  );
}`,
  chaos: `import { chaos, bombaclartOnError } from "bombaclart.js";

const run = await chaos({ count: 4, gapMs: 120, volume: 0.7 });
run.stop();

const off = bombaclartOnError({ sound: "disbelief" });
// later
off();`,
} as const;
