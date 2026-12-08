import { CopyIcon } from "lucide-react";
import { copyText } from "@/lib/copy";
import { BorderBeam } from "@/components/vendor/border-beam";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { usePlayer } from "@/components/player";

export function Soundboard() {
  const { sounds, active, play, volume, setVolume } = usePlayer();

  return (
    <section
      id="soundboard"
      className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-4 py-8"
      aria-labelledby="soundboard-title"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 id="soundboard-title" className="font-heading text-3xl tracking-tight">
            Soundboard
          </h2>
          <p className="text-sm text-muted-foreground">
            Every clip in the package. Keys 1–9 play the first nine clips when shortcuts are on.
          </p>
        </div>
        <label className="flex items-center gap-3 text-sm text-muted-foreground">
          Volume
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={volume}
            aria-valuemin={0}
            aria-valuemax={1}
            aria-valuenow={volume}
            aria-valuetext={`${Math.round(volume * 100)} percent`}
            onChange={(event) => setVolume(Number(event.target.value))}
            className="w-36 accent-(--primary)"
          />
        </label>
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {sounds.map((sound) => {
          const playing = active === sound.id;
          return (
            <li key={sound.id} className="relative min-w-0">
              <div className="relative flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card">
                {playing && (
                  <BorderBeam colorFrom="var(--primary)" colorTo="var(--accent)" size={80} duration={4} />
                )}
                <button
                  type="button"
                  className="flex flex-1 flex-col gap-2 p-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  aria-pressed={playing}
                  aria-label={`Play ${sound.id}`}
                  onClick={() => void play(sound.id)}
                >
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate font-medium">{sound.id}</span>
                    <Badge variant={playing ? "default" : "secondary"}>
                      {(sound.durationMs / 1000).toFixed(2)}s
                    </Badge>
                  </span>
                  <span className="line-clamp-3 text-xs leading-relaxed text-muted-foreground">
                    {sound.description}
                  </span>
                </button>
                <div className="px-2 pb-2">
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    className="w-full"
                    onClick={() => {
                      void copyText(`await play("${sound.id}")`, `Copied ${sound.id}`);
                    }}
                  >
                    <CopyIcon data-icon="inline-start" />
                    Copy
                  </Button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
