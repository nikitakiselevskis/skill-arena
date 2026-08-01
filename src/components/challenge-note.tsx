"use client";

import { useSearchParams } from "next/navigation";
import { Swords } from "lucide-react";

export function ChallengeNote() {
  const params = useSearchParams();
  const challenge = params.get("challenge");
  if (!challenge) return null;

  return (
    <div className="mb-5 flex items-center gap-3 rounded-xl border border-lime-300/20 bg-lime-300/[0.06] px-4 py-3 text-sm text-zinc-300">
      <Swords className="size-4 shrink-0 text-lime-300" />
      Your friend scored <strong className="font-mono text-white">{challenge}</strong>. Your turn.
    </div>
  );
}
