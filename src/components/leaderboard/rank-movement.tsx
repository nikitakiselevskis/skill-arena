/**
 * Reusable rank-delta presentation.
 * Backend movement data is not wired yet — pass `movement` when available.
 */

export type RankMovement =
  | { kind: "up"; value: number }
  | { kind: "down"; value: number }
  | { kind: "new" }
  | { kind: "same" };

export function RankMovementBadge({
  movement,
  className = "",
}: {
  movement?: RankMovement | null;
  className?: string;
}) {
  if (!movement || movement.kind === "same") {
    return (
      <span
        className={`inline-flex min-w-[2.75rem] justify-center rounded-full border border-white/5 bg-white/[0.02] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-zinc-600 ${className}`}
        aria-label="Rank unchanged"
      >
        —
      </span>
    );
  }

  if (movement.kind === "new") {
    return (
      <span
        className={`inline-flex min-w-[2.75rem] justify-center rounded-full border border-sky-300/25 bg-sky-300/[0.08] px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-sky-100 ${className}`}
        aria-label="New on the leaderboard"
      >
        NEW
      </span>
    );
  }

  if (movement.kind === "up") {
    return (
      <span
        className={`inline-flex min-w-[2.75rem] justify-center rounded-full border border-lime-300/25 bg-lime-300/[0.08] px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] text-lime-200 ${className}`}
        aria-label={`Up ${movement.value} places`}
      >
        ↑ +{Math.abs(movement.value)}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex min-w-[2.75rem] justify-center rounded-full border border-rose-300/20 bg-rose-300/[0.06] px-2 py-0.5 font-mono text-[10px] tracking-[0.08em] text-rose-200 ${className}`}
      aria-label={`Down ${movement.value} places`}
    >
      ↓ -{Math.abs(movement.value)}
    </span>
  );
}
