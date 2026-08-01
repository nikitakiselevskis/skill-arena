import { LoaderCircle } from "lucide-react";

export default function Loading() {
  return (
    <div className="page-shell grid min-h-[68vh] place-items-center" role="status" aria-live="polite">
      <div className="flex items-center gap-3 text-sm tracking-[-0.01em] text-zinc-400">
        <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
        Loading arena data…
      </div>
    </div>
  );
}
