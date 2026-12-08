import { DocsPage } from "@/components/docs-page";
import { CodeBlock } from "@/components/code-block";
import { samples } from "@/content/samples";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const flags = [
  ["(none)", "Play a random clip"],
  ["<sound>", "Play that id. See --list"],
  ["--list, -l", "Print id, duration, and description"],
  ["--random, -r", "Play a random clip"],
  ["--chaos", "Play six random clips, or --loop n of them"],
  ["--loop <n|inf>", "Repeat n times, or until Ctrl+C"],
  ["--volume <0-1>", "Linear volume"],
  ["--rate <0.25-4>", "Playback speed"],
  ["--format <mp3|ogg>", "Which file to open"],
  ["--help, --version", "Usage, or the package version"],
];

export function CliPage() {
  return (
    <DocsPage title="CLI" lede="The package name is the command. bombaclart is the shorter alias.">
      <CodeBlock code={samples.cli} lang="bash" title="terminal" />
      <div className="overflow-x-auto rounded-xl border border-border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Flag</TableHead>
              <TableHead>Meaning</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {flags.map(([flag, meaning]) => (
              <TableRow key={flag}>
                <TableCell className="font-mono text-xs whitespace-normal!">{flag}</TableCell>
                <TableCell className="whitespace-normal!">{meaning}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <p className="text-muted-foreground">
        Both bins point at the same file: <code>npx bombaclart.js</code> and, once installed,{" "}
        <code>bombaclart</code>. Ctrl+C stops playback. If the machine has no supported player, the command
        exits 1 and names the file you can open yourself.
      </p>
    </DocsPage>
  );
}
