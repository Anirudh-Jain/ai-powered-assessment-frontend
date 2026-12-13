import type { Metadata } from "next";
import Link from "next/link";
import { ExamForm } from "@/components/exam-form";
import { ActionButton } from "@/components/forms";
import { GenerateForm } from "@/components/generate-form";
import { LocalTime } from "@/components/local-time";
import { AddQuestion, QuestionCard } from "@/components/question-editor";
import {
  Badge,
  ButtonLink,
  Card,
  EmptyState,
  PageHeader,
  StatusBadge,
} from "@/components/ui";
import { deleteExam, setPublished, updateExam } from "@/lib/actions";
import { path } from "@/lib/api";
import { load, requireRole } from "@/lib/dal";
import { count } from "@/lib/format";
import type { Exam, Question, Source, SubmissionSummary } from "@/lib/types";

export const metadata: Metadata = { title: "Manage assessment" };

export default async function ManageExamPage({
  params,
}: PageProps<"/creator/assessments/[id]">) {
  await requireRole("teacher");
  const { id } = await params;
  const [exam, questions, submissions, sources] = await Promise.all([
    load<Exam>(path`/exams/${id}`),
    load<Question[]>(path`/exams/${id}/questions`),
    load<SubmissionSummary[]>(path`/submissions?exam_id=${id}`),
    load<Source[]>("/sources"),
  ]);
  const draft = !exam.is_published;

  return (
    <>
      <PageHeader
        title={exam.title}
        back={{ href: "/creator", label: "Dashboard" }}
        description={
          <>
            <Badge tone={draft ? "slate" : "green"}>
              {draft ? "Draft" : "Published"}
            </Badge>{" "}
            <span className="ml-2 text-sm">
              {count(exam.question_count, "question")} ·{" "}
              {count(exam.total_marks, "point")} ·{" "}
              {exam.duration_minutes} min · passing score{" "}
              {exam.pass_percentage}%
            </span>
          </>
        }
      >
        {draft && questions.length > 0 && (
          <ActionButton
            action={setPublished.bind(null, id, true)}
            label="Publish"
            confirmation={{
              title: "Publish this assessment?",
              text: "Participants will be able to start it.",
              confirmLabel: "Publish",
            }}
          />
        )}
        {!draft && submissions.length === 0 && (
          <ActionButton
            action={setPublished.bind(null, id, false)}
            label="Unpublish to edit"
            variant="secondary"
          />
        )}
        {submissions.length === 0 && (
          <ActionButton
            action={deleteExam.bind(null, id)}
            label="Delete"
            confirmation={{
              title: "Delete this assessment?",
              text: "Its questions are deleted too. This cannot be undone.",
              confirmLabel: "Delete",
              danger: true,
            }}
            variant="danger"
          />
        )}
      </PageHeader>

      {!draft && (
        <section className="mb-10">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-semibold">Attempts</h2>
            {submissions.some(({ status }) => status === "graded") && (
              <ButtonLink
                href={`/creator/assessments/${id}/results`}
                variant="secondary"
              >
                View results
              </ButtonLink>
            )}
          </div>
          <SubmissionTable submissions={submissions} />
        </section>
      )}

      <div
        className={
          draft ? "grid items-start gap-8 lg:grid-cols-[1fr_20rem]" : undefined
        }
      >
        <section>
          <h2 className="text-xl font-semibold">Questions</h2>
          <p className="mt-1 mb-4 text-sm text-muted">
            Participants see these grouped by points, lowest first, and shuffled
            for each person.
          </p>
          <div className="space-y-4">
            {questions.length === 0 && (
              <EmptyState title="No questions yet">
                Generate some with AI, or write your own.
              </EmptyState>
            )}
            {questions.map((question, index) => (
              <QuestionCard
                key={question.id}
                examId={id}
                question={question}
                number={index + 1}
                editable={draft}
              />
            ))}
            {draft && <AddQuestion examId={id} />}
          </div>
        </section>
        {draft && (
          <aside className="space-y-6 max-lg:order-first">
            <Card>
              <h2 className="mb-4 text-lg font-semibold">Generate with AI</h2>
              <GenerateForm examId={id} sources={sources} />
            </Card>
            <Card>
              <details>
                <summary className="cursor-pointer text-lg font-semibold">
                  Assessment details
                </summary>
                <div className="mt-4">
                  <ExamForm action={updateExam.bind(null, id)} exam={exam} />
                </div>
              </details>
            </Card>
          </aside>
        )}
      </div>
    </>
  );
}

function SubmissionTable({
  submissions,
}: {
  submissions: SubmissionSummary[];
}) {
  if (submissions.length === 0) {
    return <EmptyState title="Nobody has started this assessment yet" />;
  }
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-surface shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-line text-faint">
          <tr>
            {["Participant", "Started", "Status", "Score", "Result"].map(
              (name) => (
                <th key={name} scope="col" className="px-5 py-3 font-medium">
                  {name}
                </th>
              ),
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {submissions.map((submission) => (
            <tr key={submission.id}>
              <td className="px-5 py-3">
                <Link
                  href={`/creator/attempts/${submission.id}`}
                  className="font-medium text-brand hover:underline"
                >
                  {submission.student_name}
                </Link>
                <div className="text-faint">{submission.student_email}</div>
              </td>
              <td className="px-5 py-3 whitespace-nowrap">
                <LocalTime value={submission.started_at} />
              </td>
              <td className="px-5 py-3">
                <StatusBadge status={submission.status} />
              </td>
              <td className="px-5 py-3 whitespace-nowrap">
                {submission.final_score === null
                  ? "–"
                  : `${submission.final_score} / ${submission.total_marks}`}
              </td>
              <td className="px-5 py-3">
                {submission.passed === null
                  ? "–"
                  : submission.passed
                    ? "Passed"
                    : "Not passed"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
