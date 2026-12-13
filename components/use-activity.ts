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

type Absence = { id: string; question_id: string | null; since: number };

/** Text selected on this page, including inside an answer box. */
function selectedText(target: EventTarget) {
  return target instanceof HTMLTextAreaElement
    ? target.value.slice(target.selectionStart, target.selectionEnd)
    : String(window.getSelection());
}

/**
 * Notices when a participant leaves the page or pastes text from elsewhere.
 * This is only a hint for the creator: a browser can be tampered with.
 */
export function useActivity({
  attemptId,
  recording,
  blockPaste,
  onReport,
}: {
  attemptId: string;
  recording: boolean;
  blockPaste: boolean;
  /** Called when there is something new to send. */
  onReport: () => void;
}) {
  // Outlives this page, so a reload or a closed tab still counts on return.
  const storageKey = `away:${attemptId}`;
  const reports = useRef(new Map<string, ActivityReport>());
  const unsent = useRef(new Set<string>());
  const absence = useRef<Absence>(null);
  const question = useRef<string>(null);
  const ownText = useRef("");
  const finished = useRef(false);

  function add(report: ActivityReport) {
    reports.current.set(report.id, report);
    unsent.current.add(report.id);
  }

  /** Adds the current absence, or updates how long it has lasted so far. */
  function measureAbsence() {
    if (!absence.current) return false;
    const { id, question_id, since } = absence.current;
    const duration = Date.now() - since;
    if (duration < MIN_AWAY_MS) return false;
    const amount = Math.round(duration / 1000);
    add({ id, kind: "away", amount, question_id });
    return true;
  }

  const reportAbsence = useEffectEvent(() => {
    if (measureAbsence()) onReport();
  });

  useEffect(() => {
    if (!recording) return;
    let timer: ReturnType<typeof setTimeout>;

    function leave() {
      if (absence.current) return;
      absence.current = {
        id: crypto.randomUUID(),
        question_id: question.current,
        since: Date.now(),
      };
      localStorage.setItem(storageKey, JSON.stringify(absence.current));
      // Reported early too, in case the participant never comes back.
      timer = setTimeout(reportAbsence, MIN_AWAY_MS);
    }
    function comeBack() {
      clearTimeout(timer);
      reportAbsence();
      absence.current = null;
      localStorage.removeItem(storageKey);
    }
    function check() {
      if (document.hidden || !document.hasFocus()) leave();
      else comeBack();
    }

    const saved = localStorage.getItem(storageKey);
    if (saved) {
      absence.current = JSON.parse(saved);
      comeBack();
    }
    window.addEventListener("blur", check);
    window.addEventListener("focus", check);
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", check);
    return () => {
      window.removeEventListener("blur", check);
      window.removeEventListener("focus", check);
      window.removeEventListener("pagehide", leave);
      document.removeEventListener("visibilitychange", check);
      if (!finished.current) leave(); // going to another page of this site
      clearTimeout(timer);
      absence.current = null;
    };
  }, [recording, storageKey]);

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
      finished.current = true;
      measureAbsence();
      return [...reports.current.values()].slice(-MAX_REPORTS);
    },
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
