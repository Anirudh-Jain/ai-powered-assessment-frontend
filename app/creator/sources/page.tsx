import type { Metadata } from "next";
import Link from "next/link";
import { AddSource } from "@/components/add-source";
import { LocalTime } from "@/components/local-time";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui";
import { load, requireRole } from "@/lib/dal";
import { count } from "@/lib/format";
import { SOURCE_KINDS, type Source } from "@/lib/types";

export const metadata: Metadata = { title: "Knowledge base" };

export default async function SourcesPage() {
  await requireRole("teacher");
  const sources = await load<Source[]>("/sources");
  return (
    <>
      <PageHeader
        title="Knowledge base"
        description="Add your own material, and AI can write questions from it. Only you can see it."
        back={{ href: "/creator", label: "Dashboard" }}
      />
      <div className="grid items-start gap-8 lg:grid-cols-[1fr_20rem]">
        <section>
          <h2 className="mb-4 text-xl font-semibold">Your sources</h2>
          {sources.length === 0 ? (
            <EmptyState title="No sources yet">
              Add a document, a web page or some text.
            </EmptyState>
          ) : (
            <ul className="space-y-4">
              {sources.map((source) => (
                <li key={source.id}>
                  <Card className="relative transition hover:border-brand-line">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="min-w-0 font-semibold break-words">
                        <Link
                          href={`/creator/sources/${source.id}`}
                          className="after:absolute after:inset-0"
                        >
                          {source.title}
                        </Link>
                      </h3>
                      <Badge>{SOURCE_KINDS[source.kind]}</Badge>
                    </div>
                    <p className="mt-2 text-sm text-muted">
                      {count(source.passage_count, "passage")} · added{" "}
                      <LocalTime value={source.added_at} />
                    </p>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </section>
        <aside className="max-lg:order-first">
          <Card>
            <h2 className="mb-4 text-lg font-semibold">Add a source</h2>
            <AddSource />
          </Card>
        </aside>
      </div>
    </>
  );
}
