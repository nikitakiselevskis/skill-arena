"use client";

import Link from "next/link";
import { Crown } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { Avatar } from "@/components/avatar";
import { CountryPlaceholder } from "@/components/leaderboard/country-placeholder";
import { formatScore, type LeaderboardRow } from "@/lib/leaderboard";
import type { GameId } from "@/lib/data";

const podiumStyles = [
  {
    place: 1,
    label: "Gold",
    order: "sm:order-2",
    height: "sm:pt-4 sm:pb-8",
    ring: "border-amber-300/35",
    glow: "from-amber-300/20 via-amber-200/5 to-transparent",
    accent: "text-amber-200",
    badge: "bg-amber-300 text-black",
  },
  {
    place: 2,
    label: "Silver",
    order: "sm:order-1",
    height: "sm:pt-8 sm:pb-6",
    ring: "border-zinc-300/30",
    glow: "from-zinc-200/15 via-zinc-100/5 to-transparent",
    accent: "text-zinc-200",
    badge: "bg-zinc-200 text-black",
  },
  {
    place: 3,
    label: "Bronze",
    order: "sm:order-3",
    height: "sm:pt-10 sm:pb-5",
    ring: "border-orange-300/30",
    glow: "from-orange-300/18 via-orange-200/5 to-transparent",
    accent: "text-orange-200",
    badge: "bg-orange-300 text-black",
  },
] as const;

export function LeaderboardPodium({
  rows,
  gameId,
}: {
  rows: LeaderboardRow[];
  gameId: GameId;
}) {
  const reduceMotion = useReducedMotion();
  const topThree = [1, 2, 3]
    .map((place) => ({
      style: podiumStyles.find((item) => item.place === place)!,
      row: rows.find((row) => row.position === place),
    }))
    .filter((item) => item.row);

  if (!topThree.length) return null;

  // Visual order on desktop: 2, 1, 3
  const visual = [
    topThree.find((item) => item.style.place === 2),
    topThree.find((item) => item.style.place === 1),
    topThree.find((item) => item.style.place === 3),
  ].filter((item): item is NonNullable<typeof item> => Boolean(item));

  return (
    <div className="mb-6 grid gap-3 sm:grid-cols-3 sm:items-end" aria-label="Top three competitors">
      {visual.map(({ style, row }, index) => {
        if (!row) return null;
        return (
          <motion.article
            key={row.userId}
            className={`card relative overflow-hidden rounded-[1.5rem] p-5 ${style.order} ${style.height} ${
              row.isCurrentUser ? "ring-1 ring-lime-300/30" : ""
            }`}
            initial={reduceMotion ? false : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: reduceMotion ? 0 : index * 0.06, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className={`pointer-events-none absolute inset-0 bg-gradient-to-b ${style.glow}`} aria-hidden="true" />
            <div className="relative flex flex-col items-center text-center">
              <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] ${style.badge}`}>
                {style.place === 1 && <Crown className="size-3" aria-hidden="true" />}
                {style.label}
              </span>
              <Link
                href={`/profile/${row.username}`}
                className={`mt-5 rounded-[1.25rem] border p-1 transition duration-200 hover:scale-[1.02] ${style.ring}`}
              >
                <Avatar avatarKey={row.avatarKey} size={style.place === 1 ? "lg" : "md"} decorative />
              </Link>
              <Link href={`/profile/${row.username}`} className="mt-4 block min-w-0">
                <p className="truncate text-base font-semibold tracking-[-0.02em] text-zinc-100">
                  {row.displayName}
                  {row.isCurrentUser ? " · you" : ""}
                </p>
                <p className="mt-1 truncate text-xs text-zinc-500">@{row.username}</p>
              </Link>
              <div className="mt-3">
                <CountryPlaceholder />
              </div>
              <p className={`mt-4 font-mono text-2xl tracking-tight ${style.accent}`}>
                {formatScore(gameId, row.score)}
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-[0.16em] text-zinc-500">#{style.place}</p>
            </div>
          </motion.article>
        );
      })}
    </div>
  );
}
