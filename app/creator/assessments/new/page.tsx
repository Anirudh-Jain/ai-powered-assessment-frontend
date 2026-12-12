import type { Metadata } from "next";
import { ExamForm } from "@/components/exam-form";
import { Card, PageHeader } from "@/components/ui";
import { createExam } from "@/lib/actions";
import { requireRole } from "@/lib/dal";

export const metadata: Metadata = { title: "New assessment" };

export default async function NewExamPage() {
  await requireRole("teacher");
  return (
    <>
      <PageHeader
        title="New assessment"
        description="Add the questions in the next step."
        back={{ href: "/creator", label: "Dashboard" }}
      />
      <Card className="max-w-2xl">
        <ExamForm action={createExam} />
      </Card>
    </>
  );
}
