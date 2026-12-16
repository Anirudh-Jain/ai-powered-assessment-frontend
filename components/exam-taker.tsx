"use client";

import { useRouter } from "next/navigation";
import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ClipboardEvent,
  type DragEvent,
} from "react";
import { saveAnswers, submitExam } from "@/lib/actions";
import { count } from "@/lib/format";
import { formatSelection, parseSelection } from "@/lib/selection";
import type { Submission, SubmissionItem } from "@/lib/types";
import { useConfirm } from "./confirm-dialog";
import { MarkSections } from "./mark-sections";
import { QuestionMap } from "./question-map";
import { buttonClass, buttonFocus, Card, FormMessage, inputClass } from "./ui";
import { useActivity } from "./use-activity";
import { useFlags } from "./use-flags";
import { leaveFullScreen, useFullScreen } from "./use-full-screen";

const AUTOSAVE_DELAY_MS = 1500;
const RETRY_DELAY_MS = 5000;
const LOW_TIME_SECONDS = 5 * 60;
const LAST_MINUTE_SECONDS = 60;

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
  const { flags, toggleFlag } = useFlags(submission.id);
  const { confirm, dialog } = useConfirm();
  const activity = useActivity({
    attemptId: submission.id,
    recording: submission.record_activity,
    blockPaste: submission.block_paste,
    fullScreen: submission.full_screen,
    onReport: () => scheduleSave(0),
  });
  const fullScreen = useFullScreen(submission.full_screen);
  const covered = fullScreen.covered && !submitting;

  const dirty = useRef(new Set<string>());
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const submitStarted = useRef(false);
  const initialSeconds = useRef(submission.seconds_remaining ?? 0);

  const save = useEffectEvent(async () => {
    if (submitStarted.current) return;
    const ids = [...dirty.current];
    const reports = activity.takeUnsent();
    if (ids.length === 0 && reports.length === 0) return;
    dirty.current.clear();
    if (ids.length > 0) setSaveState("saving");
    let failed: boolean;
    try {
      const result = await saveAnswers(
        submission.id,
        ids.map((id) => ({ question_id: id, answer: answers[id] })),
        reports,
      );
      failed = result.error !== undefined;
    } catch {
      failed = true; // offline
    }
    if (failed) {
      ids.forEach((id) => dirty.current.add(id));
      activity.retry(reports);
      if (ids.length > 0) setSaveState("failed");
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
        activity.all(),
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
    } else {
      activity.finish();
      leaveFullScreen();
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

  const questions = submission.items.map((item) => ({
    id: item.question_id,
    answered: answers[item.question_id].trim() !== "",
    flagged: flags.has(item.question_id),
  }));
  const answered = questions.filter((question) => question.answered).length;
  const flagged = questions.filter((question) => question.flagged).length;
  const total = questions.length;

  async function askToSubmit() {
    const open = [
      answered < total && `${total - answered} unanswered`,
      flagged > 0 && `${flagged} flagged for review`,
    ].filter(Boolean);
    const agreed = await confirm({
      title: "Submit your answers?",
      text: `${open.length > 0 ? `You have ${open.join(" and ")}. ` : ""}You cannot change your answers afterwards.`,
      confirmLabel: "Submit",
    });
    if (agreed) void submit();
  }

  return (
    <>
      <div className="sticky top-0 z-10 -mx-6 mb-6 border-b border-line bg-page/95 px-6 pt-3 backdrop-blur">
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <p
            role="timer"
            className={`text-lg font-semibold tabular-nums ${timerColor(secondsLeft)}`}
          >
            {formatTime(secondsLeft)}{" "}
            <span className="text-sm font-normal text-muted">left</span>
          </p>
          <p aria-live="polite" className="text-sm text-muted">
            {saveState === "saved" && "All answers saved"}
            {saveState === "saving" && "Saving…"}
            {saveState === "failed" && (
              <span className="text-danger">Not saved. Retrying…</span>
            )}
          </p>
        </div>
        <p aria-live="assertive" className="sr-only">
          {timeWarning(secondsLeft)}
        </p>
        <details
          className={`group pb-3 text-sm lg:hidden ${covered ? "invisible" : ""}`}
        >
          <summary className="cursor-pointer py-1 text-brand">
            {answered} of {total} answered
          </summary>
          <QuestionMap
            questions={questions}
            className="mt-2 max-h-40 overflow-y-auto p-1"
          />
        </details>
        <div aria-hidden className="-mx-6 h-1 bg-brand-track lg:mt-3">
          <div
            className="h-full bg-brand-fill transition-[width] motion-reduce:transition-none"
            style={{ width: `${(answered / total) * 100}%` }}
          />
        </div>
      </div>

      {submission.record_activity && (
        <p className="mb-6 text-sm text-muted">
          The creator can see when you leave this page or paste long text.
        </p>
      )}
      <div className="relative">
        {covered && (
          <div className="absolute inset-0 z-[5]">
            <Card className="sticky top-32 mx-auto max-w-lg text-center">
              <h2 className="text-lg font-semibold">Continue in full screen</h2>
              <p id="full-screen-text" className="mt-2 mb-6 text-sm text-muted">
                The questions are covered until you return. Your answers are
                kept, but the clock keeps running.
              </p>
              <button
                type="button"
                autoFocus
                aria-describedby="full-screen-text"
                className={buttonClass()}
                onClick={async () => {
                  if (!(await fullScreen.enter())) activity.addNoFullScreen();
                }}
              >
                Open full screen
              </button>
            </Card>
          </div>
        )}
        {/* Invisible rather than removed, to keep the scroll position. */}
        <div
          className={`min-h-72 items-start gap-8 lg:grid lg:grid-cols-[1fr_14rem] ${covered ? "invisible" : ""}`}
        >
          <form
            onCopy={activity.rememberOwnText}
            onCut={activity.rememberOwnText}
            onDragStart={activity.rememberOwnText}
            onSubmit={(event) => {
              event.preventDefault();
              void askToSubmit();
            }}
          >
            <fieldset
              disabled={submitting || secondsLeft === 0}
              className="min-w-0"
            >
              <MarkSections items={submission.items}>
                {(item, number) => (
                  <QuestionInput
                    key={item.question_id}
                    item={item}
                    number={number}
                    value={answers[item.question_id]}
                    onChange={(value) => setAnswer(item.question_id, value)}
                    flagged={flags.has(item.question_id)}
                    onFlag={() => toggleFlag(item.question_id)}
                    onEnter={() => activity.enterQuestion(item.question_id)}
                    onInsert={(event, data) =>
                      activity.insertText(event, data, item.question_id)
                    }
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
          <aside className="sticky top-24 hidden lg:block">
            <Card className="p-5!">
              <h2 className="font-semibold">Questions</h2>
              <p className="mt-1 mb-4 text-sm text-muted">
                {answered} of {total} answered
              </p>
              <QuestionMap
                questions={questions}
                className="-m-1 max-h-[calc(100vh-20rem)] overflow-y-auto p-1"
              />
            </Card>
          </aside>
        </div>
      </div>
      {!submitting && dialog}
    </>
  );
}

function timerColor(secondsLeft: number) {
  if (secondsLeft <= LAST_MINUTE_SECONDS) return "text-danger";
  return secondsLeft <= LOW_TIME_SECONDS ? "text-warning" : "";
}

/** Read out once each, because the text only changes at these two points. */
function timeWarning(secondsLeft: number) {
  if (secondsLeft <= LAST_MINUTE_SECONDS) return "Less than 1 minute left.";
  return secondsLeft <= LOW_TIME_SECONDS ? "Less than 5 minutes left." : "";
}

function QuestionInput({
  item,
  number,
  value,
  onChange,
  flagged,
  onFlag,
  onEnter,
  onInsert,
}: {
  item: SubmissionItem;
  number: number;
  value: string;
  onChange: (value: string) => void;
  flagged: boolean;
  onFlag: () => void;
  onEnter: () => void;
  /** Handles pasted or dropped text. Returns whether it was blocked. */
  onInsert: (event: ClipboardEvent | DragEvent, data: DataTransfer) => boolean;
}) {
  const [pasteBlocked, setPasteBlocked] = useState(false);
  const heading = (
    <>
      {number}. {item.question_text}{" "}
      <span className="text-sm font-normal text-faint">
        ({count(item.marks, "point")})
      </span>
    </>
  );
  const several = item.question_type === "multiple_select";
  const chosen = several ? parseSelection(value) : [value];
  function choose(option: string) {
    if (!several) return onChange(option);
    onChange(
      formatSelection(
        chosen.includes(option)
          ? chosen.filter((other) => other !== option)
          : [...chosen, option],
      ),
    );
  }
  const headingClass = "font-medium break-words whitespace-pre-line";
  return (
    <Card id={`question-${number}`} className="scroll-mt-32" onFocus={onEnter}>
      {item.options ? (
        <fieldset>
          <legend className={headingClass}>{heading}</legend>
          {several && (
            <p className="mt-2 text-sm text-muted">
              Select all that apply. Each wrong option cancels out a correct
              one.
            </p>
          )}
          <div className="mt-4 space-y-2">
            {item.options.map((option) => (
              <label
                key={option}
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-line px-4 py-2.5 text-sm hover:bg-subtle has-checked:border-brand-line has-checked:bg-brand-soft"
              >
                <input
                  type={several ? "checkbox" : "radio"}
                  name={item.question_id}
                  checked={chosen.includes(option)}
                  onChange={() => choose(option)}
                />
                <span className="min-w-0 break-words">{option}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : (
        <>
          <label className="block">
            <span className={headingClass}>{heading}</span>
            <textarea
              className={`mt-4 ${inputClass}`}
              rows={item.question_type === "essay" ? 10 : 4}
              maxLength={10_000}
              value={value}
              onChange={(event) => onChange(event.target.value)}
              onPaste={(event) =>
                setPasteBlocked(onInsert(event, event.clipboardData))
              }
              onDrop={(event) =>
                setPasteBlocked(onInsert(event, event.dataTransfer))
              }
            />
          </label>
          <p aria-live="polite" className="text-sm text-warning">
            {pasteBlocked && "Pasting is turned off for this assessment."}
          </p>
        </>
      )}
      <button
        type="button"
        aria-pressed={flagged}
        aria-label={`Flag question ${number} for review`}
        onClick={onFlag}
        className={`mt-4 rounded-lg px-2 py-1 -ml-2 text-sm text-muted transition hover:bg-subtle aria-pressed:bg-warning-soft aria-pressed:text-warning ${buttonFocus}`}
      >
        ⚑ {flagged ? "Flagged for review" : "Flag for review"}
      </button>
    </Card>
  );
}
