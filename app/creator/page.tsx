import type { Metadata } from "next";
import Link from "next/link";
import { ExamList } from "@/components/exam-list";
import {
  ButtonLink,
  Card,
  EmptyState,
  PageHeader,
  StatTiles,
  StatusBadge,
} from "@/components/ui";
import { load, requireRole } from "@/lib/dal";
import { average, scorePercentages } from "@/lib/scores";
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
        <ButtonLink href="/creator/sources" variant="secondary">
          Knowledge base
        </ButtonLink>
        <ButtonLink href="/creator/assessments/new">New assessment</ButtonLink>
      </PageHeader>
      {exams.length === 0 ? (
        <EmptyState title="No assessments yet">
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
              <h2 className="mb-4 text-xl font-semibold">Your assessments</h2>
              <ExamList exams={exams} />
            </section>
            <aside className="space-y-8">
              {needsReview.length > 0 && (
                <SubmissionList
                  title="Needs your review"
                  submissions={needsReview}
                />
              )}
              <SubmissionList title="Latest attempts" submissions={latest} />
            </aside>
          </div>
        </>
      )}
    </>
  );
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
  const averageScore = average(scorePercentages(submissions));
  const published = exams.filter((exam) => exam.is_published).length;
  const graded = submissions.filter(({ status }) => status === "graded").length;
  const stats = [
    { label: "Assessments", value: exams.length, note: `${published} published` },
    {
      label: "Attempts",
      value: submissions.length,
      note: `${graded} scored`,
    },
    {
      label: "Average score",
      value: averageScore === null ? "–" : `${averageScore}%`,
      note: averageScore === null ? "No results yet" : "Across scored attempts",
    },
    {
      label: "Needs review",
      value: needsReview,
      note: needsReview > 0 ? "AI could not finish scoring" : "All caught up",
    },
  ];
  return <StatTiles stats={stats} />;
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
          <ul className="divide-y divide-line">
            {submissions.map((submission) => (
              <li
                key={submission.id}
                className="relative flex items-start justify-between gap-3 px-5 py-4 text-sm hover:bg-subtle"
              >
                <div className="min-w-0">
                  <Link
                    href={`/creator/attempts/${submission.id}`}
                    className="font-medium break-words after:absolute after:inset-0"
                  >
                    {submission.student_name}
                  </Link>
                  <p className="break-words text-muted">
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
