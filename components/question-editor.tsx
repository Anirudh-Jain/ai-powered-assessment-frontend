"use client";

import { useState, useTransition } from "react";
import { deleteQuestion, saveQuestion } from "@/lib/actions";
import { count } from "@/lib/format";
import {
  QUESTION_TYPES,
  type Citation as CitationData,
  type Question,
  type QuestionType,
} from "@/lib/types";
import { ActionButton } from "./forms";
import {
  Badge,
  buttonClass,
  Card,
  Field,
  FormMessage,
  inputClass,
} from "./ui";

export function QuestionCard({
  examId,
  question,
  number,
  editable,
}: {
  examId: string;
  question: Question;
  number: number;
  editable: boolean;
}) {
  const [editing, setEditing] = useState(false);
  if (editing) {
    return (
      <Card>
        <QuestionForm
          examId={examId}
          question={question}
          onClose={() => setEditing(false)}
        />
      </Card>
    );
  }
  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <h3 className="min-w-0 font-medium break-words whitespace-pre-line">
          {number}. {question.question_text}
        </h3>
        <Badge>
          {count(question.marks, "point")}
        </Badge>
      </div>
      {question.options ? (
        <ul className="mt-3 space-y-1 text-sm">
          {question.options.map((option) => (
            <li
              key={option}
              className={
                option === question.correct_answer
                  ? "font-medium text-success"
                  : "text-muted"
              }
            >
              {option}
              {option === question.correct_answer && " ✓ (correct)"}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-3 text-sm whitespace-pre-line text-muted">
          <span className="font-medium">Model answer:</span>{" "}
          {question.correct_answer}
        </p>
      )}
      {question.citation && <Citation citation={question.citation} />}
      {editable && (
        <div className="mt-4 flex gap-3">
          <button
            type="button"
            className={buttonClass("secondary")}
            onClick={() => setEditing(true)}
          >
            Edit
          </button>
          <ActionButton
            action={deleteQuestion.bind(null, examId, question.id)}
            label="Delete"
            confirmation={{
              title: "Delete this question?",
              text: "This cannot be undone.",
              confirmLabel: "Delete",
              danger: true,
            }}
            variant="danger"
          />
        </div>
      )}
    </Card>
  );
}

function Citation({ citation }: { citation: CitationData }) {
  return (
    <details className="mt-3 text-sm">
      <summary className="cursor-pointer break-words text-brand">
        Source: {citation.title}
        {citation.location && `, ${citation.location}`}
      </summary>
      <blockquote className="mt-2 border-l-2 border-line-strong pl-3 break-words whitespace-pre-line text-muted">
        {citation.text}
      </blockquote>
      {citation.url && (
        <a
          href={citation.url}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-block text-brand hover:underline"
        >
          Open the page
        </a>
      )}
    </details>
  );
}

export function AddQuestion({ examId }: { examId: string }) {
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button
        type="button"
        className={buttonClass("secondary")}
        onClick={() => setOpen(true)}
      >
        Write a question yourself
      </button>
    );
  }
  return (
    <Card>
      <QuestionForm examId={examId} onClose={() => setOpen(false)} />
    </Card>
  );
}

function QuestionForm({
  examId,
  question,
  onClose,
}: {
  examId: string;
  question?: Question;
  onClose: () => void;
}) {
  const [type, setType] = useState<QuestionType>(
    question?.question_type ?? "multiple_choice",
  );
  const [text, setText] = useState(question?.question_text ?? "");
  const [marks, setMarks] = useState(String(question?.marks ?? 1));
  const [options, setOptions] = useState(
    question?.question_type === "multiple_choice" && question.options
      ? question.options
      : ["", "", "", ""],
  );
  const [correctIndex, setCorrectIndex] = useState(
    Math.max(0, question?.options?.indexOf(question.correct_answer ?? "") ?? 0),
  );
  const [reference, setReference] = useState(
    question && !question.options ? (question.correct_answer ?? "") : "",
  );
  const [error, setError] = useState<string>();
  const [pending, startTransition] = useTransition();

  const choices =
    type === "true_false"
      ? ["True", "False"]
      : type === "multiple_choice"
        ? options
        : null;

  function save() {
    const correct = choices ? (choices[correctIndex] ?? "").trim() : reference;
    if (!correct) {
      setError("Fill in the option marked as correct.");
      return;
    }
    startTransition(async () => {
      const result = await saveQuestion(examId, question?.id ?? null, {
        question_text: text,
        question_type: type,
        options: choices && choices.map((o) => o.trim()).filter(Boolean),
        correct_answer: correct,
        marks: Number(marks),
      });
      if (result.error) setError(result.error);
      else onClose();
    });
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setError(undefined);
        save();
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Question type">
          <select
            className={inputClass}
            value={type}
            onChange={(event) => {
              setType(event.target.value as QuestionType);
              setCorrectIndex(0);
            }}
          >
            {Object.entries(QUESTION_TYPES).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Points">
          <input
            className={inputClass}
            type="number"
            min={1}
            max={100}
            value={marks}
            onChange={(event) => setMarks(event.target.value)}
            required
          />
        </Field>
      </div>
      <Field label="Question">
        <textarea
          className={inputClass}
          rows={3}
          maxLength={5000}
          value={text}
          onChange={(event) => setText(event.target.value)}
          required
        />
      </Field>
      {choices ? (
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-soft">
            Options (select the correct one)
          </legend>
          <div className="space-y-2">
            {choices.map((option, index) => (
              <div key={index} className="flex items-center gap-3">
                <input
                  type="radio"
                  name="correct"
                  aria-label={`Option ${index + 1} is correct`}
                  checked={correctIndex === index}
                  onChange={() => setCorrectIndex(index)}
                />
                {type === "true_false" ? (
                  <span className="text-sm">{option}</span>
                ) : (
                  <input
                    className={inputClass}
                    aria-label={`Option ${index + 1}`}
                    maxLength={500}
                    value={option}
                    onChange={(event) =>
                      setOptions(
                        options.map((old, i) =>
                          i === index ? event.target.value : old,
                        ),
                      )
                    }
                  />
                )}
              </div>
            ))}
          </div>
        </fieldset>
      ) : (
        <Field
          label="Model answer"
          hint="The AI scores written answers against this."
        >
          <textarea
            className={inputClass}
            rows={3}
            maxLength={5000}
            value={reference}
            onChange={(event) => setReference(event.target.value)}
            required
          />
        </Field>
      )}
      <FormMessage error={error} />
      <div className="flex gap-3">
        <button className={buttonClass()} disabled={pending}>
          {pending ? "Saving…" : "Save question"}
        </button>
        <button
          type="button"
          className={buttonClass("secondary")}
          onClick={onClose}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
