import type { Metadata } from "next";
import { ScoreHistogram } from "@/components/score-histogram";
import { Card, EmptyState, PageHeader, StatTiles } from "@/components/ui";
import { path } from "@/lib/api";
import { load, requireRole } from "@/lib/dal";
import { count } from "@/lib/format";
import { average, scorePercentages } from "@/lib/scores";
import {
  QUESTION_TYPES,
  type Exam,
  type QuestionStats,
  type SubmissionSummary,
} from "@/lib/types";

export const metadata: Metadata = { title: "Assessment results" };

export default async function ExamResultsPage({
  params,
}: PageProps<"/creator/assessments/[id]/results">) {
  await requireRole("teacher");
  const { id } = await params;
  const [exam, submissions, questions] = await Promise.all([
    load<Exam>(path`/exams/${id}`),
    load<SubmissionSummary[]>(path`/submissions?exam_id=${id}`),
    load<QuestionStats[]>(path`/exams/${id}/questions/stats`),
  ]);
  const percentages = scorePercentages(submissions);
  const graded = percentages.length;
  const passed = submissions.filter((submission) => submission.passed).length;

  return (
    <>
      <PageHeader
        title="Results"
        back={{ href: `/creator/assessments/${id}`, label: exam.title }}
        description={
          graded > 0 &&
          `Based on ${count(graded, "scored attempt")} out of ${submissions.length}.`
        }
      />
      {graded === 0 ? (
        <EmptyState title="No results yet">
          Results appear here once an attempt has been scored.
        </EmptyState>
      ) : (
        <>
          <StatTiles
            stats={[
              {
                label: "Average score",
                value: `${average(percentages)}%`,
                note: `Passing score ${exam.pass_percentage}%`,
              },
              {
                label: "Pass rate",
                value: `${Math.round((passed / graded) * 100)}%`,
                note: `${passed} of ${graded} passed`,
              },
              {
                label: "Highest score",
                value: `${Math.round(Math.max(...percentages))}%`,
              },
              {
                label: "Lowest score",
                value: `${Math.round(Math.min(...percentages))}%`,
              },
            ]}
          />
          <div className="grid items-start gap-8 lg:grid-cols-2">
            <Card>
              <h2 className="text-lg font-semibold">Score spread</h2>
              <p className="mt-1 mb-4 text-sm text-slate-600">
                Number of participants by score
              </p>
              <ScoreHistogram
                percentages={percentages}
                passMark={exam.pass_percentage}
              />
            </Card>
            <Card>
              <h2 className="text-lg font-semibold">Hardest questions</h2>
              <p className="mt-1 mb-4 text-sm text-slate-600">
                Average points earned on each question, lowest first
              </p>
              <ol className="space-y-5">
                {questions.map((question) => (
                  <QuestionResult key={question.question_id} {...question} />
                ))}
              </ol>
            </Card>
          </div>
        </>
      )}
    </>
  );
}

function QuestionResult({
  question_text,
  question_type,
  marks,
  average_marks,
}: QuestionStats) {
  const percent = Math.round((average_marks / marks) * 100);
  return (
    <li>
      <div className="flex items-start justify-between gap-4 text-sm">
        <p className="line-clamp-2 min-w-0 font-medium break-words">
          {question_text}
        </p>
        <span className="font-semibold tabular-nums">{percent}%</span>
      </div>
      <div aria-hidden className="mt-2 h-2 rounded-full bg-indigo-100">
        <div
          className="h-full rounded-full bg-indigo-600"
          style={{ width: `${percent}%` }}
        />
      </div>
      <p className="mt-1.5 text-xs text-slate-600">
        {QUESTION_TYPES[question_type]} · {Number(average_marks.toFixed(1))} of{" "}
        {count(marks, "point")} on average
      </p>
    </li>
  );
}
