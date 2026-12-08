import { DocsPage } from "@/components/docs-page";
import { CodeBlock } from "@/components/code-block";
import { samples } from "@/content/samples";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export function ReactPage() {
  return (
    <DocsPage
      title="React"
      lede="useBombaclart() is an optional subpath. React is a peer dependency only if you import it."
    >
      <Alert>
        <AlertTitle>Import the subpath</AlertTitle>
        <AlertDescription>
          <code>bombaclart.js/react</code> starts with <code>&quot;use client&quot;</code>, so Next.js
          app-router components can import the hook directly.
        </AlertDescription>
      </Alert>
      <CodeBlock code={samples.react} lang="tsx" title="useBombaclart" />
      <p className="text-muted-foreground">
        The hook returns <code>play</code>, <code>stop</code>, <code>active</code>, <code>error</code>,{" "}
        <code>sounds</code>, and <code>random</code>. Calling <code>play</code> stops the clip this hook
        already started. Unmounting does the same. Options passed to the hook (<code>volume</code>,{" "}
        <code>playbackRate</code>, <code>loop</code>, <code>format</code>) are the defaults for every call.
      </p>
    </DocsPage>
  );
}
