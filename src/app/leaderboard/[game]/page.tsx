import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LiveLeaderboard } from "@/components/live-leaderboard";
import { games, leaderboardHref } from "@/lib/data";
import { gameLabels, resolveGameId } from "@/lib/leaderboard";
import { getLeaderboard } from "@/lib/supabase/queries";

export async function generateMetadata({ params }: { params: Promise<{ game: string }> }): Promise<Metadata> {
  const { game } = await params;
  const gameId = resolveGameId(game);
  return gameId
    ? { title: `${gameLabels[gameId]} leaderboard`, description: `Daily, weekly, and all-time ${gameLabels[gameId]} rankings.` }
    : {};
}

export default async function GameLeaderboardPage({ params }: { params: Promise<{ game: string }> }) {
  const { game } = await params;
  const gameId = resolveGameId(game);
  if (!gameId) notFound();
  const initial = await getLeaderboard(gameId, "all");

  return (
    <div className="page-shell py-16 sm:py-24">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-lime-300">Global ranking</p>
      <h1 className="mt-4 text-5xl font-semibold tracking-[-0.05em] sm:text-6xl">{gameLabels[gameId]} elite.</h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-zinc-400">One best result per competitor. Every position is earned.</p>
      <nav className="my-10 flex gap-2 overflow-x-auto pb-1" aria-label="Game leaderboards">
        {games.map((item) => (
          <Link
            key={item.id}
            href={leaderboardHref(item.id)}
            className={`rounded-xl border px-4 py-2.5 text-sm ${item.id === gameId ? "border-white bg-white text-black" : "border-white/10 text-zinc-500 hover:text-white"}`}
          >
            {item.name}
          </Link>
        ))}
      </nav>
      <LiveLeaderboard gameId={gameId} initialRows={initial.rows} initialHasMore={initial.hasMore} initialError={initial.error} />
    </div>
  );
}
