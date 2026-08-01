import Link from "next/link";
import { ArrowLeft, Zap } from "lucide-react";

export default function NotFound() {
  return (
    <div className="page-shell grid min-h-[72vh] place-items-center py-20 text-center">
      <div>
        <span className="mx-auto grid size-14 place-items-center rounded-[1.125rem] border border-white/10 bg-white/[0.04] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
          <Zap className="size-6 text-zinc-500" />
        </span>
        <p className="eyebrow mt-8">Error / 404</p>
        <h1 className="heading-display mt-3.5 text-5xl">Outside the arena.</h1>
        <p className="lede mx-auto mt-4 max-w-md">This route does not exist, or the match has already ended.</p>
        <Link href="/" className="button-primary mt-9">
          <ArrowLeft className="size-4" /> Return home
        </Link>
      </div>
    </div>
  );
}
