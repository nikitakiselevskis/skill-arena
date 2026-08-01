import Link from "next/link";
import { Zap } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.07] py-10">
      <div className="page-shell flex flex-col gap-5 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="flex items-center gap-2 text-zinc-300">
          <Zap className="size-4" aria-hidden="true" />
          Pulse Arena
        </Link>
        <p>Built for focus. Scored by skill.</p>
        <div className="flex gap-5">
          <Link href="/games" className="hover:text-white">Games</Link>
          <Link href="/leaderboard" className="hover:text-white">Rankings</Link>
        </div>
      </div>
    </footer>
  );
}
