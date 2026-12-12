import type { ReactNode } from "react";
import { count } from "@/lib/format";

/**
 * Renders questions under a heading for each group of equal marks. The API
 * already returns them in that order, so this only marks where groups change.
 */
export function MarkSections<T extends { marks: number }>({
  items,
  children,
}: {
  items: T[];
  children: (item: T, number: number) => ReactNode;
}) {
  const sections = new Map<number, { item: T; number: number }[]>();
  items.forEach((item, index) => {
    const section = sections.get(item.marks) ?? [];
    section.push({ item, number: index + 1 });
    sections.set(item.marks, section);
  });

  return (
    <div className="space-y-10">
      {[...sections].map(([marks, questions], index) => (
        <section key={marks}>
          {sections.size > 1 && (
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 border-b border-slate-200 pb-2">
              <h2 className="text-lg font-semibold">Section {index + 1}</h2>
              <p className="text-sm text-slate-600">
                {count(questions.length, "question")} · {count(marks, "point")}
                {questions.length > 1 && " each"}
              </p>
            </div>
          )}
          <div className="space-y-4">
            {questions.map(({ item, number }) => children(item, number))}
          </div>
        </section>
      ))}
    </div>
  );
}
