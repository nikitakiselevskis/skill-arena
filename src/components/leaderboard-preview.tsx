import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { formatScore, type LeaderboardRow } from "@/lib/leaderboard";
import type { GameId } from "@/lib/data";

export function LeaderboardPreview({
  rows,
  gameId,
  error,
}: {
  rows: LeaderboardRow[];
  gameId: GameId;
  error?: string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/[0.08]">
      {rows.length ? rows.map((row) => (
        <Link key={row.userId} href={`/profile/${row.username}`} className={`grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 border-b border-white/[0.06] px-4 py-4 last:border-0 sm:px-6 ${row.isCurrentUser ? "bg-lime-300/[0.05]" : "hover:bg-white/[0.025]"}`}>
          <span className={row.position <= 3 ? "font-mono text-lime-300" : "font-mono text-zinc-600"}>{String(row.position).padStart(2, "0")}</span>
          <span className="flex min-w-0 items-center gap-3">
            <Avatar avatarKey={row.avatarKey} size="sm" />
            <span className="min-w-0"><span className="block truncate text-sm font-medium">{row.displayName}</span><span className="block truncate text-xs text-zinc-600">@{row.username}</span></span>
          </span>
          <span className="font-mono text-sm">{formatScore(gameId, row.score)}</span>
        </Link>
      )) : (
        <div className="px-6 py-16 text-center"><p className="text-sm text-zinc-400">{error ?? "No ranked scores yet."}</p><p className="mt-2 text-xs text-zinc-600">The first completed run takes the lead.</p></div>
      )}
    </div>
  );
}
