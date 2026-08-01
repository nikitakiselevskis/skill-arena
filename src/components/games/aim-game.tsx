"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Crosshair } from "lucide-react";
import { ResultSummary } from "@/components/result-summary";
import { useGameScore } from "@/hooks/use-game-score";

const TARGETS = 20;
const TARGET_SIZE = 48;

type Position = { x: number; y: number };

export function AimGame({ initialBest = null }: { initialBest?: number | null }) {
  const arenaRef = useRef<HTMLDivElement>(null);
  const startedAtRef = useRef(0);
  const missesRef = useRef(0);
  const [phase, setPhase] = useState<"idle" | "playing" | "complete">("idle");
  const [position, setPosition] = useState<Position>({ x: 24, y: 24 });
  const [hits, setHits] = useState(0);
  const [misses, setMisses] = useState(0);
  const [duration, setDuration] = useState(0);
  const { best, submit, saveState, saveError, resetSaveState, resultAttempt } = useGameScore("aim", "lower", initialBest);

  const moveTarget = useCallback(() => {
    const arena = arenaRef.current;
    if (!arena) return;
    const rect = arena.getBoundingClientRect();
    const padding = 8;
    const maxX = Math.max(padding, rect.width - TARGET_SIZE - padding);
    const maxY = Math.max(padding, rect.height - TARGET_SIZE - padding);
    setPosition({
      x: padding + Math.random() * Math.max(0, maxX - padding),
      y: padding + Math.random() * Math.max(0, maxY - padding),
    });
  }, []);

  useEffect(() => {
    if (phase !== "playing") return;
    window.addEventListener("resize", moveTarget);
    return () => window.removeEventListener("resize", moveTarget);
  }, [moveTarget, phase]);

  function start() {
    missesRef.current = 0;
    setHits(0);
    setMisses(0);
    setDuration(0);
    resetSaveState();
    setPhase("playing");
    startedAtRef.current = performance.now();
    moveTarget();
  }

  function hitTarget(event: React.PointerEvent<HTMLButtonElement>) {
    event.stopPropagation();
    event.preventDefault();
    const nextHits = hits + 1;
    setHits(nextHits);
    if (nextHits === TARGETS) {
      const total = performance.now() - startedAtRef.current;
      const finalMisses = missesRef.current;
      setDuration(total);
      setPhase("complete");
      void submit(total, {
        hits: TARGETS,
        misses: finalMisses,
        accuracy: TARGETS / (TARGETS + finalMisses) * 100,
        averagePerTarget: total / TARGETS,
      });
    } else {
      moveTarget();
    }
  }

  const attempts = hits + misses;
  const accuracy = attempts ? (hits / attempts) * 100 : 100;

  if (phase === "complete") {
    return (
      <ResultSummary
        gameId="aim"
        title="Course cleared"
        result={`${(duration / 1000).toFixed(2)} s`}
        score={duration}
        onRestart={start}
        saveState={saveState}
        saveError={saveError}
        previousBest={resultAttempt?.previousBest ?? null}
        isNewPersonalBest={resultAttempt?.isNewPersonalBest ?? false}
        metrics={{ accuracy, misses }}
        stats={[
          { label: "Accuracy", value: `${accuracy.toFixed(1)}%` },
          { label: "Hits", value: String(hits) },
          { label: "Misses", value: String(misses) },
          { label: "Time", value: `${(duration / 1000).toFixed(2)} s` },
        ]}
      />
    );
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-xs text-zinc-500">
        <span>{phase === "playing" ? `${hits} / ${TARGETS} targets` : `${TARGETS} targets`}</span>
        <span>{phase === "playing" ? `${accuracy.toFixed(0)}% accuracy` : best === null ? "No personal best yet" : `PB ${(best / 1000).toFixed(2)} s`}</span>
      </div>
      <div
        ref={arenaRef}
        onPointerDown={() => {
          if (phase !== "playing") return;
          missesRef.current += 1;
          setMisses(missesRef.current);
        }}
        onDragStart={(event) => event.preventDefault()}
        className="relative min-h-[440px] touch-manipulation select-none overflow-hidden rounded-[1.5rem] border border-white/[0.09] bg-[#0e1015] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] sm:min-h-[540px]"
      >
        <div className="pointer-events-none absolute inset-0 grid-fade opacity-50" />
        {phase === "idle" ? (
          <div className="absolute inset-0 grid place-items-center p-5 text-center">
            <div>
              <span className="mx-auto grid size-14 place-items-center rounded-2xl border border-cyan-300/20 bg-cyan-300/[0.06] text-cyan-200">
                <Crosshair className="size-6" />
              </span>
              <h2 className="mt-6 text-3xl font-semibold tracking-tight">Precision under pressure</h2>
              <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-zinc-500">Hit every target as quickly as possible. Misses count against accuracy.</p>
              <button type="button" onClick={start} className="button-primary mt-7">Start course</button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            aria-label={`Target ${hits + 1} of ${TARGETS}`}
            onPointerDown={hitTarget}
            draggable={false}
            className="absolute grid size-12 touch-manipulation select-none place-items-center rounded-full border border-cyan-100/70 bg-cyan-300 shadow-[0_0_28px_rgba(103,232,249,0.22)]"
            style={{ left: position.x, top: position.y }}
          >
            <span className="size-2 rounded-full bg-[#08232a]" />
          </button>
        )}
      </div>
    </div>
  );
}
