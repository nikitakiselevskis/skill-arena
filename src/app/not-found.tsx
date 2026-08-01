import Link from "next/link";
import { ArrowLeft, Zap } from "lucide-react";

export default function NotFound() {
  return (
    <div className="page-shell grid min-h-[72vh] place-items-center py-20 text-center">
      <div>
        <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-white/10 bg-white/[0.04]">
          <Zap className="size-6 text-zinc-500" />
        </span>
        <p className="mt-8 font-mono text-xs text-lime-300">ERROR / 404</p>
        <h1 className="mt-3 text-5xl font-semibold tracking-[-0.05em]">Outside the arena.</h1>
        <p className="mx-auto mt-4 max-w-md leading-7 text-zinc-500">This route does not exist, or the match has already ended.</p>
        <Link href="/" className="button-primary mt-8"><ArrowLeft className="size-4" /> Return home</Link>
      </div>
    </div>
  );
}
