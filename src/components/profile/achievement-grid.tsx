"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ProfileAchievement } from "@/lib/profile-presentation";

export function AchievementGrid({ achievements }: { achievements: ProfileAchievement[] }) {
  const reduceMotion = useReducedMotion();

  return (
    <section aria-labelledby="profile-achievements-heading">
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Milestones</p>
          <h2 id="profile-achievements-heading" className="heading-section mt-3 text-2xl sm:text-3xl">
            Achievements
          </h2>
        </div>
        <p className="text-sm text-zinc-500">
          {achievements.filter((item) => item.unlocked).length}/{achievements.length} unlocked
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {achievements.map((achievement, index) => (
          <motion.article
            key={achievement.id}
            className={`rounded-[1.25rem] border p-4 sm:p-5 ${
              achievement.unlocked
                ? "border-lime-300/20 bg-lime-300/[0.05] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
                : "border-white/[0.07] bg-white/[0.02] opacity-75"
            }`}
            initial={reduceMotion ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: reduceMotion ? 0 : index * 0.04, duration: 0.3 }}
            aria-label={`${achievement.label}: ${achievement.unlocked ? "unlocked" : "locked"}`}
          >
            <div className="flex items-start gap-3">
              <span
                className={`grid size-11 place-items-center rounded-[0.875rem] border text-lg ${
                  achievement.unlocked
                    ? "border-lime-300/25 bg-lime-300/10"
                    : "border-white/10 bg-black/20 grayscale"
                }`}
                aria-hidden="true"
              >
                {achievement.icon}
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium tracking-[-0.01em]">{achievement.label}</h3>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] ${
                    achievement.unlocked
                      ? "bg-lime-300/15 text-lime-200"
                      : "bg-white/5 text-zinc-500"
                  }`}
                  >
                    {achievement.unlocked ? "Unlocked" : "Locked"}
                  </span>
                </div>
                <p className="mt-1.5 text-sm leading-6 text-zinc-500">{achievement.description}</p>
              </div>
            </div>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
