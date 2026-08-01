import { Globe2 } from "lucide-react";

/** UI-only country slot until geo data exists. */
export function CountryPlaceholder({
  code,
  className = "",
}: {
  code?: string | null;
  className?: string;
}) {
  if (code) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-md border border-white/10 bg-white/[0.03] px-1.5 py-0.5 text-[10px] uppercase tracking-[0.14em] text-zinc-400 ${className}`}
        aria-label={`Country ${code}`}
      >
        {code}
      </span>
    );
  }

  return (
    <span
      className={`inline-flex size-7 items-center justify-center rounded-md border border-dashed border-white/10 bg-white/[0.02] text-zinc-600 ${className}`}
      aria-label="Country not available"
      title="Country coming soon"
    >
      <Globe2 className="size-3.5" aria-hidden="true" />
    </span>
  );
}
