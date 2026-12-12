import { useMemo, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router";
import { BookOpen, Menu, Moon, Package, Sun, Terminal, Volume2 } from "lucide-react";
import { useTheme } from "next-themes";
import { docLinks } from "@/content/nav";
import { CommandPalette, type CommandItem } from "@/components/command-palette";
import { usePlayer } from "@/components/player";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const primary = [
  { href: "/getting-started", label: "Start" },
  { href: "/api", label: "API" },
  { href: "/cli", label: "CLI" },
  { href: "/react", label: "React" },
];

export function SiteHeader() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const { setTheme } = useTheme();
  const { sounds, play } = usePlayer();

  const items = useMemo<CommandItem[]>(() => {
    const pages: CommandItem[] = [
      {
        id: "home",
        group: "Go to",
        title: "Soundboard",
        subtitle: "Play every clip",
        icon: <Volume2 />,
        keywords: "home play",
        onSelect: () => navigate("/"),
        preview: { description: "The hero soundboard. Thirty-one clips, one visualiser." },
      },
      ...docLinks.map((link) => ({
        id: link.href,
        group: "Go to",
        title: link.title,
        subtitle: link.description,
        icon: <BookOpen />,
        keywords: link.description,
        onSelect: () => navigate(link.href),
        preview: { description: link.description },
      })),
      {
        id: "theme-dark",
        group: "Actions",
        title: "Dark theme",
        subtitle: "Warm ink and lime",
        icon: <Moon />,
        onSelect: () => setTheme("dark"),
        preview: { description: "Switch the docs to dark." },
      },
      {
        id: "theme-light",
        group: "Actions",
        title: "Light theme",
        subtitle: "Paper and deep lime",
        icon: <Sun />,
        onSelect: () => setTheme("light"),
        preview: { description: "Switch the docs to light." },
      },
    ];
    const clips: CommandItem[] = sounds.map((sound) => ({
      id: `sound-${sound.id}`,
      group: "Play",
      title: sound.id,
      subtitle: sound.description,
      icon: <Volume2 />,
      keywords: sound.description,
      onSelect: () => {
        void play(sound.id);
        navigate("/");
      },
      preview: {
        description: sound.description,
        details: [
          ["Length", `${(sound.durationMs / 1000).toFixed(2)}s`],
          ["Voice", sound.voice],
        ],
      },
    }));
    return [...pages, ...clips];
  }, [navigate, play, setTheme, sounds]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4">
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <Button type="button" variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left">
            <SheetHeader>
              <SheetTitle className="font-heading">bombaclart.js</SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col gap-1 px-4" aria-label="Mobile">
              <Link to="/" className="rounded-lg px-3 py-2 hover:bg-muted" onClick={() => setMenuOpen(false)}>
                Soundboard
              </Link>
              {docLinks.map((link) => (
                <Link
                  key={link.href}
                  to={link.href}
                  className="rounded-lg px-3 py-2 hover:bg-muted"
                  onClick={() => setMenuOpen(false)}
                >
                  {link.title}
                </Link>
              ))}
            </nav>
          </SheetContent>
        </Sheet>

        <Link to="/" className="font-heading text-lg tracking-tight italic">
          bombaclart.js
        </Link>

        <nav className="ml-2 hidden items-center gap-1 lg:flex" aria-label="Primary">
          {primary.map((link) => (
            <NavLink
              key={link.href}
              to={link.href}
              className={({ isActive }) =>
                `rounded-lg px-2.5 py-1.5 text-sm ${isActive ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <CommandPalette items={items} />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button type="button" variant="outline" size="icon" aria-label="Change theme">
                <Sun className="dark:hidden" />
                <Moon className="hidden dark:block" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={() => setTheme("light")}>Light</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setTheme("dark")}>Dark</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setTheme("system")}>System</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <Button variant="outline" size="sm" className="hidden sm:inline-flex" asChild>
            <a href="https://www.npmjs.com/package/bombaclart.js">
              <Package data-icon="inline-start" />
              npm
            </a>
          </Button>
          <Button variant="outline" size="sm" className="hidden sm:inline-flex" asChild>
            <a href="https://github.com/Hum2a/bombaclart.js">
              <Terminal data-icon="inline-start" />
              GitHub
            </a>
          </Button>
        </div>
      </div>
    </header>
  );
}
