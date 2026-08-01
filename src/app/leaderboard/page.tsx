import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock3 } from "lucide-react";
import { LeaderboardRowItem } from "@/components/leaderboard-row";
import { games, leaderboardHref } from "@/lib/data";
import { getLeaderboard } from "@/lib/supabase/queries";

export const metadata: Metadata = {
  title: "Leaderboard",
  description: "The top Pulse Arena players this season across every skill game.",
  alternates: { canonical: "/leaderboard" },
};

export const revalidate = 300;

export default async function LeaderboardPage() {
  const boards = await Promise.all(games.map(async (game) => ({
    game,
    result: await getLeaderboard(game.id, "all", 3),
  })));

  return (
    <div className="page-shell py-16 sm:py-24">
      <div className="flex flex-col gap-8 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <p className="eyebrow">Global ranking</p>
          <h1 className="heading-display mt-4 text-5xl sm:text-6xl">The best, right now.</h1>
          <p className="lede mt-5 text-lg">Top performances across every discipline in Season 01.</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-zinc-400">
          <Clock3 className="size-4" aria-hidden="true" /> Updates every 5 minutes
        </div>
      </div>

      <div className="mt-14 grid gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-3">
        {boards.map(({ game, result }) => (
          <section key={game.id} className="card overflow-hidden rounded-[1.5rem]">
            <div className="flex items-center justify-between border-b border-white/[0.07] p-5 sm:p-6">
              <div>
                <p className="text-[0.6875rem] uppercase tracking-[0.18em] text-zinc-500">{game.eyebrow}</p>
                <h2 className="mt-1.5 text-xl font-semibold tracking-[-0.02em]">{game.name}</h2>
              </div>
              <game.Icon className="size-5 text-zinc-400" aria-hidden="true" />
            </div>
            {result.rows.length ? result.rows.slice(0, 3).map((row) => (
              <LeaderboardRowItem
                key={row.userId}
                row={row}
                gameId={game.id}
                variant="compact"
                showPersonalBest
              />
            )) : (
              <div className="px-5 py-12 text-center">
                <p className="text-sm text-zinc-400">{result.error ?? "No scores yet."}</p>
                <p className="mt-2 text-xs text-zinc-500">Be the first to claim this board.</p>
              </div>
            )}
            <Link
              href={leaderboardHref(game.id)}
              className="flex items-center justify-between border-t border-white/[0.07] px-5 py-4 text-sm text-zinc-400 transition duration-200 hover:bg-white/[0.02] hover:text-white"
            >
              Full leaderboard <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </section>
        ))}
      </div>
    </div>
  );
}
