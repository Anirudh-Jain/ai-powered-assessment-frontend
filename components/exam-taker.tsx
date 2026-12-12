"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import { saveAnswers, submitExam } from "@/lib/actions";
import { count } from "@/lib/format";
import type { Submission, SubmissionItem } from "@/lib/types";
import { MarkSections } from "./mark-sections";
import { buttonClass, Card, FormMessage, inputClass } from "./ui";

const AUTOSAVE_DELAY_MS = 1500;
const RETRY_DELAY_MS = 5000;

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

export function ExamTaker({ submission }: { submission: Submission }) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      submission.items.map((item) => [item.question_id, item.answer]),
    ),
  );
  const [secondsLeft, setSecondsLeft] = useState(
    submission.seconds_remaining ?? 0,
  );
  const [saveState, setSaveState] = useState<"saved" | "saving" | "failed">(
    "saved",
  );
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>();

  const dirty = useRef(new Set<string>());
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const submitStarted = useRef(false);
  const initialSeconds = useRef(submission.seconds_remaining ?? 0);

  const save = useEffectEvent(async () => {
    if (submitStarted.current || dirty.current.size === 0) return;
    const ids = [...dirty.current];
    dirty.current.clear();
    setSaveState("saving");
    let failed: boolean;
    try {
      const result = await saveAnswers(
        submission.id,
        ids.map((id) => ({ question_id: id, answer: answers[id] })),
      );
      failed = result.error !== undefined;
    } catch {
      failed = true; // offline
    }
    if (failed) {
      ids.forEach((id) => dirty.current.add(id));
      setSaveState("failed");
      scheduleSave(RETRY_DELAY_MS);
    } else if (dirty.current.size === 0) {
      setSaveState("saved");
    }
  });

  // Effect events can only be called from effects, so changes bump a counter
  // that the effect below turns into a delayed save.
  const [saveRequest, setSaveRequest] = useState({ count: 0, delay: 0 });
  function scheduleSave(delay: number) {
    setSaveRequest(({ count }) => ({ count: count + 1, delay }));
  }
  useEffect(() => {
    if (saveRequest.count === 0) return;
    saveTimer.current = setTimeout(() => save(), saveRequest.delay);
    return () => clearTimeout(saveTimer.current);
  }, [saveRequest]);

  async function submit() {
    if (submitStarted.current) return;
    submitStarted.current = true;
    setSubmitting(true);
    setError(undefined);
    let message: string | undefined;
    try {
      const result = await submitExam(
        submission.id,
        Object.entries(answers).map(([question_id, answer]) => ({
          question_id,
          answer,
        })),
      );
      message = result.error;
    } catch {
      message = "Could not reach the server. Check your connection and retry.";
    }
    if (message) {
      setError(message);
      setSubmitting(false);
      submitStarted.current = false;
      // If it was already submitted elsewhere, this shows the result instead.
      router.refresh();
    }
  }

  const onTimeUp = useEffectEvent(() => void submit());

  useEffect(() => {
    // Counts from a fixed end time: background tabs throttle timers.
    const end = Date.now() + initialSeconds.current * 1000;
    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) {
        clearInterval(timer);
        onTimeUp();
      }
    }, 500);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (dirty.current.size > 0 && !submitStarted.current) {
        event.preventDefault();
      }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);

  function setAnswer(id: string, value: string) {
    setAnswers((current) => ({ ...current, [id]: value }));
    dirty.current.add(id);
    setSaveState("saving");
    scheduleSave(AUTOSAVE_DELAY_MS);
  }

  const unanswered = submission.items.filter(
    (item) => !answers[item.question_id].trim(),
  ).length;

  return (
    <>
      <div className="sticky top-0 z-10 -mx-6 mb-6 flex items-center justify-between gap-4 border-b border-slate-200 bg-slate-50/95 px-6 py-3 backdrop-blur">
        <p
          role="timer"
          className={`text-lg font-semibold tabular-nums ${secondsLeft <= 60 ? "text-red-700" : ""}`}
        >
          {formatTime(secondsLeft)}{" "}
          <span className="text-sm font-normal text-slate-600">left</span>
        </p>
        <p aria-live="polite" className="text-sm text-slate-600">
          {saveState === "saved" && "All answers saved"}
          {saveState === "saving" && "Saving…"}
          {saveState === "failed" && (
            <span className="text-red-700">Not saved. Retrying…</span>
          )}
        </p>
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          const question =
            unanswered > 0
              ? `${unanswered} unanswered. Submit anyway?`
              : "Submit your answers? You cannot change them afterwards.";
          if (window.confirm(question)) void submit();
        }}
      >
        <fieldset disabled={submitting || secondsLeft === 0}>
          <MarkSections items={submission.items}>
            {(item, number) => (
              <QuestionInput
                key={item.question_id}
                item={item}
                number={number}
                value={answers[item.question_id]}
                onChange={(value) => setAnswer(item.question_id, value)}
              />
            )}
          </MarkSections>
        </fieldset>
        <div className="mt-6 space-y-4">
          <FormMessage error={error} />
          <button className={buttonClass()} disabled={submitting}>
            {submitting ? "Submitting…" : "Submit assessment"}
          </button>
        </div>
      </form>
    </>
  );
}

function QuestionInput({
  item,
  number,
  value,
  onChange,
}: {
  item: SubmissionItem;
  number: number;
  value: string;
  onChange: (value: string) => void;
}) {
  const heading = (
    <>
      {number}. {item.question_text}{" "}
      <span className="text-sm font-normal text-slate-500">
        ({count(item.marks, "point")})
      </span>
    </>
  );
  const headingClass = "font-medium break-words whitespace-pre-line";
  return (
    <Card>
      {item.options ? (
        <fieldset>
          <legend className={headingClass}>{heading}</legend>
          <div className="mt-4 space-y-2">
            {item.options.map((option) => (
              <label
                key={option}
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-slate-200 px-4 py-2.5 text-sm hover:bg-slate-50 has-checked:border-indigo-500 has-checked:bg-indigo-50"
              >
                <input
                  type="radio"
                  name={item.question_id}
                  checked={value === option}
                  onChange={() => onChange(option)}
                />
                <span className="min-w-0 break-words">{option}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : (
        <label className="block">
          <span className={headingClass}>{heading}</span>
          <textarea
            className={`mt-4 ${inputClass}`}
            rows={item.question_type === "essay" ? 10 : 4}
            maxLength={10_000}
            value={value}
            onChange={(event) => onChange(event.target.value)}
          />
        </label>
      )}
    </Card>
  );
}
