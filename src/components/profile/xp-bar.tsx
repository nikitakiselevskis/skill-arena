"use client";

/**
 * Reusable season XP presentation.
 * No XP economy is implemented — values are optional placeholders only.
 */
export function XpBar({
  label = "Season XP",
  level = null,
  current = null,
  next = null,
}: {
  label?: string;
  level?: number | null;
  current?: number | null;
  next?: number | null;
}) {
  const hasData = level !== null && current !== null && next !== null && next > 0;
  const progress = hasData ? Math.min(100, Math.max(0, (current / next) * 100)) : 18;

  return (
    <section
      className="card rounded-[1.5rem] p-5 sm:p-6"
      aria-label={hasData ? `${label}: level ${level}, ${current} of ${next}` : `${label} placeholder`}
    >
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em] text-zinc-500">{label}</p>
          <p className="mt-2 text-lg font-semibold tracking-[-0.02em]">
            {hasData ? `Level ${level}` : "Level —"}
          </p>
        </div>
        <p className="font-mono text-sm text-zinc-500">
          {hasData ? `${current} / ${next}` : "Coming soon"}
        </p>
      </div>
      <div className="mt-5 h-2 overflow-hidden rounded-full bg-white/10 shadow-[inset_0_1px_2px_rgba(0,0,0,0.35)]">
        <div
          className={`h-full rounded-full transition-[width] duration-500 ${
            hasData ? "bg-lime-300 shadow-[0_0_18px_rgba(168,255,120,0.25)]" : "bg-white/20"
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>
      {!hasData && (
        <p className="mt-3 text-xs leading-5 text-zinc-500">
          XP progression UI is ready. Values will appear when season rewards go live.
        </p>
      )}
    </section>
  );
}
