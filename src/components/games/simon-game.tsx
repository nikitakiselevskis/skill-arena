"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ResultSummary } from "@/components/result-summary";
import { useGameScore } from "@/hooks/use-game-score";

const PADS = [
  { id: 0, label: "Nova", className: "bg-lime-300/90 text-black", active: "brightness-125 ring-2 ring-white" },
  { id: 1, label: "Cyan", className: "bg-cyan-300/90 text-black", active: "brightness-125 ring-2 ring-white" },
  { id: 2, label: "Violet", className: "bg-violet-300/90 text-black", active: "brightness-125 ring-2 ring-white" },
  { id: 3, label: "Amber", className: "bg-amber-300/90 text-black", active: "brightness-125 ring-2 ring-white" },
] as const;

type Phase = "idle" | "showing" | "input" | "complete";

function randomPad() {
  return Math.floor(Math.random() * PADS.length);
}

export function SimonGame({ initialBest = null }: { initialBest?: number | null }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [sequence, setSequence] = useState<number[]>([]);
  const [inputIndex, setInputIndex] = useState(0);
  const [activePad, setActivePad] = useState<number | null>(null);
  const [highestLevel, setHighestLevel] = useState(0);
  const [totalCorrectInputs, setTotalCorrectInputs] = useState(0);
  const [durationMs, setDurationMs] = useState(0);
  const [status, setStatus] = useState("Watch the sequence, then repeat it.");
  const startedAtRef = useRef(0);
  const playTokenRef = useRef(0);
  const { best, submit, saveState, saveError, resetSaveState, resultAttempt } = useGameScore("simon", "higher", initialBest);

  const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

  const flashPad = useCallback(async (pad: number, duration: number) => {
    setActivePad(pad);
    await sleep(duration);
    setActivePad(null);
    await sleep(Math.max(90, duration * 0.35));
  }, []);

  const playSequence = useCallback(async (nextSequence: number[]) => {
    const token = ++playTokenRef.current;
    setPhase("showing");
    setStatus("Watch carefully…");
    setInputIndex(0);
    await sleep(450);
    const stepDuration = Math.max(220, 520 - nextSequence.length * 28);
    for (const pad of nextSequence) {
      if (playTokenRef.current !== token) return;
      await flashPad(pad, stepDuration);
    }
    if (playTokenRef.current !== token) return;
    setPhase("input");
    setStatus("Your turn.");
  }, [flashPad]);

  useEffect(() => () => {
    playTokenRef.current += 1;
  }, []);

  const endGame = useCallback((finalLevel: number, correctInputs: number, startedAt: number) => {
    playTokenRef.current += 1;
    const elapsed = Math.max(0, Math.round(performance.now() - startedAt));
    setDurationMs(elapsed);
    setPhase("complete");
    setStatus("Sequence broken.");
    void submit(finalLevel, {
      highestLevel: finalLevel,
      totalCorrectInputs: correctInputs,
      durationMs: elapsed,
    });
  }, [submit]);

  async function handlePad(pad: number) {
    if (phase !== "input") return;
    const expected = sequence[inputIndex];
    await flashPad(pad, 180);
    if (pad !== expected) {
      endGame(highestLevel, totalCorrectInputs, startedAtRef.current);
      return;
    }

    const nextCorrect = totalCorrectInputs + 1;
    const nextIndex = inputIndex + 1;
    setTotalCorrectInputs(nextCorrect);
    setInputIndex(nextIndex);

    if (nextIndex < sequence.length) return;

    const completedLevel = sequence.length;
    setHighestLevel(completedLevel);
    setStatus(`Level ${completedLevel} cleared.`);
    const extended = [...sequence, randomPad()];
    setSequence(extended);
    await sleep(500);
    void playSequence(extended);
  }

  function start() {
    playTokenRef.current += 1;
    resetSaveState();
    setHighestLevel(0);
    setTotalCorrectInputs(0);
    startedAtRef.current = performance.now();
    const first = [randomPad()];
    setSequence(first);
    void playSequence(first);
  }

  function restart() {
    playTokenRef.current += 1;
    setPhase("idle");
    setSequence([]);
    setInputIndex(0);
    setActivePad(null);
    setHighestLevel(0);
    setTotalCorrectInputs(0);
    setDurationMs(0);
    setStatus("Watch the sequence, then repeat it.");
    resetSaveState();
  }

  if (phase === "complete") {
    // One wrong input ends the run, so accuracy is correct presses over attempts made.
    const sequenceAccuracy = (totalCorrectInputs + 1) > 0
      ? (totalCorrectInputs / (totalCorrectInputs + 1)) * 100
      : 0;
    return (
      <ResultSummary
        gameId="simon"
        title="Sequence ended"
        result={`${highestLevel} steps`}
        score={highestLevel}
        onRestart={restart}
        saveState={saveState}
        saveError={saveError}
        previousBest={resultAttempt?.previousBest ?? null}
        isNewPersonalBest={resultAttempt?.isNewPersonalBest ?? false}
        metrics={{ level: highestLevel }}
        stats={[
          { label: "Level", value: String(highestLevel) },
          { label: "Sequence", value: `${highestLevel} steps` },
          { label: "Accuracy", value: `${sequenceAccuracy.toFixed(0)}%` },
          { label: "Duration", value: `${(durationMs / 1000).toFixed(1)} s` },
        ]}
      />
    );
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-xs text-zinc-500">
        <span>{phase === "idle" ? "Memory sequence" : `Level ${Math.max(sequence.length, 1)}`}</span>
        <span>{best === null ? "No personal best yet" : `PB ${Math.round(best)} steps`}</span>
      </div>
      <div className="card rounded-[1.5rem] p-5 sm:p-8">
        <div className="mb-8 text-center" aria-live="polite">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-rose-300">
            {phase === "showing" ? "Watch carefully" : phase === "input" ? "Your turn" : "Ready"}
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight">
            {phase === "idle" ? "Follow the pattern" : status}
          </h2>
          <p className="mt-3 text-sm text-zinc-400">
            {phase === "idle"
              ? "Each clear round adds one step. One wrong pad ends the run. Input is locked while the sequence plays."
              : `Highest completed: ${highestLevel}`}
          </p>
        </div>
        <div className="mx-auto grid max-w-md grid-cols-2 gap-3 sm:gap-4" role="group" aria-label="Simon pads">
          {PADS.map((pad) => (
            <button
              key={pad.id}
              type="button"
              disabled={phase !== "input"}
              onClick={() => void handlePad(pad.id)}
              aria-label={`${pad.label} pad`}
              className={`min-h-28 rounded-[1.125rem] border border-white/10 font-semibold shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition duration-150 disabled:cursor-not-allowed disabled:opacity-70 sm:min-h-32 ${pad.className} ${
                activePad === pad.id ? `${pad.active} scale-[0.98]` : ""
              }`}
            >
              {pad.label}
            </button>
          ))}
        </div>
        {phase === "idle" ? (
          <div className="mt-8 flex justify-center">
            <button type="button" onClick={start} className="button-primary">Start sequence</button>
          </div>
        ) : (
          <p className="mt-8 text-center text-xs uppercase tracking-[0.18em] text-zinc-500">
            Correct inputs {totalCorrectInputs}
          </p>
        )}
      </div>
    </div>
  );
}
