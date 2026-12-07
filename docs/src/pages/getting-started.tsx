import { DocsPage } from "@/components/docs-page";
import { CodeBlock } from "@/components/code-block";
import { InstallCommand } from "@/components/install-command";
import { RuntimeTimeline } from "@/components/runtime-timeline";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { samples } from "@/content/samples";

export function GettingStartedPage() {
  return (
    <DocsPage
      title="Getting started"
      lede="Install the package, call play(), and you are already making the noise."
    >
      <Alert>
        <AlertTitle>The word is an expletive</AlertTitle>
        <AlertDescription>
          “Bombaclart” is Jamaican patois. These clips are a short, synthetic tribute. Read the credits before
          you drop one into a product people did not ask for.
        </AlertDescription>
      </Alert>
      <InstallCommand />
      <CodeBlock code={samples.browser} lang="ts" title="browser" />
      <CodeBlock code={samples.random} lang="ts" title="random and list" />
      <RuntimeTimeline />
    </DocsPage>
  );
}
