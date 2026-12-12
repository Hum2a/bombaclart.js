import type { SoundId } from "./ids.js";

/**
 * Static `new URL(..., import.meta.url)` entries so Vite, webpack 5, and Node
 * can all resolve the clips. `src/` and `dist/` sit at the same depth, so the
 * relative path stays valid after the build.
 */
export const FILE_URLS: Record<SoundId, { mp3: string; ogg: string }> = {
  classic: {
    mp3: new URL("../sounds/classic.mp3", import.meta.url).href,
    ogg: new URL("../sounds/classic.ogg", import.meta.url).href,
  },
  "classic-uk": {
    mp3: new URL("../sounds/classic-uk.mp3", import.meta.url).href,
    ogg: new URL("../sounds/classic-uk.ogg", import.meta.url).href,
  },
  casual: {
    mp3: new URL("../sounds/casual.mp3", import.meta.url).href,
    ogg: new URL("../sounds/casual.ogg", import.meta.url).href,
  },
  hype: {
    mp3: new URL("../sounds/hype.mp3", import.meta.url).href,
    ogg: new URL("../sounds/hype.ogg", import.meta.url).href,
  },
  mate: {
    mp3: new URL("../sounds/mate.mp3", import.meta.url).href,
    ogg: new URL("../sounds/mate.ogg", import.meta.url).href,
  },
  claat: {
    mp3: new URL("../sounds/claat.mp3", import.meta.url).href,
    ogg: new URL("../sounds/claat.ogg", import.meta.url).href,
  },
  question: {
    mp3: new URL("../sounds/question.mp3", import.meta.url).href,
    ogg: new URL("../sounds/question.ogg", import.meta.url).href,
  },
  disbelief: {
    mp3: new URL("../sounds/disbelief.mp3", import.meta.url).href,
    ogg: new URL("../sounds/disbelief.ogg", import.meta.url).href,
  },
  long: {
    mp3: new URL("../sounds/long.mp3", import.meta.url).href,
    ogg: new URL("../sounds/long.ogg", import.meta.url).href,
  },
  shout: {
    mp3: new URL("../sounds/shout.mp3", import.meta.url).href,
    ogg: new URL("../sounds/shout.ogg", import.meta.url).href,
  },
  whisper: {
    mp3: new URL("../sounds/whisper.mp3", import.meta.url).href,
    ogg: new URL("../sounds/whisper.ogg", import.meta.url).href,
  },
  double: {
    mp3: new URL("../sounds/double.mp3", import.meta.url).href,
    ogg: new URL("../sounds/double.ogg", import.meta.url).href,
  },
  "double-slow": {
    mp3: new URL("../sounds/double-slow.mp3", import.meta.url).href,
    ogg: new URL("../sounds/double-slow.ogg", import.meta.url).href,
  },
  ras: {
    mp3: new URL("../sounds/ras.mp3", import.meta.url).href,
    ogg: new URL("../sounds/ras.ogg", import.meta.url).href,
  },
  deep: {
    mp3: new URL("../sounds/deep.mp3", import.meta.url).href,
    ogg: new URL("../sounds/deep.ogg", import.meta.url).href,
  },
  chipmunk: {
    mp3: new URL("../sounds/chipmunk.mp3", import.meta.url).href,
    ogg: new URL("../sounds/chipmunk.ogg", import.meta.url).href,
  },
  echo: {
    mp3: new URL("../sounds/echo.mp3", import.meta.url).href,
    ogg: new URL("../sounds/echo.ogg", import.meta.url).href,
  },
  airhorn: {
    mp3: new URL("../sounds/airhorn.mp3", import.meta.url).href,
    ogg: new URL("../sounds/airhorn.ogg", import.meta.url).href,
  },
  bright: {
    mp3: new URL("../sounds/bright.mp3", import.meta.url).href,
    ogg: new URL("../sounds/bright.ogg", import.meta.url).href,
  },
  soft: {
    mp3: new URL("../sounds/soft.mp3", import.meta.url).href,
    ogg: new URL("../sounds/soft.ogg", import.meta.url).href,
  },
  stern: {
    mp3: new URL("../sounds/stern.mp3", import.meta.url).href,
    ogg: new URL("../sounds/stern.ogg", import.meta.url).href,
  },
  melodic: {
    mp3: new URL("../sounds/melodic.mp3", import.meta.url).href,
    ogg: new URL("../sounds/melodic.ogg", import.meta.url).href,
  },
  smooth: {
    mp3: new URL("../sounds/smooth.mp3", import.meta.url).href,
    ogg: new URL("../sounds/smooth.ogg", import.meta.url).href,
  },
  calm: {
    mp3: new URL("../sounds/calm.mp3", import.meta.url).href,
    ogg: new URL("../sounds/calm.ogg", import.meta.url).href,
  },
  gravelly: {
    mp3: new URL("../sounds/gravelly.mp3", import.meta.url).href,
    ogg: new URL("../sounds/gravelly.ogg", import.meta.url).href,
  },
  cheeky: {
    mp3: new URL("../sounds/cheeky.mp3", import.meta.url).href,
    ogg: new URL("../sounds/cheeky.ogg", import.meta.url).href,
  },
  posh: {
    mp3: new URL("../sounds/posh.mp3", import.meta.url).href,
    ogg: new URL("../sounds/posh.ogg", import.meta.url).href,
  },
  "soft-uk": {
    mp3: new URL("../sounds/soft-uk.mp3", import.meta.url).href,
    ogg: new URL("../sounds/soft-uk.ogg", import.meta.url).href,
  },
  proper: {
    mp3: new URL("../sounds/proper.mp3", import.meta.url).href,
    ogg: new URL("../sounds/proper.ogg", import.meta.url).href,
  },
  storyteller: {
    mp3: new URL("../sounds/storyteller.mp3", import.meta.url).href,
    ogg: new URL("../sounds/storyteller.ogg", import.meta.url).href,
  },
  wallahi: {
    mp3: new URL("../sounds/wallahi.mp3", import.meta.url).href,
    ogg: new URL("../sounds/wallahi.ogg", import.meta.url).href,
  },
};

/** `file:` URL to a filesystem path, without pulling in `node:url` (so browsers can bundle the module). */
export function fileUrlToPath(href: string): string {
  const url = new URL(href);
  if (url.protocol !== "file:") return href;
  let pathname = decodeURIComponent(url.pathname);
  if (/^\/[A-Za-z]:/.test(pathname)) pathname = pathname.slice(1);
  return pathname;
}
