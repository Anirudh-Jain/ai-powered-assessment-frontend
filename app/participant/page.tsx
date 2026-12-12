import type { Metadata } from "next";
import {
  ButtonLink,
  Card,
  EmptyState,
  PageHeader,
  StatusBadge,
} from "@/components/ui";
import { load, requireRole } from "@/lib/dal";
import { count } from "@/lib/format";
import type { Exam } from "@/lib/types";

export const metadata: Metadata = { title: "Assessments" };

export default async function StudentPage() {
  await requireRole("student");
  const exams = await load<Exam[]>("/exams");
  return (
    <>
      <PageHeader title="Assessments" />
      {exams.length === 0 && (
        <EmptyState title="No assessments available">
          Assessments appear here as soon as a creator publishes them.
        </EmptyState>
      )}
      <ul className="grid gap-4 sm:grid-cols-2">
        {exams.map((exam) => (
          <li key={exam.id}>
            <Card className="flex h-full flex-col">
              <div className="flex items-start justify-between gap-3">
                <h2 className="min-w-0 text-lg font-semibold break-words">
                  {exam.title}
                </h2>
                {exam.submission_status && (
                  <StatusBadge status={exam.submission_status} />
                )}
              </div>
              <p className="mt-1 text-sm text-slate-600">
                {exam.teacher_name} · {count(exam.question_count, "question")} ·{" "}
                {exam.duration_minutes} min
              </p>
              <p className="mt-3 mb-5 line-clamp-3 flex-1 text-sm text-slate-600">
                {exam.description}
              </p>
              <div>
                <ExamLink exam={exam} />
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}

function ExamLink({ exam }: { exam: Exam }) {
  if (!exam.submission_id) {
    return (
      <ButtonLink href={`/participant/assessments/${exam.id}`}>
        View assessment
      </ButtonLink>
    );
  }
  const inProgress = exam.submission_status === "in_progress";
  return (
    <ButtonLink
      href={`/participant/attempts/${exam.submission_id}`}
      variant={inProgress ? "primary" : "secondary"}
    >
      {inProgress ? "Continue" : "See result"}
    </ButtonLink>
  );
}
