"use client";

import { useMemo, useSyncExternalStore } from "react";

const CHANGED = "flags-changed";

function subscribe(onChange: () => void) {
  window.addEventListener(CHANGED, onChange);
  return () => window.removeEventListener(CHANGED, onChange);
}

/**
 * The questions a participant flagged for review. They are a personal note, so
 * they stay in this browser tab, where they survive a reload.
 */
export function useFlags(attemptId: string) {
  const key = `flags:${attemptId}`;
  const saved = useSyncExternalStore(
    subscribe,
    () => sessionStorage.getItem(key) ?? "",
    () => "",
  );
  const flags = useMemo(
    () => new Set(saved ? saved.split(",") : []),
    [saved],
  );

  function toggleFlag(questionId: string) {
    const next = new Set(flags);
    if (!next.delete(questionId)) next.add(questionId);
    sessionStorage.setItem(key, [...next].join(","));
    window.dispatchEvent(new Event(CHANGED));
  }

  return { flags, toggleFlag };
}
