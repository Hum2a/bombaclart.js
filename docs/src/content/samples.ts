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

const clip = await play("airhorn", { playbackRate: 1.15, loop: true });
clip.element;                  // HTMLAudioElement in the browser
clip.stop();                   // ends a looping clip
await clip.finished;`,
  node: `import { play, soundPath } from "bombaclart.js";

// macOS afplay, Windows powershell, Linux ffplay, then mpg123 (mp3) or paplay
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
await run.finished;
// run.stop() ends the sequence early

const off = bombaclartOnError({ sound: "disbelief" });
// later
off();`,
} as const;
