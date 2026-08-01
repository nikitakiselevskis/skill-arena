import Link from "next/link";
import { Avatar } from "@/components/avatar";
import { formatScore, type LeaderboardRow } from "@/lib/leaderboard";
import type { GameId } from "@/lib/data";

type Variant = "full" | "compact" | "preview";

export function LeaderboardRowItem({
  row,
  gameId,
  variant = "full",
  padPosition = false,
}: {
  row: LeaderboardRow;
  gameId: GameId;
  variant?: Variant;
  padPosition?: boolean;
}) {
  const position = padPosition
    ? String(row.position).padStart(2, "0")
    : String(row.position);
  const highlight = row.isCurrentUser ? "bg-lime-300/[0.055]" : "";
  const positionClass = row.position <= 3 ? "font-mono text-lime-300" : "font-mono text-zinc-500";
  const hover = highlight ? "" : "transition-colors duration-200 hover:bg-white/[0.03]";

  if (variant === "compact") {
    return (
      <Link
        href={`/profile/${row.username}`}
        className={`grid grid-cols-[2rem_1fr_auto] items-center gap-3 border-b border-white/[0.06] px-5 py-4 last:border-0 ${highlight} ${hover}`}
      >
        <span className={`${positionClass} text-xs`}>{position}</span>
        <span className="flex min-w-0 items-center gap-2.5">
          <Avatar avatarKey={row.avatarKey} size="sm" decorative />
          <span className="truncate text-sm tracking-[-0.01em]">@{row.username}</span>
        </span>
        <span className="font-mono text-sm tracking-tight">{formatScore(gameId, row.score)}</span>
      </Link>
    );
  }

  if (variant === "preview") {
    return (
      <Link
        href={`/profile/${row.username}`}
        className={`grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 border-b border-white/[0.06] px-4 py-4 last:border-0 sm:px-6 ${highlight} ${hover}`}
      >
        <span className={positionClass}>{position}</span>
        <span className="flex min-w-0 items-center gap-3">
          <Avatar avatarKey={row.avatarKey} size="sm" decorative />
          <span className="min-w-0">
            <span className="block truncate text-sm font-medium tracking-[-0.01em]">{row.displayName}</span>
            <span className="block truncate text-xs text-zinc-500">@{row.username}</span>
          </span>
        </span>
        <span className="font-mono text-sm tracking-tight">{formatScore(gameId, row.score)}</span>
      </Link>
    );
  }

  return (
    <div
      className={`grid grid-cols-[2.5rem_1fr_auto] items-center gap-3 border-b border-white/[0.06] px-4 py-4 last:border-0 sm:grid-cols-[3rem_1fr_9rem_8rem] sm:px-6 ${highlight}`}
    >
      <span className={positionClass}>{position}</span>
      <Link href={`/profile/${row.username}`} className="flex min-w-0 items-center gap-3 rounded-[0.625rem] transition-opacity duration-200 hover:opacity-90">
        <Avatar avatarKey={row.avatarKey} size="sm" decorative />
        <span className="min-w-0">
          <span className="block truncate text-sm font-medium tracking-[-0.01em] text-zinc-100">{row.displayName}</span>
          <span className="block truncate text-xs text-zinc-500">
            @{row.username}
            {row.isCurrentUser ? " · you" : ""}
          </span>
        </span>
      </Link>
      <span className="hidden text-xs text-zinc-500 sm:block">
        {new Intl.DateTimeFormat("en", { month: "short", day: "numeric" }).format(new Date(row.achievedAt))}
      </span>
      <span className="text-right font-mono text-sm tracking-tight text-zinc-200">{formatScore(gameId, row.score)}</span>
    </div>
  );
}
