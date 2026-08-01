"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { Avatar } from "@/components/avatar";
import { formatScore, type LeaderboardRow, type RankingPeriod } from "@/lib/leaderboard";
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
        <div className="flex rounded-xl border border-white/[0.08] bg-white/[0.025] p-1" aria-label="Ranking period">
          {periods.map((item) => (
            <button
              type="button"
              key={item.value}
              onClick={() => choosePeriod(item.value)}
              aria-pressed={period === item.value}
              className={`flex-1 rounded-lg px-3 py-2 text-xs transition sm:flex-none ${period === item.value ? "bg-white text-black" : "text-zinc-500 hover:text-white"}`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div role="alert" className="mb-4 flex items-center gap-2 rounded-xl border border-amber-300/20 bg-amber-300/[0.05] p-4 text-sm text-amber-100">
          <AlertCircle className="size-4 shrink-0" /> {error}
        </div>
      )}

      <div className="overflow-hidden rounded-2xl border border-white/[0.08]">
        <div className="grid grid-cols-[2.5rem_1fr_auto] gap-3 border-b border-white/[0.07] bg-white/[0.025] px-4 py-3 text-xs uppercase tracking-wider text-zinc-600 sm:grid-cols-[3rem_1fr_9rem_8rem] sm:px-6">
          <span>#</span><span>Player</span><span className="hidden sm:block">Achieved</span><span className="text-right">Best</span>
        </div>
        {loading && rows.length === 0 ? (
          <div className="grid min-h-48 place-items-center text-sm text-zinc-500"><LoaderCircle className="size-5 animate-spin" /></div>
        ) : ordered.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="font-medium text-zinc-300">No scores in this period.</p>
            <p className="mt-2 text-sm text-zinc-600">Complete a run to claim the first position.</p>
          </div>
        ) : ordered.map((row, index) => {
          const previous = ordered[index - 1];
          const separated = row.isCurrentUser && previous && row.position > previous.position + 1;
          return (
            <div key={row.userId}>
              {separated && <div className="border-b border-white/[0.06] px-6 py-2 text-center text-[10px] uppercase tracking-[0.18em] text-zinc-700">Your position</div>}
              <div className={`grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 border-b border-white/[0.06] px-4 py-4 last:border-0 sm:grid-cols-[3rem_1fr_9rem_8rem] sm:px-6 ${row.isCurrentUser ? "bg-lime-300/[0.055]" : ""}`}>
                <span className={row.position <= 3 ? "font-mono text-lime-300" : "font-mono text-zinc-600"}>{row.position}</span>
                <Link href={`/profile/${row.username}`} className="flex min-w-0 items-center gap-3">
                  <Avatar avatarKey={row.avatarKey} size="sm" />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium text-zinc-100">{row.displayName}</span>
                    <span className="block truncate text-xs text-zinc-600">@{row.username}{row.isCurrentUser ? " · you" : ""}</span>
                  </span>
                </Link>
                <span className="hidden text-xs text-zinc-600 sm:block">{new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(row.achievedAt))}</span>
                <span className="text-right font-mono text-sm text-zinc-200">{formatScore(gameId, row.score)}</span>
              </div>
            </div>
          );
        })}
      </div>
      {hasMore && (
        <button type="button" disabled={loading} onClick={() => void load(period, true)} className="button-secondary mx-auto mt-5 flex min-w-32 disabled:opacity-60">
          {loading ? <><LoaderCircle className="size-4 animate-spin" /> Loading…</> : "Load more"}
        </button>
      )}
    </section>
  );
}
