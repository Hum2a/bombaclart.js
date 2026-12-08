import { useState } from "react";
import { CheckIcon, CopyIcon } from "lucide-react";
import { copyText } from "@/lib/copy";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

/** Install field patterned on Preline's input-with-trailing-button. */
export function InstallCommand({ command = "npm install bombaclart.js" }: { command?: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <form
      className="flex w-full max-w-xl flex-col gap-2 sm:flex-row"
      onSubmit={(event) => {
        event.preventDefault();
        void copyText(command, "Copied install command").then((ok) => {
          if (!ok) return;
          setCopied(true);
          window.setTimeout(() => setCopied(false), 1500);
        });
      }}
    >
      <label className="sr-only" htmlFor="install-command">
        Install command
      </label>
      <Input id="install-command" readOnly value={command} className="font-mono" />
      <Button type="submit" variant="secondary">
        {copied ? <CheckIcon data-icon="inline-start" /> : <CopyIcon data-icon="inline-start" />}
        {copied ? "Copied" : "Copy"}
      </Button>
    </form>
  );
}
