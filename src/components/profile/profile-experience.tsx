"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  Flame,
  Medal,
  Sparkles,
  Trophy,
} from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Avatar } from "@/components/avatar";
import { AchievementGrid } from "@/components/profile/achievement-grid";
import { XpBar } from "@/components/profile/xp-bar";
import { gameHref, games, getGame, type GameId } from "@/lib/data";
import {
  formatScore,
  formatScoreDelta,
  improvementDelta,
  gameLabels,
} from "@/lib/leaderboard";
import {
  bestGlobalRank,
  computeStreaks,
  highlightStats,
  resolveAchievements,
} from "@/lib/profile-presentation";
import type { ArenaProfile, BestScore, RecentAttempt } from "@/lib/supabase/queries";

type ProfileExperienceProps = {
  profile: ArenaProfile;
  bests: BestScore[];
  attempts: RecentAttempt[];
  totalGames: number;
  ranks: Partial<Record<GameId, number>>;
  isOwner?: boolean;
  settings?: ReactNode;
};

function isLikelyPersonalBest(
  attempt: RecentAttempt,
  best: BestScore | undefined,
) {
  if (!best) return false;
  const scoreMatch = Math.abs(best.score - attempt.score) < 0.01;
  const timeMatch = Math.abs(
    new Date(best.achievedAt).getTime() - new Date(attempt.createdAt).getTime(),
  ) < 10_000;
  return scoreMatch && timeMatch;
}

export function ProfileExperience({
  profile,
  bests,
  attempts,
  totalGames,
  ranks,
  isOwner = false,
  settings,
}: ProfileExperienceProps) {
  const reduceMotion = useReducedMotion();
  const streaks = computeStreaks(attempts);
  const achievements = resolveAchievements({ bests, totalGames, streaks });
  const stats = highlightStats({
    bests,
    totalGames,
    streaks,
    recentCount: attempts.length,
  });
  const topRank = bestGlobalRank(ranks);
  const empty = totalGames === 0 && bests.length === 0;
  const memberSince = new Intl.DateTimeFormat("en", {
    month: "long",
    year: "numeric",
  }).format(new Date(profile.createdAt));

  const fade = reduceMotion
    ? { initial: false as const, animate: { opacity: 1 } }
    : {
      initial: { opacity: 0, y: 14 },
      animate: { opacity: 1, y: 0 },
    };

  return (
    <div className="page-shell py-12 sm:py-20">
      <motion.section
        className="card relative overflow-hidden rounded-[1.75rem] p-6 sm:p-8"
        {...fade}
        transition={{ duration: reduceMotion ? 0 : 0.4, ease: [0.22, 1, 0.36, 1] }}
        aria-label="Profile header"
      >
        <div
          className="pointer-events-none absolute inset-0 bg-gradient-to-br from-lime-300/[0.07] via-transparent to-cyan-300/[0.05]"
          aria-hidden="true"
        />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <Avatar avatarKey={profile.avatarKey} size="xl" />
            <div>
              <p className="eyebrow">{isOwner ? "Your arena identity" : "Public competitor"}</p>
              <h1 className="heading-display mt-3 text-4xl sm:text-5xl">{profile.displayName}</h1>
              <p className="mt-2 text-sm text-zinc-400">@{profile.username}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-xs text-zinc-500">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  Member since {memberSince}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
                  <Trophy className="size-3.5 text-lime-300" aria-hidden="true" />
                  {topRank ? `Best rank #${topRank}` : "Unranked"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5">
                  <Medal className="size-3.5" aria-hidden="true" />
                  {totalGames} games played
                </span>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/games" className="button-primary">
              {empty ? "Play your first game" : "Start a run"}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            {!isOwner && (
              <Link href="/games" className="button-secondary">
                Challenge this player
              </Link>
            )}
          </div>
        </div>
      </motion.section>

      {empty ? (
        <motion.section
          className="card mt-8 rounded-[1.5rem] px-6 py-16 text-center sm:px-10"
          {...fade}
          transition={{ delay: reduceMotion ? 0 : 0.08, duration: reduceMotion ? 0 : 0.35 }}
        >
          <Sparkles className="mx-auto size-7 text-lime-300" aria-hidden="true" />
          <h2 className="heading-section mt-6 text-3xl">Your profile starts with a run.</h2>
          <p className="lede mx-auto mt-4 max-w-lg">
            Play your first game to begin building your profile — personal bests, ranks, streaks, and achievements unlock as you compete.
          </p>
          <Link href="/games" className="button-primary mt-8">
            Enter the arena <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </motion.section>
      ) : (
        <>
          <motion.section
            className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-3"
            {...fade}
            transition={{ delay: reduceMotion ? 0 : 0.06, duration: reduceMotion ? 0 : 0.35 }}
            aria-label="Profile statistics"
          >
            {stats.map((stat) => (
              <article
                key={stat.id}
                className="rounded-[1.25rem] border border-white/[0.08] bg-white/[0.025] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]"
              >
                <p className="text-[0.6875rem] uppercase tracking-[0.16em] text-zinc-500">{stat.label}</p>
                <p className="mt-3 font-mono text-2xl tracking-tight text-zinc-100">{stat.value}</p>
                <p className="mt-2 text-xs text-zinc-500">{stat.hint}</p>
              </article>
            ))}
          </motion.section>

          <motion.div
            className="mt-8 grid gap-4 lg:grid-cols-[1.2fr_0.8fr]"
            {...fade}
            transition={{ delay: reduceMotion ? 0 : 0.1, duration: reduceMotion ? 0 : 0.35 }}
          >
            <XpBar />
            <section className="card rounded-[1.5rem] p-5 sm:p-6" aria-label="Streak summary">
              <div className="flex items-center gap-3">
                <span className="grid size-11 place-items-center rounded-[0.875rem] border border-amber-300/20 bg-amber-300/[0.08] text-amber-200">
                  <Flame className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-[0.6875rem] uppercase tracking-[0.16em] text-zinc-500">Streak</p>
                  <p className="mt-1 text-lg font-semibold tracking-[-0.02em]">
                    {streaks.current > 0 ? `${streaks.current}-day run` : "No active streak"}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-sm leading-6 text-zinc-500">
                Best streak {streaks.best > 0 ? `${streaks.best} day${streaks.best === 1 ? "" : "s"}` : "not set yet"}.
                Keep playing daily to keep the fire lit.
              </p>
            </section>
          </motion.div>
        </>
      )}

      <motion.div
        className="mt-14"
        {...fade}
        transition={{ delay: reduceMotion ? 0 : 0.12, duration: reduceMotion ? 0 : 0.35 }}
      >
        <AchievementGrid achievements={achievements} />
      </motion.div>

      <motion.section
        className="mt-14"
        {...fade}
        transition={{ delay: reduceMotion ? 0 : 0.14, duration: reduceMotion ? 0 : 0.35 }}
        aria-labelledby="profile-bests-heading"
      >
        <div className="mb-5">
          <p className="eyebrow">Personal records</p>
          <h2 id="profile-bests-heading" className="heading-section mt-3 text-2xl sm:text-3xl">
            Personal bests
          </h2>
        </div>
        <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {games.map((game, index) => {
            const best = bests.find((item) => item.gameId === game.id);
            const Icon = game.Icon;
            return (
              <motion.article
                key={game.id}
                className="card card-interactive group relative overflow-hidden rounded-[1.5rem] p-5 sm:p-6"
                initial={reduceMotion ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: reduceMotion ? 0 : 0.05 + index * 0.03, duration: 0.3 }}
              >
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${game.accent} opacity-40 transition-opacity duration-300 group-hover:opacity-70`}
                  aria-hidden="true"
                />
                <div className="relative">
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid size-11 place-items-center rounded-[0.875rem] border border-white/10 bg-black/25">
                      <Icon className="size-5 text-zinc-200" aria-hidden="true" />
                    </span>
                    <p className="text-xs text-zinc-500">
                      {ranks[game.id] ? `#${ranks[game.id]}` : "Unranked"}
                    </p>
                  </div>
                  <h3 className="mt-8 text-lg font-semibold tracking-[-0.02em]">{game.name}</h3>
                  <p className="mt-2 font-mono text-2xl tracking-tight">
                    {best ? formatScore(game.id, best.score) : "No score"}
                  </p>
                  <p className="mt-2 text-xs text-zinc-500">
                    {best
                      ? `Set ${new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(best.achievedAt))}`
                      : "Play to claim this board"}
                  </p>
                  <Link
                    href={gameHref(game.id)}
                    className="button-secondary mt-6 min-h-10 w-full px-4 py-2 text-sm"
                  >
                    Play
                  </Link>
                </div>
              </motion.article>
            );
          })}
        </div>
      </motion.section>

      <motion.section
        className="mt-14"
        {...fade}
        transition={{ delay: reduceMotion ? 0 : 0.16, duration: reduceMotion ? 0 : 0.35 }}
        aria-labelledby="profile-activity-heading"
      >
        <div className="mb-5">
          <p className="eyebrow">History</p>
          <h2 id="profile-activity-heading" className="heading-section mt-3 text-2xl sm:text-3xl">
            Recent activity
          </h2>
        </div>
        <div className="overflow-hidden rounded-[1.5rem] border border-white/[0.08] shadow-[0_18px_48px_rgba(0,0,0,0.2)]">
          {attempts.length ? attempts.slice(0, 10).map((attempt) => {
            const best = bests.find((item) => item.gameId === attempt.gameId);
            const personalBest = isLikelyPersonalBest(attempt, best);
            const sameGameAttempts = attempts.filter((item) => item.gameId === attempt.gameId);
            const indexInGame = sameGameAttempts.findIndex((item) => item.id === attempt.id);
            const previous = sameGameAttempts[indexInGame + 1];
            const delta = previous
              ? improvementDelta(attempt.gameId, attempt.score, previous.score)
              : null;

            return (
              <div
                key={attempt.id}
                className="grid grid-cols-1 gap-3 border-b border-white/[0.06] px-5 py-4 last:border-0 sm:grid-cols-[1.2fr_1fr_auto] sm:items-center sm:gap-4"
              >
                <div>
                  <p className="text-sm font-medium tracking-[-0.01em]">
                    {gameLabels[attempt.gameId] ?? getGame(attempt.gameId).name}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {new Intl.DateTimeFormat("en", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    }).format(new Date(attempt.createdAt))}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-sm text-zinc-100">
                    {formatScore(attempt.gameId, attempt.score)}
                  </span>
                  {personalBest && (
                    <span className="rounded-full border border-amber-300/25 bg-amber-300/[0.08] px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-amber-100">
                      Personal best
                    </span>
                  )}
                  {delta !== null && delta > 0 && (
                    <span className="rounded-full border border-lime-300/20 bg-lime-300/[0.08] px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-lime-100">
                      Improved {formatScoreDelta(attempt.gameId, delta)}
                    </span>
                  )}
                </div>
                <Link
                  href={gameHref(attempt.gameId)}
                  className="text-sm text-zinc-500 transition-colors duration-200 hover:text-white sm:text-right"
                >
                  Replay
                </Link>
              </div>
            );
          }) : (
            <div className="px-6 py-16 text-center">
              <p className="font-medium text-zinc-300">No recent sessions yet.</p>
              <p className="mt-2 text-sm text-zinc-500">
                Complete any game to begin your record.
              </p>
            </div>
          )}
        </div>
      </motion.section>

      {isOwner && settings && (
        <motion.section
          className="mt-14"
          {...fade}
          transition={{ delay: reduceMotion ? 0 : 0.18, duration: reduceMotion ? 0 : 0.35 }}
          aria-labelledby="profile-settings-heading"
        >
          <h2 id="profile-settings-heading" className="heading-section mb-5 text-2xl">
            Profile settings
          </h2>
          {settings}
        </motion.section>
      )}
    </div>
  );
}
