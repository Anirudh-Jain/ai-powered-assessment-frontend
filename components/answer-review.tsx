import type { ReactNode } from "react";
import type { SubmissionItem } from "@/lib/types";
import { Badge, Card } from "./ui";

/** One answered question, with the key and feedback when they are visible. */
export function AnswerReview({
  item,
  number,
  children,
}: {
  item: SubmissionItem;
  number: number;
  children?: ReactNode;
}) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <h3 className="min-w-0 font-medium break-words whitespace-pre-line">
          {number}. {item.question_text}
        </h3>
        <Badge>
          {item.marks_obtained === null ? "–" : item.marks_obtained} /{" "}
          {item.marks}
        </Badge>
      </div>
      <dl className="mt-4 space-y-3 text-sm">
        <Entry label="Answer">
          {item.answer || <em className="text-slate-500">No answer</em>}
        </Entry>
        {item.correct_answer !== null && (
          <Entry label={item.options ? "Correct answer" : "Reference answer"}>
            {item.correct_answer}
          </Entry>
        )}
        {item.feedback && <Entry label="Feedback">{item.feedback}</Entry>}
      </dl>
      {children}
    </Card>
  );
}

function Entry({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-medium text-slate-500">{label}</dt>
      <dd className="mt-0.5 break-words whitespace-pre-line">{children}</dd>
    </div>
  );
}

export function ScoreSummary({
  score,
  total,
  passed,
  passPercentage,
}: {
  score: number;
  total: number;
  passed: boolean | null;
  passPercentage: number;
}) {
  const percent = total > 0 ? Math.round((score / total) * 100) : 0;
  return (
    <Card className="mb-6 flex flex-wrap items-center justify-between gap-4">
      <div>
        <p className="text-sm text-slate-600">Final score</p>
        <p className="text-3xl font-bold">
          {score} / {total}{" "}
          <span className="text-lg font-medium text-slate-500">
            ({percent}%)
          </span>
        </p>
      </div>
      <div className="text-right">
        <Badge tone={passed ? "green" : "red"}>
          {passed ? "Passed" : "Not passed"}
        </Badge>
        <p className="mt-1 text-sm text-slate-600">
          Pass mark: {passPercentage}%
        </p>
      </div>
    </Card>
  );
}
