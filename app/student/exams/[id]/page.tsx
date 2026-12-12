import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ActionButton } from "@/components/forms";
import { Card, PageHeader } from "@/components/ui";
import { startExam } from "@/lib/actions";
import { path } from "@/lib/api";
import { load, requireRole } from "@/lib/dal";
import { count } from "@/lib/format";
import type { Exam } from "@/lib/types";

export const metadata: Metadata = { title: "Start exam" };

export default async function ExamIntroPage({
  params,
}: PageProps<"/student/exams/[id]">) {
  await requireRole("student");
  const { id } = await params;
  const exam = await load<Exam>(path`/exams/${id}`);
  if (exam.submission_id) redirect(`/student/submissions/${exam.submission_id}`);

  return (
    <>
      <PageHeader
        title={exam.title}
        description={exam.description}
        back={{ href: "/student", label: "Exams" }}
      />
      <Card className="max-w-2xl">
        <h2 className="text-lg font-semibold">Before you start</h2>
        <ul className="my-4 list-disc space-y-2 pl-5 text-sm text-slate-700">
          <li>
            {count(exam.question_count, "question")},{" "}
            {count(exam.total_marks, "mark")}. You need {exam.pass_percentage}%
            to pass.
          </li>
          <li>
            You have {exam.duration_minutes} minutes. The clock keeps running
            even if you close the page.
          </li>
          <li>
            Questions are grouped by marks, lowest first, and shuffled for each
            student.
          </li>
          <li>You can take this exam once.</li>
          <li>
            Answers save as you go and are submitted automatically when time
            runs out. Written answers are graded by AI.
          </li>
        </ul>
        <ActionButton
          action={startExam.bind(null, id)}
          label="Start exam"
          pendingLabel="Starting…"
        />
      </Card>
    </>
  );
}
