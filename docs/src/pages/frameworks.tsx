import { BackgroundBeams } from "@/components/vendor/background-beams";
import { DocsPage } from "@/components/docs-page";
import { CodeBlock } from "@/components/code-block";
import { samples } from "@/content/samples";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function FrameworksPage() {
  return (
    <DocsPage
      title="Frameworks"
      lede="The clips are static URLs next to the built files, so Vite and webpack 5 can bundle them."
    >
      <div className="relative overflow-hidden rounded-2xl border border-border">
        <BackgroundBeams className="opacity-60" />
        <div className="relative p-4 sm:p-6">
          <Tabs defaultValue="vite">
            <TabsList>
              <TabsTrigger value="vite">Vite</TabsTrigger>
              <TabsTrigger value="next">Next.js</TabsTrigger>
              <TabsTrigger value="node">Node</TabsTrigger>
            </TabsList>
            <TabsContent value="vite" className="pt-4">
              <CodeBlock code={samples.viteUrl} lang="ts" title="sound urls" />
            </TabsContent>
            <TabsContent value="next" className="pt-4">
              <CodeBlock code={samples.next} lang="tsx" title="client component" />
            </TabsContent>
            <TabsContent value="node" className="pt-4">
              <CodeBlock code={samples.node} lang="ts" title="node" />
            </TabsContent>
          </Tabs>
        </div>
      </div>
      <p className="text-muted-foreground">
        You can also import a file directly:{" "}
        <code>import clip from &quot;bombaclart.js/sounds/classic.mp3&quot;</code>. The docs site plays the
        package&apos;s own files through <code>play()</code>, so the soundboard cannot drift from a second
        copy of the audio.
      </p>
    </DocsPage>
  );
}
