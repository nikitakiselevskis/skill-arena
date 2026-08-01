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
    <div className="page-shell py-12 sm:py-16">
      <Link
        href="/games"
        className="mb-11 inline-flex items-center gap-2 text-sm text-zinc-500 transition duration-200 hover:gap-2.5 hover:text-white"
      >
        <ArrowLeft className="size-4" /> All games
      </Link>
      <div className="mb-9 max-w-2xl">
        <p className="eyebrow">{eyebrow}</p>
        <h1 className="heading-section mt-3.5 text-4xl sm:text-5xl">{title}</h1>
        <p className="lede mt-4 max-w-xl text-[0.975rem] sm:text-base">{description}</p>
      </div>
      <Suspense>
        <ChallengeNote />
      </Suspense>
      {children}
    </div>
  );
}
