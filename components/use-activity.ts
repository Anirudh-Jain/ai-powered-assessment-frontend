"use client";

import {
  useEffect,
  useEffectEvent,
  useRef,
  type ClipboardEvent,
  type DragEvent,
} from "react";
import type { ActivityReport } from "@/lib/types";

// Shorter absences are usually a notification, a reload or a misplaced click.
const MIN_AWAY_MS = 3000;
// Shorter pastes are usually a word or a name.
const MIN_PASTE_LENGTH = 50;
const MAX_REPORTS = 200; // the API accepts no more in one request

type TimedKind = "away" | "full_screen_exit";
type Absence = { id: string; question_id: string | null; since: number };

/** Text selected on this page, including inside an answer box. */
function selectedText(target: EventTarget) {
  return target instanceof HTMLTextAreaElement
    ? target.value.slice(target.selectionStart, target.selectionEnd)
    : String(window.getSelection());
}

/**
 * Notices when a participant leaves the page or full screen, or pastes text from
 * elsewhere.
 * This is only a hint for the creator: a browser can be tampered with.
 */
export function useActivity({
  attemptId,
  recording,
  blockPaste,
  fullScreen,
  onReport,
}: {
  attemptId: string;
  recording: boolean;
  blockPaste: boolean;
  fullScreen: boolean;
  /** Called when there is something new to send. */
  onReport: () => void;
}) {
  const reports = useRef(new Map<string, ActivityReport>());
  const unsent = useRef(new Set<string>());
  const absences = useRef<Partial<Record<TimedKind, Absence>>>({});
  const question = useRef<string>(null);
  const ownText = useRef("");
  const finished = useRef(false);

  function add(report: ActivityReport) {
    reports.current.set(report.id, report);
    unsent.current.add(report.id);
  }

  // Outlives this page, so a reload or a closed tab still counts on return.
  function storageKey(kind: TimedKind) {
    return `${kind}:${attemptId}`;
  }

  /** Adds the current absence, or updates how long it has lasted so far. */
  function measure(kind: TimedKind) {
    const absence = absences.current[kind];
    if (!absence) return false;
    const { id, question_id, since } = absence;
    const duration = Date.now() - since;
    if (kind === "away" && duration < MIN_AWAY_MS) return false;
    add({ id, kind, amount: Math.round(duration / 1000), question_id });
    return true;
  }

  const report = useEffectEvent((kind: TimedKind) => {
    if (measure(kind)) onReport();
  });
  const begin = useEffectEvent((kind: TimedKind) => {
    if (finished.current || absences.current[kind]) return;
    const absence = {
      id: crypto.randomUUID(),
      question_id: question.current,
      since: Date.now(),
    };
    absences.current[kind] = absence;
    localStorage.setItem(storageKey(kind), JSON.stringify(absence));
  });
  const end = useEffectEvent((kind: TimedKind) => {
    report(kind);
    delete absences.current[kind];
    localStorage.removeItem(storageKey(kind));
  });
  /** Continues an absence that began before this page was loaded. */
  const resume = useEffectEvent((kind: TimedKind) => {
    const saved = localStorage.getItem(storageKey(kind));
    if (saved) absences.current[kind] = JSON.parse(saved);
  });

  function addNoFullScreen() {
    // One per attempt, so the attempt's own id keeps a reload from adding more.
    add({
      id: attemptId,
      kind: "no_full_screen",
      amount: 0,
      question_id: null,
    });
    onReport();
  }
  const reportNoFullScreen = useEffectEvent(addNoFullScreen);

  useEffect(() => {
    if (!recording) return;
    const current = absences.current;
    let timer: ReturnType<typeof setTimeout>;

    function leave() {
      begin("away");
      // Reported early too, in case the participant never comes back.
      clearTimeout(timer);
      timer = setTimeout(() => report("away"), MIN_AWAY_MS);
    }
    function comeBack() {
      clearTimeout(timer);
      end("away");
    }
    function check() {
      if (document.hidden || !document.hasFocus()) leave();
      else comeBack();
    }

    resume("away");
    comeBack();
    window.addEventListener("blur", check);
    window.addEventListener("focus", check);
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", check);
    return () => {
      window.removeEventListener("blur", check);
      window.removeEventListener("focus", check);
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", check);
      leave(); // going to another page of this site
      clearTimeout(timer);
      delete current.away;
    };
  }, [recording]);

  useEffect(() => {
    if (!fullScreen) return;
    if (!document.fullscreenEnabled) {
      reportNoFullScreen();
      return;
    }
    const current = absences.current;

    function check() {
      if (document.fullscreenElement) {
        end("full_screen_exit");
      } else {
        begin("full_screen_exit");
        // Reported at once too, in case the participant never comes back.
        report("full_screen_exit");
      }
    }
    // Reloading or closing the page also ends full screen.
    function hide() {
      if (document.fullscreenElement) begin("full_screen_exit");
    }

    resume("full_screen_exit");
    if (document.fullscreenElement) end("full_screen_exit");
    else report("full_screen_exit");
    document.addEventListener("fullscreenchange", check);
    window.addEventListener("pagehide", hide);
    return () => {
      document.removeEventListener("fullscreenchange", check);
      window.removeEventListener("pagehide", hide);
      delete current.full_screen_exit;
    };
  }, [fullScreen]);

  return {
    /** What to send with the next save. Give it back to retry() if that fails. */
    takeUnsent() {
      const ids = [...unsent.current].slice(-MAX_REPORTS);
      unsent.current.clear();
      return ids.map((id) => reports.current.get(id)!);
    },
    retry(failed: ActivityReport[]) {
      failed.forEach(({ id }) => unsent.current.add(id));
    },
    /** Everything so far, for the final submit. The API ignores repeats. */
    all() {
      measure("away");
      measure("full_screen_exit");
      return [...reports.current.values()].slice(-MAX_REPORTS);
    },
    /** Stops recording once the answers are submitted. */
    finish() {
      finished.current = true;
      localStorage.removeItem(storageKey("away"));
      localStorage.removeItem(storageKey("full_screen_exit"));
    },
    /** For a browser that has full screen but refused to open it. */
    addNoFullScreen,
    enterQuestion(id: string) {
      question.current = id;
    },
    /** For copy, cut and drag: moving your own text around is always fine. */
    rememberOwnText(event: ClipboardEvent | DragEvent) {
      ownText.current = selectedText(event.target);
    },
    /** For paste and drop. Returns whether the text was kept out. */
    insertText(
      event: ClipboardEvent | DragEvent,
      data: DataTransfer,
      questionId: string,
    ) {
      const text = data.getData("text").replaceAll("\r\n", "\n");
      if (!text || text === ownText.current) return false;
      if (blockPaste) {
        event.preventDefault();
        return true;
      }
      if (recording && text.length >= MIN_PASTE_LENGTH) {
        add({
          id: crypto.randomUUID(),
          kind: "paste",
          amount: text.length,
          question_id: questionId,
        });
        onReport();
      }
      return false;
    },
  };
}
