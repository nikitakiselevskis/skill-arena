"use client";

import { useSearchParams } from "next/navigation";
import { Swords } from "lucide-react";

export function ChallengeNote() {
  const params = useSearchParams();
  const challenge = params.get("challenge");
  if (!challenge) return null;

  return (
    <div className="mb-6 flex items-center gap-3 rounded-[0.875rem] border border-lime-300/20 bg-lime-300/[0.06] px-4 py-3.5 text-sm leading-6 text-zinc-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
      <Swords className="size-4 shrink-0 text-lime-300" />
      Your friend scored <strong className="font-mono font-medium text-white">{challenge}</strong>. Your turn.
    </div>
  );
}
