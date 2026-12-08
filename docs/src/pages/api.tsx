import { DocsPage } from "@/components/docs-page";
import { CodeBlock } from "@/components/code-block";
import { samples } from "@/content/samples";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const rows = [
  ["play(id?, options?)", "Starts a clip. Omit the id for a random one. Resolves when playback has started."],
  ["Playback.stop()", "Stops the clip or the chaos run. Safe to call twice."],
  ["Playback.finished", "Resolves when playback ends or stop() is called. Rejects when the player fails."],
  ["Playback.element", "The HTMLAudioElement in browsers. Undefined in Node."],
  ["random()", "Returns one Sound. Does not play it."],
  ["list() / get(id) / sounds", "Metadata: description, durationMs, voice, loudness, file names, and URLs."],
  ["SOUND_IDS / isSoundId()", "The typed id union and a runtime guard."],
  ["soundUrl(id, format?)", "A URL bundlers can follow. Static new URL() entries, one per file."],
  ["soundPath(id, format?)", "Filesystem path for file: URLs, otherwise the URL itself."],
  ["chaos({ count, gapMs, ... })", "Plays a short run of random clips. Default count is 6."],
  [
    "bombaclartOnError()",
    "Plays disbelief on the next uncaught error. In Node the process still exits 1 after that clip. Call the returned function to remove the listeners.",
  ],
];

export function ApiPage() {
  return (
    <DocsPage
      title="API"
      lede="One function plays the audio. Everything else is metadata, paths, and a couple of jokes."
    >
      <div className="overflow-x-auto rounded-xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Export</TableHead>
              <TableHead>What it does</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(([name, detail]) => (
              <TableRow key={name}>
                <TableCell className="font-mono text-xs whitespace-normal!">{name}</TableCell>
                <TableCell className="whitespace-normal!">{detail}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <h2 className="font-heading text-2xl">Options</h2>
      <p className="text-muted-foreground">
        <code>volume</code> is 0 to 1. <code>playbackRate</code> is 0.25 to 4. <code>loop</code> is{" "}
        <code>true</code> (until stop) or a positive integer. <code>format</code> is <code>"mp3"</code> or{" "}
        <code>"ogg"</code>. Pass an <code>AbortSignal</code> as <code>signal</code> to cancel.
      </p>
      <p className="text-muted-foreground">
        Browser playback uses the audio element, so rate and loop are exact. On Linux, ffplay honours rate and
        both formats. mpg123 plays mp3 only, and ignores playbackRate. paplay plays either format when
        PulseAudio can decode it, and also ignores playbackRate. aplay only reads WAV, so it is not used.
      </p>
      <CodeBlock code={samples.handle} lang="ts" title="handle" />
      <CodeBlock code={samples.chaos} lang="ts" title="chaos and errors" />
    </DocsPage>
  );
}
