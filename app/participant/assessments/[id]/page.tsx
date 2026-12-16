import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { StartButton } from "@/components/start-button";
import { Card, PageHeader } from "@/components/ui";
import { path } from "@/lib/api";
import { load, requireRole } from "@/lib/dal";
import { count } from "@/lib/format";
import type { Exam } from "@/lib/types";

export const metadata: Metadata = { title: "Start assessment" };

export default async function ExamIntroPage({
  params,
}: PageProps<"/participant/assessments/[id]">) {
  await requireRole("student");
  const { id } = await params;
  const exam = await load<Exam>(path`/exams/${id}`);
  if (exam.submission_id)
    redirect(`/participant/attempts/${exam.submission_id}`);

  return (
    <>
      <PageHeader
        title={exam.title}
        description={exam.description}
        back={{ href: "/participant", label: "Assessments" }}
      />
      <Card className="max-w-2xl">
        <h2 className="text-lg font-semibold">Before you start</h2>
        <ul className="my-4 list-disc space-y-2 pl-5 text-sm text-soft">
          <li>
            {count(exam.question_count, "question")},{" "}
            {count(exam.total_marks, "point")}. You need {exam.pass_percentage}%
            to pass.
          </li>
          <li>
            You have {exam.duration_minutes} minutes. The clock keeps running
            even if you close the page.
          </li>
          <li>
            Questions are grouped by points, lowest first. Questions and options
            are shuffled for each participant.
          </li>
          <li>You can take this assessment once.</li>
          <li>
            Answers save as you go and are submitted automatically when time
            runs out. Written answers are scored by AI.
          </li>
          {exam.record_activity && (
            <li>
              <strong className="font-medium text-ink">
                Your activity is recorded:
              </strong>{" "}
              when you leave the page and for how long, and when you paste long
              text (its length, not its content). The creator sees this beside
              your answers. It does not change your score by itself.
            </li>
          )}
          {exam.block_paste && (
            <li>You cannot paste text from elsewhere into your answers.</li>
          )}
          {exam.full_screen && (
            <li>
              <strong className="font-medium text-ink">
                This assessment uses full screen.
              </strong>{" "}
              If you leave it, the questions are covered until you return, and
              the clock keeps running. The creator sees when you left and for
              how long. If your device has no full screen, you can still take
              the assessment, and the creator sees that too.
            </li>
          )}
        </ul>
        <StartButton examId={id} fullScreen={exam.full_screen} />
      </Card>
    </>
  );
}
