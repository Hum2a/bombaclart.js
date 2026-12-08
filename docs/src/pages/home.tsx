import { lazy, Suspense, useEffect, useState } from "react";
import { Link } from "react-router";
import { list } from "bombaclart.js";
import { AnimatedShinyText } from "@/components/vendor/animated-shiny-text";
import { Dock, DockIcon } from "@/components/vendor/dock";
import { Marquee } from "@/components/vendor/marquee";
import { Meteors } from "@/components/vendor/meteors";
import { NumberTicker } from "@/components/vendor/number-ticker";
import { ShinyButton } from "@/components/vendor/shiny-button";
import { Spotlight } from "@/components/vendor/spotlight";
import { TextGenerateEffect } from "@/components/vendor/text-generate-effect";
import { FeatureBento } from "@/components/feature-bento";
import { InstallCommand } from "@/components/install-command";
import { OriginStatus } from "@/components/origin-status";
import { usePlayer } from "@/components/player";
import { Soundboard } from "@/components/soundboard";
import { Visualizer } from "@/components/visualizer";
import { Button } from "@/components/ui/button";
import { samples } from "@/content/samples";

const CodeBlock = lazy(() =>
  import("@/components/code-block").then((module) => ({ default: module.CodeBlock })),
);

const dockLabel: Record<string, string> = {
  classic: "Cla",
  "classic-uk": "UK",
  casual: "Cas",
  hype: "Hyp",
  mate: "Mat",
  claat: "Caa",
  question: "?",
  disbelief: "…",
};

/** Full-width strip adapted from HyperUI's announcement banners. */
function Announcement() {
  return (
    <div className="bg-primary text-primary-foreground">
      <p className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-2 px-4 py-2 text-center text-sm">
        <span>Synthetic speech, mastered and MIT licensed. No ripped meme audio.</span>
        <Link to="/credits" className="underline underline-offset-4">
          Read the credits
        </Link>
      </p>
    </div>
  );
}

export function HomePage() {
  const { play, sounds, analyser, active } = usePlayer();
  const [keysOn, setKeysOn] = useState(true);

  useEffect(() => {
    if (!keysOn) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)
      ) {
        return;
      }
      const index = Number(event.key) - 1;
      const sound = sounds[index];
      if (index >= 0 && index < 9 && sound) {
        event.preventDefault();
        void play(sound.id);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [keysOn, play, sounds]);

  const favourites = sounds.slice(0, 8);

  return (
    <>
      <Announcement />
      <section className="relative overflow-hidden">
        <Spotlight className="top-0 -left-24 opacity-40 md:-top-20 md:left-0" fill="var(--primary)" />
        <Meteors number={10} />
        <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 pt-12 pb-6 sm:pt-16">
          <OriginStatus>18 clips · zero runtime dependencies</OriginStatus>
          <div className="flex flex-col gap-3">
            <h1 className="max-w-4xl font-heading text-5xl leading-[0.95] tracking-tight sm:text-7xl">
              bombaclart<span className="text-primary">.js</span>
            </h1>
            <TextGenerateEffect
              words="Eighteen ways to say it, typed and ready for the browser, Node, and the terminal."
              className="max-w-2xl text-xl font-normal text-muted-foreground sm:text-2xl"
            />
            <AnimatedShinyText className="max-w-xl text-sm">
              Kokoro-82M speech, loudness-normalised to −16 LUFS, shipped as MP3 and Ogg.
            </AnimatedShinyText>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <ShinyButton onClick={() => void play()} className="min-h-11">
              {active ? `Playing ${active}` : "Play a random clip"}
            </ShinyButton>
            <Button variant="outline" size="lg" asChild>
              <Link to="/getting-started">Getting started</Link>
            </Button>
          </div>
          <dl className="flex gap-8">
            <div>
              <dt className="text-xs tracking-wide text-muted-foreground uppercase">Clips</dt>
              <dd className="font-heading text-3xl">
                <NumberTicker value={list().length} />
              </dd>
            </div>
            <div>
              <dt className="text-xs tracking-wide text-muted-foreground uppercase">Runtime deps</dt>
              <dd className="font-heading text-3xl">0</dd>
            </div>
          </dl>
          <Visualizer analyser={analyser} />
          <div className="hidden md:block">
            <Dock disableMagnification className="mt-0">
              {favourites.map((sound) => (
                <DockIcon key={sound.id}>
                  <button
                    type="button"
                    aria-label={`Play ${sound.id}`}
                    className="size-full text-[10px] font-semibold uppercase"
                    onClick={() => void play(sound.id)}
                  >
                    {dockLabel[sound.id] ?? sound.id.slice(0, 2)}
                  </button>
                </DockIcon>
              ))}
            </Dock>
          </div>
        </div>
        <Marquee pauseOnHover className="border-y border-border bg-card/40 [--duration:40s]">
          {sounds.map((sound) => (
            <span key={sound.id} className="px-2 font-mono text-sm text-muted-foreground">
              {sound.id}
            </span>
          ))}
        </Marquee>
      </section>
      <div className="mx-auto flex w-full max-w-6xl justify-end px-4">
        <button
          type="button"
          aria-pressed={keysOn}
          className="text-sm text-muted-foreground underline-offset-4 hover:underline"
          onClick={() => setKeysOn((value) => !value)}
        >
          {keysOn ? "Turn off number keys" : "Turn on number keys"}
        </button>
      </div>
      <Soundboard />
      <FeatureBento />
      <section className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 pb-16">
        <h2 className="font-heading text-3xl tracking-tight">Install</h2>
        <InstallCommand />
        <Suspense
          fallback={
            <pre className="overflow-x-auto rounded-xl border border-border p-4 font-mono text-sm">
              {samples.browser}
            </pre>
          }
        >
          <CodeBlock code={samples.browser} lang="ts" title="play a clip" />
        </Suspense>
      </section>
    </>
  );
}
