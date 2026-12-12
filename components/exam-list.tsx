"use client";

import Link from "next/link";
import { useState } from "react";
import { count } from "@/lib/format";
import type { Exam } from "@/lib/types";
import { Badge, Card, EmptyState, inputClass } from "./ui";

const FILTERS = {
  all: { label: "All", matches: () => true },
  published: { label: "Published", matches: (exam: Exam) => exam.is_published },
  draft: { label: "Drafts", matches: (exam: Exam) => !exam.is_published },
};
type Filter = keyof typeof FILTERS;

/** The creator's assessments, with search and a status filter. */
export function ExamList({ exams }: { exams: Exam[] }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const text = search.trim().toLowerCase();
  const found = exams.filter((exam) => exam.title.toLowerCase().includes(text));
  const visible = found.filter(FILTERS[filter].matches);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input
          type="search"
          aria-label="Search assessments"
          placeholder="Search assessments"
          className={`${inputClass} sm:max-w-60`}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <div
          role="group"
          aria-label="Filter by status"
          className="flex rounded-lg border border-slate-200 bg-white p-1 text-sm"
        >
          {(Object.keys(FILTERS) as Filter[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={filter === key}
              onClick={() => setFilter(key)}
              className="rounded-md px-3 py-1 text-slate-600 transition hover:text-slate-900 focus-visible:outline-2 focus-visible:outline-indigo-600 aria-pressed:bg-indigo-50 aria-pressed:font-medium aria-pressed:text-indigo-700"
            >
              {FILTERS[key].label}{" "}
              <span className="tabular-nums">
                {found.filter(FILTERS[key].matches).length}
              </span>
            </button>
          ))}
        </div>
        <p aria-live="polite" className="sr-only">
          {count(visible.length, "assessment")} shown
        </p>
      </div>

      {visible.length === 0 && (
        <EmptyState title="No assessments match">
          Try a different search or filter.
        </EmptyState>
      )}
      <ul className="space-y-4">
        {visible.map((exam) => (
          <li key={exam.id}>
            <Card className="relative transition hover:border-indigo-300">
              <div className="flex items-start justify-between gap-3">
                <h3 className="min-w-0 text-lg font-semibold break-words">
                  <Link
                    href={`/creator/assessments/${exam.id}`}
                    className="after:absolute after:inset-0"
                  >
                    {exam.title}
                  </Link>
                </h3>
                <Badge tone={exam.is_published ? "green" : "slate"}>
                  {exam.is_published ? "Published" : "Draft"}
                </Badge>
              </div>
              <p className="mt-2 text-sm text-slate-600">
                {count(exam.question_count, "question")} ·{" "}
                {count(exam.total_marks, "point")} · {exam.duration_minutes} min
                · {count(exam.submission_count ?? 0, "attempt")}
              </p>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}
