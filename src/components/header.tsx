import Link from "next/link";
import { ChevronDown, Zap } from "lucide-react";
import { logoutAction } from "@/app/auth/actions";
import { Avatar } from "@/components/avatar";
import { getCurrentProfile, getCurrentUser } from "@/lib/supabase/server";

const links = [
  { href: "/games", label: "Games" },
  { href: "/leaderboard", label: "Leaderboards" },
];

export async function Header() {
  const [user, profile] = await Promise.all([getCurrentUser(), getCurrentProfile()]);

  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.07] bg-[#08090c]/78 backdrop-blur-xl">
      <div className="page-shell flex h-[4.25rem] items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-[-0.02em] transition-opacity duration-200 hover:opacity-90">
          <span className="grid size-8 place-items-center rounded-[0.625rem] bg-white text-black shadow-[0_1px_0_rgba(255,255,255,0.55)_inset,0_8px_20px_rgba(255,255,255,0.08)]">
            <Zap className="size-4" fill="currentColor" aria-hidden="true" />
          </span>
          <span>Pulse Arena</span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm md:flex" aria-label="Primary">
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="nav-link">
              {link.label}
            </Link>
          ))}
          {user && (
            <Link href="/profile" className="nav-link">
              Profile
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {user ? (
            <>
              <Link
                href="/profile"
                className="flex items-center gap-2 rounded-[0.875rem] px-2.5 py-1.5 text-sm text-zinc-300 transition duration-200 hover:bg-white/[0.05]"
              >
                <Avatar avatarKey={profile?.avatar_key ?? "nova"} size="sm" decorative />
                <span className="max-w-28 truncate">@{profile?.username ?? "player"}</span>
              </Link>
              <form action={logoutAction}>
                <button type="submit" className="button-secondary min-h-9 px-3.5 py-2">Log out</button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="nav-link px-3 py-2 text-sm">Log in</Link>
              <Link href="/signup" className="button-primary min-h-9 px-4 py-2">Sign up</Link>
            </>
          )}
        </div>

        <details className="group relative md:hidden">
          <summary
            className="flex cursor-pointer list-none items-center gap-2 rounded-[0.875rem] border border-white/10 bg-white/[0.02] px-3 py-2 text-sm shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] transition duration-200 hover:border-white/20 hover:bg-white/[0.04]"
            aria-label="Open navigation menu"
          >
            Menu <ChevronDown className="size-4 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
          </summary>
          <nav className="card absolute right-0 z-50 mt-2.5 flex w-56 flex-col rounded-[1.125rem] p-2" aria-label="Mobile">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-[0.75rem] px-3 py-2.5 text-sm text-zinc-300 transition duration-200 hover:bg-white/[0.05] hover:text-white"
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link href="/profile" className="rounded-[0.75rem] px-3 py-2.5 text-sm text-zinc-300 transition duration-200 hover:bg-white/[0.05] hover:text-white">
                  Profile
                </Link>
                <form action={logoutAction}>
                  <button
                    type="submit"
                    className="w-full rounded-[0.75rem] px-3 py-2.5 text-left text-sm text-zinc-300 transition duration-200 hover:bg-white/[0.05] hover:text-white"
                  >
                    Log out
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link href="/login" className="rounded-[0.75rem] px-3 py-2.5 text-sm text-zinc-300 transition duration-200 hover:bg-white/[0.05] hover:text-white">
                  Log in
                </Link>
                <Link href="/signup" className="mt-1 rounded-[0.875rem] bg-white px-3 py-2.5 text-sm font-medium text-black shadow-[0_1px_0_rgba(255,255,255,0.55)_inset]">
                  Sign up
                </Link>
              </>
            )}
          </nav>
        </details>
      </div>
    </header>
  );
}
