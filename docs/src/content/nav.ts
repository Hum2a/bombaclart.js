export interface DocLink {
  href: string;
  title: string;
  description: string;
}

export const docLinks: DocLink[] = [
  {
    href: "/getting-started",
    title: "Getting started",
    description: "Install it and play the first clip",
  },
  {
    href: "/api",
    title: "API",
    description: "play, list, chaos, and file URLs",
  },
  {
    href: "/cli",
    title: "CLI",
    description: "npx bombaclart.js",
  },
  {
    href: "/react",
    title: "React",
    description: "The useBombaclart hook",
  },
  {
    href: "/frameworks",
    title: "Frameworks",
    description: "Vite, Next.js, and Node",
  },
  {
    href: "/faq",
    title: "FAQ",
    description: "Players, autoplay, and the licence",
  },
  {
    href: "/credits",
    title: "Credits",
    description: "Kokoro-82M and the MIT audio",
  },
];
