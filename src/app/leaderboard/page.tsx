import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock3 } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { games, leaderboardHref } from "@/lib/data";
import { formatScore } from "@/lib/leaderboard";
import { getLeaderboard } from "@/lib/supabase/queries";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "The top Pulse Arena players this season.",
};

export default async function LeaderboardPage() {
  const boards = await Promise.all(games.map(async (game) => ({
    game,
    result: await getLeaderboard(game.id, "all", 3),
  })));

  return (
    <div className="page-shell py-16 sm:py-24">
      <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-lime-300">Global ranking</p>
          <h1 className="mt-4 text-5xl font-semibold tracking-[-0.05em] sm:text-6xl">The best, right now.</h1>
          <p className="mt-5 text-lg leading-8 text-zinc-400">Top performances across every discipline in Season 01.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-zinc-500"><Clock3 className="size-4" /> Updates every 5 minutes</div>
      </div>

      <div className="mt-14 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {boards.map(({ game, result }) => (
          <section key={game.id} className="card overflow-hidden rounded-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.07] p-5">
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-zinc-600">{game.eyebrow}</p>
                <h2 className="mt-1 text-xl font-semibold">{game.name}</h2>
              </div>
              <game.Icon className="size-5 text-zinc-500" />
            </div>
            {result.rows.length ? result.rows.slice(0, 3).map((row) => (
              <Link key={row.userId} href={`/profile/${row.username}`} className={`grid grid-cols-[2rem_1fr_auto] items-center gap-3 border-b border-white/[0.06] px-5 py-4 last:border-0 ${row.isCurrentUser ? "bg-lime-300/[0.05]" : "hover:bg-white/[0.025]"}`}>
                <span className="font-mono text-xs text-zinc-600">{row.position}</span>
                <span className="flex min-w-0 items-center gap-2.5">
                  <Avatar avatarKey={row.avatarKey} size="sm" />
                  <span className="truncate text-sm">@{row.username}</span>
                </span>
                <span className="font-mono text-sm">{formatScore(game.id, row.score)}</span>
              </Link>
            )) : (
              <div className="px-5 py-12 text-center text-sm text-zinc-600">{result.error ?? "No scores yet. Be the first."}</div>
            )}
            <Link href={leaderboardHref(game.id)} className="flex items-center justify-between border-t border-white/[0.07] px-5 py-4 text-sm text-zinc-400 hover:text-white">
              Full leaderboard <ArrowRight className="size-4" />
            </Link>
          </section>
        ))}
      </div>
    </div>
  );
}
