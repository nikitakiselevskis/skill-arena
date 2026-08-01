import Link from "next/link";
import { ChevronDown, Zap } from "lucide-react";
import { logoutAction } from "@/app/auth/actions";
import { Avatar } from "@/components/avatar";
import { getCurrentProfile, getCurrentUser } from "@/lib/supabase/server";

const links = [
  { href: "/games", label: "Games" },
  { href: "/leaderboard", label: "Leaderboard" },
];

export async function Header() {
  const [user, profile] = await Promise.all([getCurrentUser(), getCurrentProfile()]);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#08090c]/80 backdrop-blur-xl">
      <div className="page-shell flex h-16 items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
          <span className="grid size-8 place-items-center rounded-[10px] bg-white text-black">
            <Zap className="size-4" fill="currentColor" aria-hidden="true" />
          </span>
          <span>Pulse Arena</span>
        </Link>

        <nav className="hidden items-center gap-7 text-sm text-zinc-400 md:flex" aria-label="Primary">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="transition-colors hover:text-white">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link href="/profile" className="flex items-center gap-2 rounded-xl px-2 py-1.5 text-sm text-zinc-300 hover:bg-white/5">
                <Avatar avatarKey={profile?.avatar_key ?? "nova"} size="sm" decorative />
                <span className="max-w-28 truncate">@{profile?.username ?? "player"}</span>
              </Link>
              <form action={logoutAction}>
                <button type="submit" className="button-secondary min-h-9 px-3 py-2">Log out</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="px-3 py-2 text-sm text-zinc-400 hover:text-white">Log in</Link>
              <Link href="/signup" className="button-primary min-h-9 px-4 py-2">Sign up</Link>
            </>
          )}
        </div>

        <details className="group relative md:hidden">
          <summary
            className="flex cursor-pointer list-none items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-sm"
            aria-label="Open navigation menu"
          >
            Menu <ChevronDown className="size-4 transition-transform group-open:rotate-180" aria-hidden="true" />
          </summary>
          <nav className="card absolute right-0 z-50 mt-2 flex w-52 flex-col rounded-xl p-2" aria-label="Mobile">
            {links.map((link) => (
              <Link key={link.href} href={link.href} className="rounded-lg px-3 py-2.5 text-sm text-zinc-300 hover:bg-white/5">
                {link.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link href="/profile" className="rounded-lg px-3 py-2.5 text-sm text-zinc-300 hover:bg-white/5">Profile</Link>
                <form action={logoutAction}>
                  <button type="submit" className="w-full rounded-lg px-3 py-2.5 text-left text-sm text-zinc-300 hover:bg-white/5">
                    Log out
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link href="/login" className="rounded-lg px-3 py-2.5 text-sm text-zinc-300 hover:bg-white/5">Log in</Link>
                <Link href="/signup" className="rounded-lg bg-white px-3 py-2.5 text-sm font-medium text-black">Sign up</Link>
              </>
            )}
          </nav>
        </details>
      </div>
    </header>
  );
}
