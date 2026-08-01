import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ChallengeNote } from "@/components/challenge-note";

export function GameLayout({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="page-shell py-10 sm:py-16">
      <Link href="/games" className="mb-10 inline-flex items-center gap-2 text-sm text-zinc-500 hover:text-white">
        <ArrowLeft className="size-4" /> All games
      </Link>
      <div className="mb-8 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-lime-300">{eyebrow}</p>
        <h1 className="mt-3 text-4xl font-semibold tracking-[-0.04em] sm:text-5xl">{title}</h1>
        <p className="mt-4 leading-7 text-zinc-400">{description}</p>
      </div>
      <Suspense>
        <ChallengeNote />
      </Suspense>
      {children}
    </div>
  );
}
