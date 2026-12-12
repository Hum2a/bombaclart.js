import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { Globe, Lock, Smartphone } from "lucide-react";

function TypeTester() {
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const interval = window.setInterval(() => setScale((value) => (value === 1 ? 1.5 : 1)), 2000);
    return () => window.clearInterval(interval);
  }, []);
  return (
    <div className="flex h-full items-center justify-center">
      <motion.span
        className="font-heading text-6xl font-medium text-foreground md:text-8xl"
        animate={{ scale }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      >
        B
      </motion.span>
    </div>
  );
}

function LayoutAnimation() {
  const [layout, setLayout] = useState(0);
  useEffect(() => {
    const interval = window.setInterval(() => setLayout((value) => (value + 1) % 3), 2500);
    return () => window.clearInterval(interval);
  }, []);
  const layouts = ["grid-cols-2", "grid-cols-3", "grid-cols-1"];
  return (
    <div className="flex h-full items-center justify-center">
      <motion.div className={`grid ${layouts[layout]} h-full w-full max-w-[140px] gap-1.5`} layout>
        {[1, 2, 3].map((item) => (
          <motion.div key={item} className="h-5 w-full rounded-md bg-foreground/15" layout />
        ))}
      </motion.div>
    </div>
  );
}

function SpeedIndicator() {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const timeout = window.setTimeout(() => setLoading(false), 500);
    return () => window.clearTimeout(timeout);
  }, []);
  return (
    <div className="flex h-full flex-col items-center justify-center gap-4">
      <div className="relative flex h-10 w-full items-center justify-center overflow-hidden">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loader"
              className="h-8 w-24 rounded bg-foreground/10"
              animate={{ opacity: [0.4, 0.7, 0.4] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
          ) : (
            <motion.span
              key="text"
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="font-heading text-3xl font-medium text-foreground md:text-4xl"
            >
              0.84s
            </motion.span>
          )}
        </AnimatePresence>
      </div>
      <span className="text-sm text-muted-foreground">classic</span>
      <div className="h-1.5 w-full max-w-[120px] overflow-hidden rounded-full bg-foreground/10">
        <motion.div
          className="h-full rounded-full bg-primary"
          initial={{ width: 0 }}
          animate={{ width: loading ? 0 : "100%" }}
          transition={{ type: "spring", stiffness: 100, damping: 15 }}
        />
      </div>
    </div>
  );
}

function SealRow() {
  const [shields, setShields] = useState([
    { id: 1, active: false },
    { id: 2, active: false },
    { id: 3, active: false },
  ]);
  useEffect(() => {
    const interval = window.setInterval(() => {
      setShields((previous) => {
        const nextIndex = previous.findIndex((shield) => !shield.active);
        if (nextIndex === -1) return previous.map((_, index) => ({ id: index + 1, active: false }));
        return previous.map((shield, index) => (index === nextIndex ? { ...shield, active: true } : shield));
      });
    }, 800);
    return () => window.clearInterval(interval);
  }, []);
  return (
    <div className="flex h-full items-center justify-center gap-2">
      {shields.map((shield) => (
        <motion.div
          key={shield.id}
          className={`flex size-12 items-center justify-center rounded-lg ${shield.active ? "bg-foreground/15" : "bg-foreground/5"}`}
          animate={{ scale: shield.active ? 1.1 : 1 }}
        >
          <Lock className={shield.active ? "text-foreground" : "text-muted-foreground"} />
        </motion.div>
      ))}
    </div>
  );
}

function GlobalNetwork() {
  const pulses = [0, 1, 2, 3, 4];
  return (
    <div className="relative flex h-full items-center justify-center">
      <Globe className="z-10 size-16 text-foreground/80" />
      {pulses.map((pulse) => (
        <motion.div
          key={pulse}
          className="absolute size-16 rounded-full border-2 border-primary/40"
          initial={{ scale: 0.5, opacity: 1 }}
          animate={{ scale: 3, opacity: 0 }}
          transition={{ duration: 3, repeat: Infinity, delay: pulse * 0.8, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}

const tile = "flex flex-col overflow-hidden rounded-xl border border-border bg-card p-6 text-foreground";

/** 21st.dev bento grid, retold for this library and this colour system. */
export function FeatureBento() {
  return (
    <MotionConfig reducedMotion="user">
      <section className="mx-auto w-full max-w-6xl px-4 py-16">
        <motion.p
          className="mb-6 text-sm font-medium tracking-[0.2em] text-muted-foreground uppercase"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          The whole package
        </motion.p>
        <div className="grid auto-rows-[200px] grid-cols-1 gap-4 md:grid-cols-6">
          <motion.div
            className={`${tile} md:col-span-2 md:row-span-2`}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex-1">
              <TypeTester />
            </div>
            <h3 className="font-heading text-xl">Typed ids</h3>
            <p className="text-sm text-muted-foreground">
              Thirty-one literal sound names. Autocomplete does the remembering.
            </p>
          </motion.div>
          <motion.div
            className={`${tile} md:col-span-2`}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex-1">
              <LayoutAnimation />
            </div>
            <h3 className="font-heading text-xl">One soundboard</h3>
            <p className="text-sm text-muted-foreground">
              The same files in the browser, in Node, and in the terminal.
            </p>
          </motion.div>
          <motion.div
            className={`${tile} md:col-span-2 md:row-span-2`}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex flex-1 items-center justify-center">
              <GlobalNetwork />
            </div>
            <h3 className="flex items-center gap-2 font-heading text-xl">
              <Globe /> Everywhere
            </h3>
            <p className="text-sm text-muted-foreground">ESM and CJS, plus a React hook when you want one.</p>
          </motion.div>
          <motion.div
            className={`${tile} md:col-span-2`}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex-1">
              <SpeedIndicator />
            </div>
            <h3 className="font-heading text-xl">Short on purpose</h3>
            <p className="text-sm text-muted-foreground">
              Most clips are about a second. Echo and airhorn linger.
            </p>
          </motion.div>
          <motion.div
            className={`${tile} md:col-span-3`}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex-1">
              <SealRow />
            </div>
            <h3 className="flex items-center gap-2 font-heading text-xl">
              <Lock /> MIT, audio included
            </h3>
            <p className="text-sm text-muted-foreground">Original Kokoro speech. No downloaded meme clips.</p>
          </motion.div>
          <motion.div
            className={`${tile} md:col-span-3`}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <div className="flex flex-1 items-center justify-center">
              <Smartphone className="size-16" />
            </div>
            <h3 className="font-heading text-xl">useBombaclart()</h3>
            <p className="text-sm text-muted-foreground">
              Optional React hook. It stops when the component goes away.
            </p>
          </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
}
