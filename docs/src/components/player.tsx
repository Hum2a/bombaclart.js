import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import type { Playback, PlayOptions, Sound, SoundId } from "bombaclart.js";
import { useBombaclart } from "bombaclart.js/react";

interface PlayerValue {
  sounds: readonly Sound[];
  active: SoundId | null;
  analyser: AnalyserNode | null;
  volume: number;
  setVolume: (volume: number) => void;
  play: (id?: SoundId, options?: PlayOptions) => Promise<Playback | undefined>;
  stop: () => void;
}

const PlayerContext = createContext<PlayerValue | null>(null);

export function PlayerProvider({ children }: { children: ReactNode }) {
  const [volume, setVolume] = useState(1);
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const api = useBombaclart({ volume });

  const play = async (id?: SoundId, options?: PlayOptions) => {
    try {
      const playback = await api.play(id, options);
      const element = playback.element;
      if (element) {
        const ctx = contextRef.current ?? new AudioContext();
        contextRef.current = ctx;
        await ctx.resume();
        const source = ctx.createMediaElementSource(element);
        const node = ctx.createAnalyser();
        node.fftSize = 128;
        source.connect(node);
        node.connect(ctx.destination);
        setAnalyser(node);
      }
      return playback;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Playback failed.");
      return undefined;
    }
  };

  const value: PlayerValue = {
    sounds: api.sounds,
    active: api.active,
    analyser,
    volume,
    setVolume,
    play,
    stop: api.stop,
  };

  return (
    <PlayerContext.Provider value={value}>
      {children}
      <p className="sr-only" aria-live="polite">
        {api.active ? `Playing ${api.active}` : "Silent"}
      </p>
    </PlayerContext.Provider>
  );
}

export function usePlayer(): PlayerValue {
  const value = useContext(PlayerContext);
  if (!value) throw new Error("usePlayer must be used inside PlayerProvider");
  return value;
}
