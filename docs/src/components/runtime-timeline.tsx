/** Vertical steps adapted from Flowbite's timeline block. */
export function RuntimeTimeline() {
  const steps = [
    {
      title: "Browser",
      body: "play() builds an HTMLAudioElement. The handle's element is there if you want a visualiser.",
    },
    {
      title: "Node",
      body: "The same call shells out to afplay, PowerShell, ffplay, mpg123, or paplay. Ogg on macOS and Windows needs ffplay. If none of those exist, play() throws BombaclartError with code NO_PLAYER.",
    },
    {
      title: "Terminal",
      body: "npx bombaclart.js plays a random clip. Pass an id, --list, --loop, or --chaos.",
    },
  ];
  return (
    <ol className="relative flex flex-col gap-8 border-s border-border ps-6">
      {steps.map((step) => (
        <li key={step.title} className="relative">
          <span className="absolute top-1 -start-[1.7rem] size-3 rounded-full border border-primary bg-background" />
          <h3 className="font-heading text-xl">{step.title}</h3>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
        </li>
      ))}
    </ol>
  );
}
