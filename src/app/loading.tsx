import { LoaderCircle } from "lucide-react";

export default function Loading() {
  return (
    <div className="page-shell grid min-h-[68vh] place-items-center">
      <div className="flex items-center gap-3 text-sm text-zinc-500">
        <LoaderCircle className="size-5 animate-spin" /> Loading arena data…
      </div>
    </div>
  );
}
