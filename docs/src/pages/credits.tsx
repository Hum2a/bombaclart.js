import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import credits from "../../../packages/bombaclart/CREDITS.md?raw";
import { DocsPage } from "@/components/docs-page";

export function CreditsPage() {
  return (
    <DocsPage
      title="Credits"
      lede="The same CREDITS.md that lives next to the sounds. Nothing on this page is a second copy."
    >
      <div className="docs-md">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>{credits}</ReactMarkdown>
      </div>
    </DocsPage>
  );
}
