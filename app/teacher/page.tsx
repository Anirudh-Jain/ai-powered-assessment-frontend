import type { Metadata } from "next";
import Link from "next/link";
import {
  Badge,
  ButtonLink,
  Card,
  EmptyState,
  PageHeader,
} from "@/components/ui";
import { load, requireRole } from "@/lib/dal";
import { count } from "@/lib/format";
import type { Exam } from "@/lib/types";

export const metadata: Metadata = { title: "Your exams" };

export default async function TeacherPage() {
  await requireRole("teacher");
  const exams = await load<Exam[]>("/exams");
  return (
    <>
      <PageHeader title="Your exams">
        <ButtonLink href="/teacher/exams/new">New exam</ButtonLink>
      </PageHeader>
      {exams.length === 0 && (
        <EmptyState title="No exams yet">
          Create one, then let AI draft the questions.
        </EmptyState>
      )}
      <ul className="grid gap-4 sm:grid-cols-2">
        {exams.map((exam) => (
          <li key={exam.id}>
            <Card className="relative h-full transition hover:border-indigo-300">
              <div className="flex items-start justify-between gap-3">
                <h2 className="min-w-0 text-lg font-semibold break-words">
                  <Link
                    href={`/teacher/exams/${exam.id}`}
                    className="after:absolute after:inset-0"
                  >
                    {exam.title}
                  </Link>
                </h2>
                <Badge tone={exam.is_published ? "green" : "slate"}>
                  {exam.is_published ? "Published" : "Draft"}
                </Badge>
              </div>
              <p className="mt-3 text-sm text-slate-600">
                {count(exam.question_count, "question")} ·{" "}
                {count(exam.total_marks, "mark")} · {exam.duration_minutes} min
                · {count(exam.submission_count ?? 0, "submission")}
              </p>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}
