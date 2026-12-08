import { DocsPage } from "@/components/docs-page";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const items = [
  {
    q: "Will the browser play it by itself?",
    a: "No. Autoplay is blocked until a click or a key press. Call play() from an event handler. The returned promise rejects with PLAYBACK_FAILED if the browser refuses.",
  },
  {
    q: "What if Node cannot find a player?",
    a: "play() throws BombaclartError with code NO_PLAYER and the filesystem path of the clip. Install ffmpeg so ffplay is on PATH, or mpg123. macOS already has afplay. Windows uses PowerShell's MediaPlayer.",
  },
  {
    q: "Does playbackRate always work?",
    a: "In the browser, on macOS afplay, on ffplay, and in the PowerShell player, yes (ffplay chains atempo filters outside 0.5–2). mpg123 and paplay ignore playbackRate and still play the file. aplay is not used: it only reads WAV.",
  },
  {
    q: "Can I ship this in a real app?",
    a: "The code and the audio are MIT. The sounds are short synthetic clips, and the word is rude. The credits file is the place to decide if that belongs in your product.",
  },
  {
    q: "How do I publish a new version?",
    a: "1.0.0 is already on npm, published by hand. A GitHub Release runs .github/workflows/release.yml with OIDC and npm publish --provenance, but trusted publishing is not attached yet, so that job fails until a maintainer adds it (GitHub Actions, repository Hum2a/bombaclart.js, workflow release.yml, direct npm publish allowed, no environment name). There is still no npm token in the repo.",
  },
  {
    q: "Why are there two bins?",
    a: "npx bombaclart.js matches the package name. bombaclart is the alias you want on PATH after a global or local install.",
  },
];

export function FaqPage() {
  return (
    <DocsPage title="FAQ" lede="Short answers. The long version of the audio story is on the credits page.">
      <Accordion type="single" collapsible>
        {items.map((item) => (
          <AccordionItem key={item.q} value={item.q}>
            <AccordionTrigger>{item.q}</AccordionTrigger>
            <AccordionContent>{item.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </DocsPage>
  );
}
