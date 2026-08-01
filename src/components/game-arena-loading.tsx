import { LoaderCircle } from "lucide-react";

export function GameArenaLoading() {
  return (
    <div
      className="grid min-h-[360px] place-items-center rounded-2xl border border-white/[0.09] bg-[#101218] text-sm text-zinc-400 sm:min-h-[480px]"
      role="status"
      aria-live="polite"
    >
      <span className="inline-flex items-center gap-2">
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
        Loading arena…
      </span>
    </div>
  );
}
