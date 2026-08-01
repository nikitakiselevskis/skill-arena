"use client";

import { useCallback, useSyncExternalStore } from "react";

type Direction = "lower" | "higher";

export function usePersonalBest(key: string, direction: Direction = "lower") {
  const storageKey = `pulse-arena:${key}`;
  const subscribe = useCallback((callback: () => void) => {
    window.addEventListener("storage", callback);
    window.addEventListener("pulse-arena-storage", callback);
    return () => {
      window.removeEventListener("storage", callback);
      window.removeEventListener("pulse-arena-storage", callback);
    };
  }, []);
  const getSnapshot = useCallback(() => {
    const saved = window.localStorage.getItem(storageKey);
    if (saved !== null) {
      const value = Number(saved);
      if (Number.isFinite(value)) return value;
    }
    return null;
  }, [storageKey]);
  const best = useSyncExternalStore(subscribe, getSnapshot, () => null);

  const submit = useCallback((value: number) => {
    const current = getSnapshot();
    const improved = current === null || (direction === "lower" ? value < current : value > current);
    if (improved) {
      window.localStorage.setItem(storageKey, String(value));
      window.dispatchEvent(new Event("pulse-arena-storage"));
    }
  }, [direction, getSnapshot, storageKey]);

  return { best, submit };
}
