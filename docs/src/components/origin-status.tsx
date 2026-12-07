/** Status pill with a ping dot, the Origin UI badge pattern. */
export function OriginStatus({ children }: { children: string }) {
  return (
    <span className="inline-flex w-fit items-center gap-2 self-start rounded-full border border-border bg-card px-3 py-1 text-xs font-medium">
      <span className="relative flex size-2" aria-hidden>
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-70" />
        <span className="relative inline-flex size-2 rounded-full bg-primary" />
      </span>
      {children}
    </span>
  );
}
