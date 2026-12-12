import type { Metadata } from "next";
import Link from "next/link";
import { ExamList } from "@/components/exam-list";
import {
  ButtonLink,
  Card,
  EmptyState,
  PageHeader,
  StatusBadge,
} from "@/components/ui";
import { load, requireRole } from "@/lib/dal";
import type { Exam, SubmissionSummary } from "@/lib/types";

export const metadata: Metadata = { title: "Dashboard" };

const LATEST = 5;

export default async function TeacherPage() {
  const user = await requireRole("teacher");
  const [exams, submissions] = await Promise.all([
    load<Exam[]>("/exams"),
    load<SubmissionSummary[]>("/submissions"),
  ]);
  const needsReview = submissions.filter(
    (submission) => submission.status === "grading_failed",
  );
  const latest = submissions
    .filter((submission) => submission.status !== "grading_failed")
    .slice(0, LATEST);

  return (
    <>
      <PageHeader title="Dashboard" description={`Welcome, ${user.full_name}.`}>
        <ButtonLink href="/teacher/exams/new">New exam</ButtonLink>
      </PageHeader>
      {exams.length === 0 ? (
        <EmptyState title="No exams yet">
          Create one, then let AI draft the questions.
        </EmptyState>
      ) : (
        <>
          <Stats
            exams={exams}
            submissions={submissions}
            needsReview={needsReview.length}
          />
          <div className="grid items-start gap-8 lg:grid-cols-[1fr_20rem]">
            <section>
              <h2 className="mb-4 text-xl font-semibold">Your exams</h2>
              <ExamList exams={exams} />
            </section>
            <aside className="space-y-8">
              {needsReview.length > 0 && (
                <SubmissionList
                  title="Needs your review"
                  submissions={needsReview}
                />
              )}
              <SubmissionList title="Latest submissions" submissions={latest} />
            </aside>
          </div>
        </>
      )}
    </>
  );
}

/** The mean percentage over graded submissions, or null if there are none. */
function averageScore(submissions: SubmissionSummary[]) {
  const scores = submissions.flatMap(({ final_score, total_marks }) =>
    final_score === null ? [] : [(final_score / total_marks) * 100],
  );
  if (scores.length === 0) return null;
  return Math.round(scores.reduce((sum, score) => sum + score) / scores.length);
}

function Stats({
  exams,
  submissions,
  needsReview,
}: {
  exams: Exam[];
  submissions: SubmissionSummary[];
  needsReview: number;
}) {
  const average = averageScore(submissions);
  const published = exams.filter((exam) => exam.is_published).length;
  const graded = submissions.filter(({ status }) => status === "graded").length;
  const stats = [
    { label: "Exams", value: exams.length, note: `${published} published` },
    {
      label: "Submissions",
      value: submissions.length,
      note: `${graded} graded`,
    },
    {
      label: "Average score",
      value: average === null ? "–" : `${average}%`,
      note: average === null ? "No results yet" : "Across graded submissions",
    },
    {
      label: "Needs review",
      value: needsReview,
      note: needsReview > 0 ? "AI could not finish grading" : "All caught up",
    },
  ];
  return (
    <dl className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map(({ label, value, note }) => (
        <div
          key={label}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <dt className="text-sm text-slate-600">{label}</dt>
          <dd className="mt-1 text-3xl font-semibold">{value}</dd>
          <dd className="mt-1 text-xs text-slate-500">{note}</dd>
        </div>
      ))}
    </dl>
  );
}

function SubmissionList({
  title,
  submissions,
}: {
  title: string;
  submissions: SubmissionSummary[];
}) {
  return (
    <section>
      <h2 className="mb-4 text-xl font-semibold">{title}</h2>
      {submissions.length === 0 ? (
        <EmptyState title="Nothing here yet" />
      ) : (
        <Card className="p-0!">
          <ul className="divide-y divide-slate-100">
            {submissions.map((submission) => (
              <li
                key={submission.id}
                className="relative flex items-start justify-between gap-3 px-5 py-4 text-sm hover:bg-slate-50"
              >
                <div className="min-w-0">
                  <Link
                    href={`/teacher/submissions/${submission.id}`}
                    className="font-medium break-words after:absolute after:inset-0"
                  >
                    {submission.student_name}
                  </Link>
                  <p className="break-words text-slate-600">
                    {submission.exam_title}
                  </p>
                </div>
                {submission.final_score === null ? (
                  <StatusBadge status={submission.status} />
                ) : (
                  <span className="font-medium whitespace-nowrap tabular-nums">
                    {submission.final_score} / {submission.total_marks}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </Card>
      )}
    </section>
  );
}
