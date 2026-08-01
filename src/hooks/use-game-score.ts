"use client";

import { useCallback, useState } from "react";
import { useAuth } from "@/components/auth-provider";
import { usePersonalBest } from "@/hooks/use-personal-best";
import type { GameId } from "@/lib/data";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export type SaveState = "idle" | "saving" | "saved" | "guest" | "error";

export type ResultAttempt = {
  score: number;
  previousBest: number | null;
  isNewPersonalBest: boolean;
};

export function useGameScore(
  gameId: GameId,
  direction: "lower" | "higher",
  initialBest: number | null,
) {
  const { user } = useAuth();
  const { best: localBest, submit: submitLocal } = usePersonalBest(gameId, direction);
  const [serverBest, setServerBest] = useState(initialBest);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [resultAttempt, setResultAttempt] = useState<ResultAttempt | null>(null);
  const best = user ? serverBest : localBest;

  const submit = useCallback(async (score: number, metadata: Record<string, unknown>) => {
    const previousBest = best;
    const isNewPersonalBest = previousBest === null
      || (direction === "lower" ? score < previousBest : score > previousBest);
    setResultAttempt({ score, previousBest, isNewPersonalBest });

    if (!isSupabaseConfigured) {
      submitLocal(score);
      setSaveState("guest");
      setSaveError(null);
      return;
    }

    setSaveState("saving");
    setSaveError(null);

    try {
      // Resolve the live browser session at submit time so a stale React auth
      // context cannot silently divert an authenticated run into localStorage.
      const supabase = createClient();
      const { data: { user: sessionUser }, error: sessionError } = await supabase.auth.getUser();
      if (sessionError) {
        throw new Error(sessionError.message);
      }
      if (!sessionUser) {
        submitLocal(score);
        setSaveState("guest");
        return;
      }

      const clientAttemptId = crypto.randomUUID();
      const response = await fetch("/api/attempts", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          gameId,
          score,
          metadata,
          clientAttemptId,
        }),
      });

      let payload: { error?: string; saved?: boolean } = {};
      try {
        payload = await response.json() as { error?: string; saved?: boolean };
      } catch {
        throw new Error(`Score save failed with status ${response.status}.`);
      }

      if (!response.ok) {
        throw new Error(payload.error ?? `Score save failed with status ${response.status}.`);
      }

      if (isNewPersonalBest) setServerBest(score);
      setSaveState("saved");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Score saving failed.";
      console.error("[useGameScore] score submission failed", { gameId, score, message, error });
      setSaveError(message);
      setSaveState("error");
    }
  }, [best, direction, gameId, submitLocal]);

  const resetSaveState = useCallback(() => {
    setSaveState("idle");
    setSaveError(null);
    setResultAttempt(null);
  }, []);

  return {
    best,
    submit,
    saveState,
    saveError,
    resetSaveState,
    resultAttempt,
  };
}
