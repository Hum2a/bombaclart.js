import { NavLink } from "react-router";
import type { ReactNode } from "react";
import { docLinks } from "@/content/nav";

export function DocsPage({ title, lede, children }: { title: string; lede: string; children: ReactNode }) {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 lg:grid-cols-[13rem_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <nav aria-label="Documentation" className="sticky top-24 flex flex-col gap-1">
          {docLinks.map((link) => (
            <NavLink
              key={link.href}
              to={link.href}
              className={({ isActive }) =>
                `rounded-lg px-3 py-2 text-sm ${isActive ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"}`
              }
            >
              {link.title}
            </NavLink>
          ))}
        </nav>
      </aside>
      <article className="flex min-w-0 flex-col gap-8">
        <header className="flex flex-col gap-3">
          <h1 className="font-heading text-4xl tracking-tight sm:text-5xl">{title}</h1>
          <p className="max-w-2xl text-lg text-muted-foreground">{lede}</p>
        </header>
        {children}
      </article>
    </div>
  );
}
