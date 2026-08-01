import { LeaderboardRowItem } from "@/components/leaderboard-row";
import type { LeaderboardRow } from "@/lib/leaderboard";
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
        <LeaderboardRowItem
          key={row.userId}
          row={row}
          gameId={gameId}
          variant="preview"
          padPosition
        />
      )) : (
        <div className="px-6 py-16 text-center">
          <p className="text-sm text-zinc-400">{error ?? "No ranked scores yet."}</p>
          <p className="mt-2 text-xs text-zinc-500">The first completed run takes the lead.</p>
        </div>
      )}
    </div>
  );
}
