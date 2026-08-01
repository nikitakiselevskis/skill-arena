"use client";

import { useMemo, useState, useTransition } from "react";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { LeaderboardRowItem } from "@/components/leaderboard-row";
import { LeaderboardEmpty } from "@/components/leaderboard/leaderboard-empty";
import { LeaderboardPodium } from "@/components/leaderboard/leaderboard-podium";
import { LeaderboardSearch } from "@/components/leaderboard/leaderboard-search";
import { LeaderboardSkeleton } from "@/components/leaderboard/leaderboard-skeleton";
import { PeriodToggle } from "@/components/leaderboard/period-toggle";
import type { LeaderboardRow, RankingPeriod } from "@/lib/leaderboard";
import type { GameId } from "@/lib/data";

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
  const reduceMotion = useReducedMotion();
  const [period, setPeriod] = useState<RankingPeriod>("all");
  const [rows, setRows] = useState(initialRows);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError ?? "");
  const [query, setQuery] = useState("");
  const [isPending, startTransition] = useTransition();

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
    setQuery("");
    void load(nextPeriod, false);
  }

  const ordered = useMemo(
    () => [...rows].sort((a, b) => a.position - b.position),
    [rows],
  );

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return ordered;
    return ordered.filter((row) => (
      row.username.toLowerCase().includes(needle)
      || row.displayName.toLowerCase().includes(needle)
    ));
  }, [ordered, query]);

  const podiumRows = query.trim() ? [] : filtered.filter((row) => row.position <= 3);
  const listRows = query.trim()
    ? filtered
    : filtered.filter((row) => row.position > 3);

  const showSkeleton = loading && rows.length === 0;
  const showEmpty = !loading && ordered.length === 0;
  const showNoMatches = !loading && ordered.length > 0 && filtered.length === 0;

  return (
    <section>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-[-0.02em]">Global standings</h2>
          <p className="mt-1 text-sm text-zinc-500">
            {period === "all" ? "All-time personal bests" : period === "weekly" ? "Best runs this week" : "Best runs today"}
          </p>
        </div>
        <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center lg:w-auto">
          <LeaderboardSearch
            value={query}
            onChange={(value) => startTransition(() => setQuery(value))}
          />
          <PeriodToggle value={period} onChange={choosePeriod} disabled={loading} />
        </div>
      </div>

      {error && (
        <div role="alert" className="mb-4 flex items-center gap-2 rounded-[0.875rem] border border-amber-300/20 bg-amber-300/[0.05] p-4 text-sm text-amber-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]">
          <AlertCircle className="size-4 shrink-0" aria-hidden="true" /> {error}
        </div>
      )}

      {showSkeleton && <LeaderboardSkeleton />}

      {showEmpty && (
        <LeaderboardEmpty
          gameId={gameId}
          message={error ? "Rankings unavailable right now." : "No scores in this period."}
        />
      )}

      {!showSkeleton && !showEmpty && (
        <AnimatePresence mode="wait">
          <motion.div
            key={`${period}-${query}`}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -6 }}
            transition={{ duration: 0.28 }}
            className={isPending ? "opacity-80" : undefined}
          >
            {podiumRows.length > 0 && (
              <LeaderboardPodium rows={podiumRows} gameId={gameId} />
            )}

            {showNoMatches ? (
              <div className="rounded-[1.5rem] border border-white/[0.08] px-6 py-14 text-center">
                <p className="font-medium text-zinc-300">No players match “{query.trim()}”.</p>
                <p className="mt-2 text-sm text-zinc-500">Try another username or clear the search.</p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-[1.5rem] border border-white/[0.08] shadow-[0_18px_48px_rgba(0,0,0,0.22),inset_0_1px_0_rgba(255,255,255,0.03)]">
                <div className="grid grid-cols-[2.5rem_minmax(0,1fr)_auto] gap-3 border-b border-white/[0.07] bg-white/[0.025] px-4 py-3.5 text-[10px] uppercase tracking-[0.14em] text-zinc-500 sm:grid-cols-[3rem_minmax(0,1.4fr)_3.5rem_5.5rem_5rem_7rem] sm:gap-4 sm:px-6">
                  <span>#</span>
                  <span>Player</span>
                  <span className="hidden sm:block sm:text-center">Region</span>
                  <span className="hidden sm:block sm:text-center">Trend</span>
                  <span className="hidden sm:block sm:text-center">Mark</span>
                  <span className="text-right">Score</span>
                </div>

                {listRows.map((row, index) => {
                  const previous = listRows[index - 1];
                  const separated = row.isCurrentUser && previous && row.position > previous.position + 1;
                  return (
                    <div key={row.userId}>
                      {separated && (
                        <div className="border-b border-white/[0.06] px-6 py-2 text-center text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                          Your position
                        </div>
                      )}
                      <LeaderboardRowItem
                        row={row}
                        gameId={gameId}
                        variant="full"
                        showPersonalBest={period === "all"}
                        movement={null}
                      />
                    </div>
                  );
                })}

                {loading && rows.length > 0 && (
                  <div className="border-t border-white/[0.06] px-6 py-4" aria-hidden="true">
                    <div className="h-4 w-1/3 animate-pulse rounded bg-white/5" />
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      )}

      {hasMore && !showEmpty && !query.trim() && (
        <button
          type="button"
          disabled={loading}
          onClick={() => void load(period, true)}
          className="button-secondary mx-auto mt-5 flex min-w-36 disabled:opacity-60"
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
