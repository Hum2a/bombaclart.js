import * as React from "react";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react";
import { ArrowDown, ArrowUp, Command, CornerDownLeft, Search } from "lucide-react";
import { cn } from "@/lib/utils";

export interface CommandItem {
  id: string;
  group: string;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  keywords?: string;
  preview?: { description: string; details?: [string, string][] };
  onSelect?: () => void;
}

export interface CommandPaletteProps {
  items: CommandItem[];
  placeholder?: string;
  defaultOpen?: boolean;
  triggerLabel?: string;
  className?: string;
}

const GRADIENT = "linear-gradient(120deg, var(--primary), var(--accent))";

function fuzzy(text: string, query: string): { idx: number[]; score: number } | null {
  if (!query) return { idx: [], score: 0 };
  const haystack = text.toLowerCase();
  const needle = query.toLowerCase();
  const at = haystack.indexOf(needle);
  if (at >= 0) return { idx: Array.from({ length: needle.length }, (_, i) => at + i), score: at * 0.5 };
  const idx: number[] = [];
  let cursor = 0;
  for (let index = 0; index < haystack.length && cursor < needle.length; index += 1) {
    if (haystack[index] === needle[cursor]) {
      idx.push(index);
      cursor += 1;
    }
  }
  if (cursor < needle.length) return null;
  return { idx, score: 20 + idx[idx.length - 1]! - idx[0]! };
}

function Lit({ text, idx }: { text: string; idx: number[] }) {
  if (!idx.length) return <>{text}</>;
  const set = new Set(idx);
  return (
    <>
      {Array.from(text).map((character, index) =>
        set.has(index) ? (
          <span
            key={index}
            className="font-semibold text-primary underline decoration-primary decoration-2 underline-offset-[3px]"
          >
            {character}
          </span>
        ) : (
          character
        ),
      )}
    </>
  );
}

function KeyCap({ children, down, label }: { children: React.ReactNode; down: boolean; label?: string }) {
  return (
    <motion.kbd
      aria-label={label}
      animate={{ y: down ? 2 : 0, boxShadow: down ? "0 0 0 rgba(0,0,0,0)" : "0 2px 0 var(--border)" }}
      transition={{ duration: 0.08 }}
      className="grid h-6 min-w-6 place-items-center rounded-md border border-border bg-background px-1.5 text-[11px] font-medium text-muted-foreground"
    >
      {children}
    </motion.kbd>
  );
}

/** 21st.dev command palette (vovalopuh13), recoloured with this site's tokens. */
export function CommandPalette({
  items,
  placeholder = "Search docs and sounds",
  defaultOpen = false,
  triggerLabel = "Search",
  className,
}: CommandPaletteProps) {
  const reduce = !!useReducedMotion();
  const uid = React.useId();
  const [open, setOpen] = React.useState(defaultOpen);
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const [pressed, setPressed] = React.useState<string | null>(null);
  const trigger = React.useRef<HTMLButtonElement>(null);
  const input = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLUListElement>(null);

  const results = React.useMemo(() => {
    const scored = items
      .map((item) => {
        const title = fuzzy(item.title, query);
        const extra = query
          ? fuzzy(`${item.subtitle ?? ""} ${item.keywords ?? ""} ${item.group}`, query)
          : null;
        if (!title && !extra) return null;
        return { item, idx: title?.idx ?? [], score: title ? title.score : 60 + (extra?.score ?? 0) };
      })
      .filter((row): row is { item: CommandItem; idx: number[]; score: number } => row !== null);
    if (query) scored.sort((left, right) => left.score - right.score);
    const groups: { name: string; rows: typeof scored }[] = [];
    for (const row of scored) {
      let group = groups.find((entry) => entry.name === row.item.group);
      if (!group) {
        group = { name: row.item.group, rows: [] };
        groups.push(group);
      }
      group.rows.push(row);
    }
    return groups;
  }, [items, query]);

  const flat = results.flatMap((group) => group.rows);
  const current = flat[Math.min(active, Math.max(flat.length - 1, 0))];

  const close = React.useCallback(() => {
    setOpen(false);
    setQuery("");
    setActive(0);
    window.setTimeout(() => trigger.current?.focus(), 0);
  }, []);

  React.useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => {
          if (value) {
            setQuery("");
            setActive(0);
          }
          return !value;
        });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  React.useEffect(() => {
    if (open) window.setTimeout(() => input.current?.focus(), 30);
  }, [open]);
  React.useEffect(() => setActive(0), [query]);
  React.useEffect(() => {
    listRef.current?.querySelector(`[data-i="${active}"]`)?.scrollIntoView({ block: "nearest" });
  }, [active]);

  const run = (item?: CommandItem) => {
    if (!item) return;
    item.onSelect?.();
    close();
  };

  const onKey = (event: React.KeyboardEvent) => {
    const count = flat.length;
    const flash = (key: string) => {
      setPressed(key);
      window.setTimeout(() => setPressed(null), 140);
    };
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((value) => (value + 1) % Math.max(1, count));
      flash("down");
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((value) => (value - 1 + count) % Math.max(1, count));
      flash("up");
    } else if (event.key === "Tab") {
      const root = event.currentTarget as HTMLElement;
      const focusable = Array.from(
        root.querySelectorAll<HTMLElement>("button, a[href], input, [tabindex]"),
      ).filter((node) => !node.hasAttribute("disabled") && node.tabIndex !== -1);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    } else if (event.key === "Enter") {
      event.preventDefault();
      flash("enter");
      run(current?.item);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  };

  const pointerX = useMotionValue(-300);
  const pointerY = useMotionValue(-300);
  const glow = useMotionTemplate`radial-gradient(280px circle at ${pointerX}px ${pointerY}px, color-mix(in oklab, var(--primary) 18%, transparent), transparent 70%)`;
  const tiltX = useMotionValue(0.5);
  const tiltY = useMotionValue(0.5);
  const rotateX = useSpring(useTransform(tiltY, [0, 1], [8, -8]), { stiffness: 140, damping: 16 });
  const rotateY = useSpring(useTransform(tiltX, [0, 1], [-10, 10]), { stiffness: 140, damping: 16 });
  let counter = -1;

  return (
    <div className={className}>
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label="Search docs and sounds"
        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm text-muted-foreground shadow-sm outline-none hover:border-primary/50 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Search aria-hidden />
        <span className="hidden sm:inline">{triggerLabel}</span>
        <span className="ml-2 hidden gap-1 sm:flex" aria-hidden>
          <KeyCap down={false}>
            <Command />
          </KeyCap>
          <KeyCap down={false}>K</KeyCap>
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 grid place-items-start justify-items-center px-4 pt-[8vh]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
          >
            <motion.div
              aria-hidden
              onClick={close}
              className="absolute inset-0 bg-background/70 backdrop-blur-md"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Command palette"
              onKeyDown={onKey}
              onPointerMove={(event) => {
                const bounds = event.currentTarget.getBoundingClientRect();
                pointerX.set(event.clientX - bounds.left);
                pointerY.set(event.clientY - bounds.top);
              }}
              initial={{ opacity: 0, scale: reduce ? 1 : 0.9, y: reduce ? 0 : -24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: reduce ? 1 : 0.96, y: reduce ? 0 : -10 }}
              transition={reduce ? { duration: 0.1 } : { type: "spring", stiffness: 380, damping: 26 }}
              className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-border bg-card text-foreground shadow-2xl"
            >
              {!reduce && (
                <motion.div
                  aria-hidden
                  className="pointer-events-none absolute inset-0"
                  style={{ background: glow }}
                />
              )}
              <div className="relative flex items-center gap-3 border-b border-border px-4">
                <Search className="text-primary" aria-hidden />
                <input
                  ref={input}
                  role="combobox"
                  aria-expanded="true"
                  aria-controls={`${uid}-list`}
                  aria-activedescendant={current ? `${uid}-option-${current.item.id}` : undefined}
                  aria-label="Search commands"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder={placeholder}
                  autoComplete="off"
                  spellCheck={false}
                  className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
                />
                <kbd className="rounded-md border border-border px-1.5 py-0.5 text-[11px] text-muted-foreground">
                  Esc
                </kbd>
              </div>

              <div className="relative grid sm:grid-cols-[1.15fr_1fr]">
                <ul
                  ref={listRef}
                  role="listbox"
                  id={`${uid}-list`}
                  aria-label="Results"
                  className="max-h-[50vh] overflow-y-auto p-2 sm:max-h-96"
                >
                  {flat.length === 0 && (
                    <li className="grid h-32 place-items-center px-6 text-center text-sm text-muted-foreground">
                      Nothing matches “{query}”.
                    </li>
                  )}
                  {results.map((group) => (
                    <li key={group.name} role="presentation">
                      <p className="sticky top-0 z-10 bg-card/90 px-3 pt-2 pb-1 text-[11px] font-semibold tracking-wider text-muted-foreground uppercase backdrop-blur">
                        {group.name}
                      </p>
                      <ul role="group" aria-label={group.name}>
                        {group.rows.map(({ item, idx }) => {
                          counter += 1;
                          const index = counter;
                          const selected = index === active;
                          return (
                            <li
                              key={item.id}
                              id={`${uid}-option-${item.id}`}
                              data-i={index}
                              role="option"
                              aria-selected={selected}
                              onMouseMove={() => setActive(index)}
                              onClick={() => run(item)}
                              className="relative flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 text-sm"
                            >
                              {selected && (
                                <motion.span
                                  layoutId={`${uid}-pill`}
                                  className="absolute inset-0 rounded-xl bg-muted ring-1 ring-primary/30"
                                />
                              )}
                              <span
                                className={cn(
                                  "relative grid size-8 shrink-0 place-items-center rounded-lg border border-border bg-background",
                                  selected && "border-transparent text-primary-foreground",
                                )}
                                style={selected ? { background: GRADIENT } : undefined}
                              >
                                {item.icon}
                              </span>
                              <span className="relative min-w-0 flex-1">
                                <span className="block truncate">
                                  <Lit text={item.title} idx={idx} />
                                </span>
                                {item.subtitle && (
                                  <span className="block truncate text-xs text-muted-foreground">
                                    {item.subtitle}
                                  </span>
                                )}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </li>
                  ))}
                </ul>

                <div
                  className="relative hidden border-l border-border p-4 sm:block"
                  onPointerMove={(event) => {
                    const bounds = event.currentTarget.getBoundingClientRect();
                    tiltX.set((event.clientX - bounds.left) / bounds.width);
                    tiltY.set((event.clientY - bounds.top) / bounds.height);
                  }}
                  onPointerLeave={() => {
                    tiltX.set(0.5);
                    tiltY.set(0.5);
                  }}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {current && (
                      <motion.div
                        key={current.item.id}
                        initial={{ opacity: 0, y: reduce ? 0 : 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: reduce ? 0 : -8 }}
                      >
                        <motion.div
                          style={{
                            rotateX: reduce ? 0 : rotateX,
                            rotateY: reduce ? 0 : rotateY,
                            background: GRADIENT,
                          }}
                          className="grid h-28 place-items-center rounded-2xl text-primary-foreground"
                        >
                          <span className="scale-150">{current.item.icon}</span>
                        </motion.div>
                        <h3 className="mt-3 font-heading text-base font-semibold">{current.item.title}</h3>
                        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                          {current.item.preview?.description ??
                            current.item.subtitle ??
                            "Press Enter to open."}
                        </p>
                        {current.item.preview?.details && (
                          <dl className="mt-3 flex flex-col gap-1.5 text-xs">
                            {current.item.preview.details.map(([label, value]) => (
                              <div
                                key={label}
                                className="flex justify-between gap-3 border-b border-border/60 pb-1.5"
                              >
                                <dt className="text-muted-foreground">{label}</dt>
                                <dd className="font-medium">{value}</dd>
                              </div>
                            ))}
                          </dl>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              <div className="relative flex items-center justify-between border-t border-border px-4 py-2.5 text-xs text-muted-foreground">
                <span aria-live="polite">
                  {flat.length} {flat.length === 1 ? "result" : "results"}
                </span>
                <span className="flex items-center gap-3" aria-hidden>
                  <span className="flex items-center gap-1">
                    <KeyCap down={pressed === "up"}>
                      <ArrowUp />
                    </KeyCap>
                    <KeyCap down={pressed === "down"}>
                      <ArrowDown />
                    </KeyCap>
                    move
                  </span>
                  <span className="flex items-center gap-1">
                    <KeyCap down={pressed === "enter"}>
                      <CornerDownLeft />
                    </KeyCap>
                    open
                  </span>
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
