export function LeaderboardSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <div className="overflow-hidden rounded-[1.5rem] border border-white/[0.08]" role="status" aria-live="polite" aria-label="Loading rankings">
      <div className="grid grid-cols-[2.5rem_1fr_auto] gap-3 border-b border-white/[0.07] bg-white/[0.025] px-4 py-3.5 sm:grid-cols-[3rem_minmax(0,1fr)_4rem_6rem_5.5rem_7rem] sm:px-6">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className={`h-3 rounded bg-white/5 ${index > 2 ? "hidden sm:block" : ""}`} />
        ))}
      </div>
      {Array.from({ length: rows }, (_, index) => (
        <div
          key={index}
          className="grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 border-b border-white/[0.06] px-4 py-4 last:border-0 sm:grid-cols-[3rem_minmax(0,1fr)_4rem_6rem_5.5rem_7rem] sm:px-6"
        >
          <div className="h-4 w-6 rounded bg-white/5" />
          <div className="flex items-center gap-3">
            <div className="size-8 rounded-[0.625rem] bg-white/5" />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-3 w-28 rounded bg-white/5" />
              <div className="h-2.5 w-20 rounded bg-white/[0.04]" />
            </div>
          </div>
          <div className="hidden size-7 rounded-md bg-white/5 sm:block" />
          <div className="hidden h-5 w-12 rounded-full bg-white/5 sm:block" />
          <div className="hidden h-5 w-10 rounded-full bg-white/5 sm:block" />
          <div className="h-4 w-16 justify-self-end rounded bg-white/5" />
        </div>
      ))}
      <span className="sr-only">Loading leaderboard…</span>
    </div>
  );
}
