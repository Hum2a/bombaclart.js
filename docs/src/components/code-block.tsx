import { useEffect, useState } from "react";
import { CheckIcon, CopyIcon } from "lucide-react";
import { createHighlighterCore, type HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import { copyText } from "@/lib/copy";
import { Button } from "@/components/ui/button";

let highlighterPromise: Promise<HighlighterCore> | null = null;

function highlighter() {
  highlighterPromise ??= createHighlighterCore({
    themes: [import("@shikijs/themes/github-light"), import("@shikijs/themes/github-dark")],
    langs: [
      import("@shikijs/langs/typescript"),
      import("@shikijs/langs/tsx"),
      import("@shikijs/langs/bash"),
      import("@shikijs/langs/json"),
    ],
    engine: createJavaScriptRegexEngine(),
  }).catch((error: unknown) => {
    highlighterPromise = null;
    throw error;
  });
  return highlighterPromise;
}

export function CodeBlock({
  code,
  lang = "ts",
  title,
}: {
  code: string;
  lang?: "ts" | "tsx" | "bash" | "json";
  title?: string;
}) {
  const [html, setHtml] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void highlighter()
      .then((instance) =>
        instance.codeToHtml(code, {
          lang,
          themes: { light: "github-light", dark: "github-dark" },
          defaultColor: false,
        }),
      )
      .then((next) => {
        if (!cancelled) setHtml(next);
      })
      .catch(() => {
        if (!cancelled) setHtml("");
      });
    return () => {
      cancelled = true;
    };
  }, [code, lang]);

  return (
    <figure className="overflow-hidden rounded-xl border border-border bg-card">
      <figcaption className="flex items-center justify-between gap-3 border-b border-border px-3 py-2">
        <span className="font-mono text-xs text-muted-foreground">{title ?? lang}</span>
        <Button
          type="button"
          variant="ghost"
          size="xs"
          onClick={() => {
            void copyText(code, "Copied").then((ok) => {
              if (!ok) return;
              setCopied(true);
              window.setTimeout(() => setCopied(false), 1500);
            });
          }}
        >
          {copied ? <CheckIcon data-icon="inline-start" /> : <CopyIcon data-icon="inline-start" />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </figcaption>
      {html ? (
        <div
          className="overflow-x-auto p-4 text-sm [&_pre]:bg-transparent! [&_code]:font-mono"
          dangerouslySetInnerHTML={{ __html: html }}
        />
      ) : (
        <pre className="overflow-x-auto p-4 font-mono text-sm text-muted-foreground">{code}</pre>
      )}
    </figure>
  );
}
