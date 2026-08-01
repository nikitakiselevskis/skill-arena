"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { RankingPeriod } from "@/lib/leaderboard";

const periods: Array<{ value: RankingPeriod; label: string }> = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "all", label: "All time" },
];

export function PeriodToggle({
  value,
  onChange,
  disabled = false,
}: {
  value: RankingPeriod;
  onChange: (period: RankingPeriod) => void;
  disabled?: boolean;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <div
      className="relative flex rounded-[0.875rem] border border-white/[0.08] bg-white/[0.025] p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]"
      role="group"
      aria-label="Ranking period"
    >
      {periods.map((item) => {
        const active = value === item.value;
        return (
          <button
            type="button"
            key={item.value}
            disabled={disabled}
            onClick={() => onChange(item.value)}
            aria-pressed={active}
            className={`relative z-10 flex-1 rounded-[0.7rem] px-3.5 py-2 text-xs tracking-wide transition-colors duration-200 sm:flex-none ${
              active ? "text-black" : "text-zinc-400 hover:text-white"
            } disabled:cursor-wait disabled:opacity-70`}
          >
            {active && (
              <motion.span
                layoutId={reduceMotion ? undefined : "period-pill"}
                className="absolute inset-0 -z-10 rounded-[0.7rem] bg-white shadow-[0_1px_0_rgba(255,255,255,0.55)_inset]"
                transition={{ type: "spring", stiffness: 380, damping: 32 }}
              />
            )}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}
