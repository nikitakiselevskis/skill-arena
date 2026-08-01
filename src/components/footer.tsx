import Link from "next/link";
import { Zap } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-white/[0.07] py-12">
      <div className="page-shell flex flex-col gap-6 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
        <Link href="/" className="flex items-center gap-2 tracking-[-0.01em] text-zinc-300 transition-opacity duration-200 hover:opacity-90">
          <Zap className="size-4" aria-hidden="true" />
          Pulse Arena
        </Link>
        <p className="leading-6">Built for focus. Scored by skill.</p>
        <div className="flex gap-6">
          <Link href="/games" className="nav-link">Games</Link>
          <Link href="/leaderboard" className="nav-link">Leaderboards</Link>
        </div>
      </div>
    </footer>
  );
}
