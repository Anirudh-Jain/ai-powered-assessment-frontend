import type { Metadata } from "next";
import { AnswerReview, ScoreSummary } from "@/components/answer-review";
import { AutoRefresh } from "@/components/auto-refresh";
import { ExamTaker } from "@/components/exam-taker";
import { MarkSections } from "@/components/mark-sections";
import { EmptyState, PageHeader } from "@/components/ui";
import { path } from "@/lib/api";
import { load, requireRole } from "@/lib/dal";
import type { Submission } from "@/lib/types";

export const metadata: Metadata = { title: "Exam" };

export default async function SubmissionPage({
  params,
}: PageProps<"/student/submissions/[id]">) {
  await requireRole("student");
  const { id } = await params;
  const submission = await load<Submission>(path`/submissions/${id}`);
  return (
    <>
      <PageHeader
        title={submission.exam_title}
        back={{ href: "/student", label: "Exams" }}
      />
      <Content submission={submission} />
    </>
  );
}

function Content({ submission }: { submission: Submission }) {
  switch (submission.status) {
    case "in_progress":
      return <ExamTaker submission={submission} />;
    case "grading":
      return (
        <>
          <AutoRefresh />
          <EmptyState title="Your answers are being graded">
            This page updates by itself. Written answers can take a minute.
          </EmptyState>
        </>
      );
    case "grading_failed":
      return (
        <EmptyState title="Your answers are submitted">
          Automatic grading did not finish, so your teacher needs to review it.
          Check back later for your result.
        </EmptyState>
      );
    case "graded":
      return (
        <>
          <ScoreSummary
            score={submission.final_score ?? 0}
            total={submission.total_marks}
            passed={submission.passed}
            passPercentage={submission.pass_percentage}
          />
          <MarkSections items={submission.items}>
            {(item, number) => (
              <AnswerReview
                key={item.question_id}
                item={item}
                number={number}
              />
            )}
          </MarkSections>
        </>
      );
  }
}
