"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { list, play, random, type PlayOptions, type Playback, type Sound, type SoundId } from "./index.js";

export interface UseBombaclartResult {
  sounds: readonly Sound[];
  /** The clip currently playing, if this hook started it. */
  active: SoundId | null;
  error: Error | null;
  /** Play `id`, or a random clip when `id` is omitted. Stops whatever this hook was playing. */
  play: (id?: SoundId, options?: PlayOptions) => Promise<Playback>;
  stop: () => void;
  random: () => Sound;
}

/**
 * React bindings for `play()`. The hook stops playback when the component unmounts.
 * `react` is an optional peer dependency: install it only if you import `bombaclart.js/react`.
 */
export function useBombaclart(options?: PlayOptions): UseBombaclartResult {
  const [active, setActive] = useState<SoundId | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const current = useRef<Playback | null>(null);
  const optionsRef = useRef(options);
  optionsRef.current = options;
  const mounted = useRef(true);
  const ticket = useRef(0);

  const release = useCallback((playback: Playback) => {
    if (current.current !== playback) return;
    current.current = null;
    if (mounted.current) setActive(null);
  }, []);

  const stop = useCallback(() => {
    ticket.current += 1;
    current.current?.stop();
    current.current = null;
    if (mounted.current) setActive(null);
  }, []);

  const playSound = useCallback(
    async (id?: SoundId, overrides?: PlayOptions) => {
      current.current?.stop();
      const mine = ++ticket.current;
      if (mounted.current) setError(null);
      const merged: PlayOptions = { ...optionsRef.current, ...overrides };
      try {
        const playback = id ? await play(id, merged) : await play(merged);
        if (!mounted.current || mine !== ticket.current) {
          playback.stop();
          return playback;
        }
        current.current = playback;
        setActive(playback.id);
        void playback.finished.then(
          () => release(playback),
          (error: unknown) => {
            release(playback);
            if (mounted.current) {
              setError(error instanceof Error ? error : new Error("Playback failed."));
            }
          },
        );
        return playback;
      } catch (caught) {
        const reason = caught instanceof Error ? caught : new Error("Playback failed.");
        if (mounted.current && mine === ticket.current) setError(reason);
        throw reason;
      }
    },
    [release],
  );

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      ticket.current += 1;
      current.current?.stop();
      current.current = null;
    };
  }, []);

  return {
    sounds: list(),
    active,
    error,
    play: playSound,
    stop,
    random,
  };
}
