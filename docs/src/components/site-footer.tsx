import { Link } from "react-router";
import { docLinks } from "@/content/nav";
import { Separator } from "@/components/ui/separator";

/** Column footer adapted from HyperUI's marketing footer blocks. */
export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div className="flex flex-col gap-2">
          <p className="font-heading text-lg italic">bombaclart.js</p>
          <p className="max-w-xs text-sm text-muted-foreground">
            A tiny sound library by Humza Butt. The joke is the audio. The package is serious about types.
          </p>
        </div>
        <div>
          <p className="text-sm font-medium">Docs</p>
          <ul className="mt-2 flex flex-col gap-1 text-sm text-muted-foreground">
            {docLinks.map((link) => (
              <li key={link.href}>
                <Link to={link.href} className="hover:text-foreground">
                  {link.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-medium">This site</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            shadcn/ui, Magic UI, Aceternity UI, a 21st.dev command palette and bento, an Origin-style status
            badge, a HyperUI announcement and footer, a Flowbite timeline, and a Preline copy field.
          </p>
        </div>
      </div>
      <Separator />
      <p className="mx-auto w-full max-w-6xl px-4 py-4 text-xs text-muted-foreground">
        MIT · sounds from Kokoro-82M (Apache-2.0), output relicensed as MIT.{" "}
        <a className="underline underline-offset-2" href="https://github.com/Hum2a/bombaclart.js">
          Hum2a/bombaclart.js
        </a>
      </p>
    </footer>
  );
}
