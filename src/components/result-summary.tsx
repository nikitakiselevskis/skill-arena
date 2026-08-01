"use client";

import { useState } from "react";
import { AlertCircle, Check, Cloud, HardDrive, LoaderCircle, RotateCcw, Share2 } from "lucide-react";
import type { SaveState } from "@/hooks/use-game-score";

type Stat = { label: string; value: string };

type ResultSummaryProps = {
  title: string;
  result: string;
  game: string;
  stats: Stat[];
  onRestart: () => void;
  saveState?: SaveState;
  saveError?: string | null;
};

export function ResultSummary({ title, result, game, stats, onRestart, saveState = "idle", saveError }: ResultSummaryProps) {
  const [shared, setShared] = useState(false);

  async function share() {
    const url = new URL(window.location.href);
    url.searchParams.set("challenge", result);
    const text = `I scored ${result} in Pulse Arena ${game}. Can you beat my score?`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Pulse Arena challenge", text, url: url.toString() });
      } else {
        await navigator.clipboard.writeText(`${text} ${url.toString()}`);
      }
      setShared(true);
      window.setTimeout(() => setShared(false), 1800);
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return;
    }
  }

  return (
    <section className="card rounded-2xl p-5 sm:p-7" aria-live="polite">
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-lime-300">Session complete</p>
      <h2 className="mt-3 text-2xl font-semibold tracking-tight">{title}</h2>
      <p className="mt-2 font-mono text-4xl font-medium tracking-tight text-white sm:text-5xl">{result}</p>
      {saveState !== "idle" && (
        <div className={`mt-5 flex items-center gap-2 text-sm ${saveState === "error" ? "text-red-300" : "text-zinc-500"}`}>
          {saveState === "saving" && <LoaderCircle className="size-4 animate-spin" />}
          {saveState === "saved" && <Cloud className="size-4 text-lime-300" />}
          {saveState === "guest" && <HardDrive className="size-4" />}
          {saveState === "error" && <AlertCircle className="size-4" />}
          {saveState === "saving" && "Saving score…"}
          {saveState === "saved" && "Score saved"}
          {saveState === "guest" && "Guest score saved on this device. Log in to save online."}
          {saveState === "error" && (saveError ?? "Score could not be saved.")}
        </div>
      )}
      <div className="mt-7 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/[0.08] bg-white/[0.08] sm:grid-cols-3">
        {stats.map((stat) => (
          <div key={stat.label} className="bg-[#0d0f13] p-4">
            <p className="text-xs text-zinc-500">{stat.label}</p>
            <p className="mt-1 font-mono text-sm text-zinc-200">{stat.value}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={onRestart} className="button-primary">
          <RotateCcw className="size-4" /> Restart
        </button>
        <button type="button" onClick={share} className="button-secondary">
          {shared ? <Check className="size-4 text-lime-300" /> : <Share2 className="size-4" />}
          {shared ? "Challenge copied" : "Share result"}
        </button>
      </div>
    </section>
  );
}
