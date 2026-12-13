import type { Metadata } from "next";
import { ActionButton } from "@/components/forms";
import { LocalTime } from "@/components/local-time";
import { Badge, Card, PageHeader } from "@/components/ui";
import { deleteSource, refreshSource } from "@/lib/actions";
import { path } from "@/lib/api";
import { load, requireRole } from "@/lib/dal";
import { count } from "@/lib/format";
import { SOURCE_KINDS, type SourceDetail } from "@/lib/types";

export const metadata: Metadata = { title: "Source" };

export default async function SourcePage({
  params,
}: PageProps<"/creator/sources/[id]">) {
  await requireRole("teacher");
  const { id } = await params;
  const source = await load<SourceDetail>(path`/sources/${id}`);
  return (
    <>
      <PageHeader
        title={source.title}
        back={{ href: "/creator/sources", label: "Knowledge base" }}
        description={
          <>
            <Badge>{SOURCE_KINDS[source.kind]}</Badge>{" "}
            <span className="ml-2 text-sm">
              {count(source.passage_count, "passage")} · added{" "}
              <LocalTime value={source.added_at} />
            </span>
            {source.url && (
              <a
                href={source.url}
                target="_blank"
                rel="noreferrer"
                className="mt-2 block text-sm break-all text-brand hover:underline"
              >
                {source.url}
              </a>
            )}
          </>
        }
      >
        {source.url && (
          <ActionButton
            action={refreshSource.bind(null, id)}
            label="Refresh"
            pendingLabel="Reading the page…"
            variant="secondary"
          />
        )}
        <ActionButton
          action={deleteSource.bind(null, id)}
          label="Delete"
          confirmation={{
            title: "Delete this source?",
            text: "Questions already written from it are kept.",
            confirmLabel: "Delete",
            danger: true,
          }}
          variant="danger"
        />
      </PageHeader>
      <h2 className="text-xl font-semibold">What the AI will read</h2>
      <p className="mt-1 mb-4 text-sm text-muted">
        If the text looks wrong, delete this source and try another format.
      </p>
      <ol className="space-y-4">
        {source.passages.map((passage, index) => (
          <li key={index}>
            <Card>
              {passage.location && (
                <h3 className="mb-2 text-sm font-medium text-faint">
                  {passage.location}
                </h3>
              )}
              <p className="text-sm break-words whitespace-pre-line">
                {passage.text}
              </p>
            </Card>
          </li>
        ))}
      </ol>
    </>
  );
}
