"use client";

import { useState, useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  document.addEventListener("fullscreenchange", onChange);
  return () => document.removeEventListener("fullscreenchange", onChange);
}

function getStatus() {
  if (!document.fullscreenEnabled) return "unavailable"; // such as iPhones
  return document.fullscreenElement ? "on" : "off";
}

const ANSWER_MS = 3000;

/**
 * Browsers only allow this right after a click. Returns whether it worked. Some
 * embedded browsers never answer, which counts as a refusal.
 */
export async function enterFullScreen() {
  const noAnswer = new Promise<void>((resolve) => {
    setTimeout(resolve, ANSWER_MS);
  });
  try {
    await Promise.race([
      document.documentElement.requestFullscreen(),
      noAnswer,
    ]);
  } catch {
    return false;
  }
  return document.fullscreenElement !== null;
}

export function leaveFullScreen() {
  if (document.fullscreenElement) void document.exitFullscreen();
}

/** Whether to cover the page until the participant is in full screen. */
export function useFullScreen(required: boolean) {
  const status = useSyncExternalStore(subscribe, getStatus, () => "off");
  const [refused, setRefused] = useState(false);
  return {
    covered: required && status === "off" && !refused,
    /** Lets the participant in even if the browser refuses full screen. */
    async enter() {
      const entered = await enterFullScreen();
      if (!entered) setRefused(true);
      return entered;
    },
  };
}
