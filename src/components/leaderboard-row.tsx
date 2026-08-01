"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Avatar } from "@/components/avatar";
import { CountryPlaceholder } from "@/components/leaderboard/country-placeholder";
import { RankMovementBadge, type RankMovement } from "@/components/leaderboard/rank-movement";
import { formatScore, type LeaderboardRow } from "@/lib/leaderboard";
import type { GameId } from "@/lib/data";

type Variant = "full" | "compact" | "preview";

export function LeaderboardRowItem({
  row,
  gameId,
  variant = "full",
  padPosition = false,
  movement = null,
  showPersonalBest = false,
  countryCode = null,
}: {
  row: LeaderboardRow;
  gameId: GameId;
  variant?: Variant;
  padPosition?: boolean;
  movement?: RankMovement | null;
  showPersonalBest?: boolean;
  countryCode?: string | null;
}) {
  const reduceMotion = useReducedMotion();
  const position = padPosition
    ? String(row.position).padStart(2, "0")
    : String(row.position);
  const podiumTone = row.position === 1
    ? "text-amber-300"
    : row.position === 2
      ? "text-zinc-200"
      : row.position === 3
        ? "text-orange-300"
        : "text-zinc-500";

  if (variant === "compact") {
    return (
      <Link
        href={`/profile/${row.username}`}
        className={`grid grid-cols-[2rem_1fr_auto] items-center gap-3 border-b border-white/[0.06] px-5 py-4 last:border-0 transition-colors duration-200 ${
          row.isCurrentUser
            ? "bg-lime-300/[0.06] shadow-[inset_3px_0_0_rgba(168,255,120,0.55)]"
            : "hover:bg-white/[0.03]"
        }`}
      >
        <span className={`font-mono text-xs ${podiumTone}`}>{position}</span>
        <span className="flex min-w-0 items-center gap-2.5">
          <Avatar avatarKey={row.avatarKey} size="sm" decorative />
          <span className="truncate text-sm tracking-[-0.01em]">@{row.username}</span>
        </span>
        <span className="font-mono text-sm tracking-tight">{formatScore(gameId, row.score)}</span>
      </Link>
    );
  }

  if (variant === "preview") {
    return (
      <Link
        href={`/profile/${row.username}`}
        className={`grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 border-b border-white/[0.06] px-4 py-4 last:border-0 sm:px-6 transition-colors duration-200 ${
          row.isCurrentUser
            ? "bg-lime-300/[0.06] shadow-[inset_3px_0_0_rgba(168,255,120,0.55)]"
            : "hover:bg-white/[0.03]"
        }`}
      >
        <span className={`font-mono ${podiumTone}`}>{position}</span>
        <span className="flex min-w-0 items-center gap-3">
          <Avatar avatarKey={row.avatarKey} size="sm" decorative />
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium tracking-[-0.01em]">{row.displayName}</span>
            <span className="block truncate text-xs text-zinc-500">@{row.username}</span>
          </span>
        </span>
        <span className="font-mono text-sm tracking-tight">{formatScore(gameId, row.score)}</span>
      </Link>
    );
  }

  return (
    <motion.div
      layout={!reduceMotion}
      className={`grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-3 border-b border-white/[0.06] px-4 py-4 last:border-0 transition-[background-color,box-shadow] duration-200 sm:grid-cols-[3rem_minmax(0,1.4fr)_3.5rem_5.5rem_5rem_7rem] sm:gap-4 sm:px-6 ${
        row.isCurrentUser
          ? "bg-lime-300/[0.07] shadow-[inset_3px_0_0_rgba(168,255,120,0.65),0_0_28px_rgba(168,255,120,0.05)]"
          : "hover:bg-white/[0.035]"
      }`}
      initial={reduceMotion ? false : { opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      <span className={`font-mono text-sm ${podiumTone}`} aria-label={`Rank ${row.position}`}>
        {position}
      </span>

      <Link
        href={`/profile/${row.username}`}
        className="flex min-w-0 items-center gap-3 rounded-[0.625rem] transition-opacity duration-200 hover:opacity-90"
      >
        <Avatar avatarKey={row.avatarKey} size="sm" decorative />
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium tracking-[-0.01em] text-zinc-100">
            {row.displayName}
            {row.isCurrentUser ? " · you" : ""}
          </span>
          <span className="block truncate text-xs text-zinc-500">@{row.username}</span>
        </span>
      </Link>

      <div className="hidden sm:flex sm:justify-center">
        <CountryPlaceholder code={countryCode} />
      </div>

      <div className="hidden sm:flex sm:justify-center">
        <RankMovementBadge movement={movement} />
      </div>

      <div className="hidden sm:flex sm:justify-center">
        {showPersonalBest ? (
          <span className="rounded-full border border-amber-300/20 bg-amber-300/[0.08] px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-amber-100">
            PB
          </span>
        ) : (
          <span className="text-[10px] uppercase tracking-[0.14em] text-zinc-600">—</span>
        )}
      </div>

      <div className="text-right">
        <p className="font-mono text-sm tracking-tight text-zinc-100">
          {formatScore(gameId, row.score)}
        </p>
        <p className="mt-1 text-[10px] text-zinc-500 sm:hidden">
          {new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(row.achievedAt))}
        </p>
      </div>
    </motion.div>
  );
}
