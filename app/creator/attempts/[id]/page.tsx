import type { Metadata } from "next";
import { ActivitySummary } from "@/components/activity-summary";
import { AnswerReview, ScoreSummary } from "@/components/answer-review";
import { AutoRefresh } from "@/components/auto-refresh";
import { ActionButton, ActionForm } from "@/components/forms";
import { MarkSections } from "@/components/mark-sections";
import {
  Card,
  Field,
  inputClass,
  PageHeader,
  StatusBadge,
} from "@/components/ui";
import { overrideMarks, regrade } from "@/lib/actions";
import { path } from "@/lib/api";
import { load, requireRole } from "@/lib/dal";
import type { Submission } from "@/lib/types";

export const metadata: Metadata = { title: "Review attempt" };

export default async function ReviewPage({
  params,
}: PageProps<"/creator/attempts/[id]">) {
  await requireRole("teacher");
  const { id } = await params;
  const submission = await load<Submission>(path`/submissions/${id}`);
  const { status } = submission;
  const canMark = status === "graded" || status === "grading_failed";

  return (
    <>
      <PageHeader
        title={submission.student_name}
        back={{
          href: `/creator/assessments/${submission.exam_id}`,
          label: submission.exam_title,
        }}
        description={<StatusBadge status={status} />}
      >
        {status === "grading_failed" && (
          <ActionButton action={regrade.bind(null, id)} label="Retry scoring" />
        )}
      </PageHeader>
      {status === "grading" && <AutoRefresh />}
      {status === "grading_failed" && (
        <Card className="mb-6 border-danger-line bg-danger-soft text-sm text-danger">
          The AI provider could not score every answer. It may be busy or out of
          quota. Retry later, or set the missing points yourself.
        </Card>
      )}
      {submission.final_score !== null && (
        <ScoreSummary
          score={submission.final_score}
          total={submission.total_marks}
          passed={submission.passed}
          passPercentage={submission.pass_percentage}
        />
      )}
      {submission.activity && (
        <ActivitySummary
          activity={submission.activity}
          items={submission.items}
        />
      )}
      <MarkSections items={submission.items}>
        {(item, number) => (
          <AnswerReview key={item.question_id} item={item} number={number}>
            {canMark && (
              <details
                className="mt-4 border-t border-line pt-4"
                open={item.marks_obtained === null}
              >
                <summary className="cursor-pointer text-sm font-medium text-brand">
                  {item.marks_obtained === null
                    ? "Set points"
                    : "Change points"}
                </summary>
                <div className="mt-4 max-w-md">
                  <ActionForm
                    // Remounts with fresh defaults when the saved marks change.
                    key={`${item.marks_obtained}-${item.feedback}`}
                    action={overrideMarks.bind(null, id, item.question_id)}
                    submitLabel="Save points"
                    pendingLabel="Saving…"
                  >
                    <Field label={`Points (out of ${item.marks})`}>
                      <input
                        className={inputClass}
                        type="number"
                        name="marks_obtained"
                        defaultValue={item.marks_obtained ?? ""}
                        min={0}
                        max={item.marks}
                        step="any"
                        required
                      />
                    </Field>
                    <Field label="Feedback">
                      <textarea
                        className={inputClass}
                        name="feedback"
                        defaultValue={item.feedback ?? ""}
                        maxLength={5000}
                        rows={3}
                      />
                    </Field>
                  </ActionForm>
                </div>
              </details>
            )}
          </AnswerReview>
        )}
      </MarkSections>
    </>
  );
}
