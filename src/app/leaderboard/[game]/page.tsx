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
      <p className="eyebrow">Global ranking</p>
      <h1 className="heading-display mt-4 text-5xl sm:text-6xl">{gameLabels[gameId]} elite.</h1>
      <p className="lede mt-5 max-w-2xl text-lg">One best result per competitor. Every position is earned.</p>
      <nav className="my-10 flex gap-2.5 overflow-x-auto pb-1" aria-label="Game leaderboards">
        {games.map((item) => (
          <Link
            key={item.id}
            href={leaderboardHref(item.id)}
            className={`shrink-0 rounded-[0.875rem] border px-4 py-2.5 text-sm tracking-[-0.01em] transition duration-200 ${item.id === gameId ? "border-white bg-white text-black shadow-[0_1px_0_rgba(255,255,255,0.55)_inset]" : "border-white/10 text-zinc-500 hover:border-white/20 hover:bg-white/[0.03] hover:text-white"}`}
          >
            {item.name}
          </Link>
        ))}
      </nav>
      <LiveLeaderboard gameId={gameId} initialRows={initial.rows} initialHasMore={initial.hasMore} initialError={initial.error} />
    </div>
  );
}
