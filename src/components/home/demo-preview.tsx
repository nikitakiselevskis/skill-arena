"use client";

import { motion, useReducedMotion } from "framer-motion";

/** Clearly labeled demo metrics — not live player data. */
const demoMetrics = [
  { label: "Reaction", value: "184 ms" },
  { label: "Quick Math", value: "18 correct" },
  { label: "Simon", value: "Level 12" },
  { label: "Example rank", value: "#84" },
] as const;

export function HomeDemoPreview() {
  const reduceMotion = useReducedMotion();

  return (
    <motion.aside
      className="card relative w-full max-w-md overflow-hidden rounded-[1.5rem] p-5 text-left sm:p-6"
      aria-label="Example performance preview"
      initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: reduceMotion ? 0 : 0.18, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-lime-300/[0.08] via-transparent to-cyan-300/[0.06]" aria-hidden="true" />
      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-zinc-500">
              Example dashboard
            </p>
            <p className="mt-1.5 text-sm text-zinc-300">Sample scores for illustration</p>
          </div>
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-zinc-400">
            Demo
          </span>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          {demoMetrics.map((metric, index) => (
            <motion.div
              key={metric.label}
              className="rounded-[1rem] border border-white/[0.08] bg-black/25 p-3.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
              initial={reduceMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: reduceMotion ? 0 : 0.28 + index * 0.05, duration: 0.3 }}
            >
              <p className="text-[0.6875rem] uppercase tracking-[0.14em] text-zinc-500">{metric.label}</p>
              <p className="mt-2 font-mono text-lg tracking-tight text-zinc-100 sm:text-xl">{metric.value}</p>
            </motion.div>
          ))}
        </div>
        <p className="mt-4 text-xs leading-5 text-zinc-500">
          Not live rankings. Your real scores appear after you play.
        </p>
      </div>
    </motion.aside>
  );
}
