"use client";

import { useState } from "react";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { LeaderboardRowItem } from "@/components/leaderboard-row";
import type { LeaderboardRow, RankingPeriod } from "@/lib/leaderboard";
import type { GameId } from "@/lib/data";

const periods: Array<{ value: RankingPeriod; label: string }> = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "all", label: "All time" },
];

export function LiveLeaderboard({
  gameId,
  initialRows,
  initialHasMore,
  initialError,
}: {
  gameId: GameId;
  initialRows: LeaderboardRow[];
  initialHasMore: boolean;
  initialError?: string;
}) {
  const [period, setPeriod] = useState<RankingPeriod>("all");
  const [rows, setRows] = useState(initialRows);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError ?? "");

  async function load(nextPeriod: RankingPeriod, append: boolean) {
    setLoading(true);
    setError("");
    const offset = append ? rows.filter((row) => !row.isCurrentUser).length : 0;
    try {
      const response = await fetch(`/api/leaderboard?game=${gameId}&period=${nextPeriod}&offset=${offset}`);
      const payload = await response.json() as { rows?: LeaderboardRow[]; hasMore?: boolean; error?: string };
      if (!response.ok) throw new Error(payload.error ?? "Could not load rankings.");
      const incoming = payload.rows ?? [];
      setRows((current) => {
        if (!append) return incoming;
        const merged = [...current, ...incoming];
        return merged.filter((row, index) => merged.findIndex((candidate) => candidate.userId === row.userId) === index);
      });
      setHasMore(Boolean(payload.hasMore));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Could not load rankings.");
    } finally {
      setLoading(false);
    }
  }

  function choosePeriod(nextPeriod: RankingPeriod) {
    if (nextPeriod === period || loading) return;
    setPeriod(nextPeriod);
    void load(nextPeriod, false);
  }

  const ordered = [...rows].sort((a, b) => a.position - b.position);

  return (
    <section>
      <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="text-xl font-semibold">Global standings</h2>
        <div className="flex rounded-[0.875rem] border border-white/[0.08] bg-white/[0.025] p-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]" role="group" aria-label="Ranking period">
          {periods.map((item) => (
            <button
              type="button"
              key={item.value}
              onClick={() => choosePeriod(item.value)}
              aria-pressed={period === item.value}
              className={`flex-1 rounded-[0.7rem] px-3.5 py-2 text-xs tracking-wide transition duration-200 sm:flex-none ${period === item.value ? "bg-white text-black shadow-[0_1px_0_rgba(255,255,255,0.55)_inset]" : "text-zinc-400 hover:bg-white/[0.04] hover:text-white"}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div role="alert" className="mb-4 flex items-center gap-2 rounded-[0.875rem] border border-amber-300/20 bg-amber-300/[0.05] p-4 text-sm text-amber-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" /> {error}
        </div>
      )}

      <div className="overflow-hidden rounded-[1.5rem] border border-white/[0.08] shadow-[0_18px_48px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.03)]">
        <div className="grid grid-cols-[2.5rem_1fr_auto] gap-3 border-b border-white/[0.07] bg-white/[0.025] px-4 py-3.5 text-xs uppercase tracking-[0.14em] text-zinc-500 sm:grid-cols-[3rem_1fr_9rem_8rem] sm:px-6">
          <span>#</span><span>Player</span><span className="hidden sm:block">Achieved</span><span className="text-right">Best</span>
        </div>
        {loading && rows.length === 0 ? (
          <div className="grid min-h-48 place-items-center text-sm text-zinc-400" role="status">
            <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
          </div>
        ) : ordered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-medium text-zinc-300">No scores in this period.</p>
            <p className="mt-2 text-sm text-zinc-500">Complete a run to claim the first position.</p>
          </div>
        ) : ordered.map((row, index) => {
          const previous = ordered[index - 1];
          const separated = row.isCurrentUser && previous && row.position > previous.position + 1;
          return (
            <div key={row.userId}>
              {separated && (
                <div className="border-b border-white/[0.06] px-6 py-2 text-center text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                  Your position
                </div>
              )}
              <LeaderboardRowItem row={row} gameId={gameId} variant="full" />
            </div>
          );
        })}
      </div>
      {hasMore && (
        <button
          type="button"
          disabled={loading}
          onClick={() => void load(period, true)}
          className="button-secondary mx-auto mt-5 flex min-w-32 disabled:opacity-60"
        >
          {loading ? (
            <>
              <LoaderCircle className="size-4 animate-spin" aria-hidden="true" /> Loading…
            </>
          ) : (
            "Load more"
          )}
        </button>
      )}
    </section>
  );
}
