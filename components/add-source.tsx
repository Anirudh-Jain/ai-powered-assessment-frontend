"use client";

import { useState } from "react";
import { addSource } from "@/lib/actions";
import { SOURCE_KINDS, type SourceKind } from "@/lib/types";
import { ActionForm } from "./forms";
import { Field, inputClass } from "./ui";

const MAX_FILE_BYTES = 4 * 1024 * 1024;
const KINDS = Object.entries(SOURCE_KINDS) as [SourceKind, string][];

export function AddSource() {
  const [kind, setKind] = useState<SourceKind>("file");
  return (
    <>
      <div
        role="group"
        aria-label="Type of source"
        className="mb-4 grid grid-cols-3 rounded-lg border border-line p-1 text-sm"
      >
        {KINDS.map(([value, label]) => (
          <button
            key={value}
            type="button"
            aria-pressed={kind === value}
            onClick={() => setKind(value)}
            className="rounded-md px-2 py-1 text-muted transition hover:text-ink focus-visible:outline-2 focus-visible:outline-brand-fill aria-pressed:bg-brand-soft aria-pressed:font-medium aria-pressed:text-brand"
          >
            {label}
          </button>
        ))}
      </div>
      <ActionForm
        key={kind}
        action={addSource.bind(null, kind)}
        submitLabel="Add source"
        pendingLabel="Reading…"
        pendingHint="Long documents can take up to a minute."
      >
        {kind === "file" && (
          <Field
            label="File"
            hint="PDF, Word (.docx), text or Markdown, up to 4 MB. Scanned pages cannot be read."
          >
            <input
              className={inputClass}
              type="file"
              name="file"
              accept=".pdf,.docx,.txt,.md"
              onChange={({ target }) => {
                const size = target.files?.[0]?.size ?? 0;
                target.setCustomValidity(
                  size > MAX_FILE_BYTES ? "Use a file of at most 4 MB." : "",
                );
                target.reportValidity();
              }}
              required
            />
          </Field>
        )}
        {kind === "link" && (
          <Field
            label="Link"
            hint="One page is read. Pages that need a login will not work."
          >
            <input
              className={inputClass}
              type="url"
              name="url"
              placeholder="https://"
              maxLength={2000}
              required
            />
          </Field>
        )}
        {kind === "text" && (
          <>
            <Field label="Title">
              <input
                className={inputClass}
                name="title"
                maxLength={200}
                required
              />
            </Field>
            <Field label="Text" hint="Start a line with # to make it a heading.">
              <textarea
                className={inputClass}
                name="text"
                rows={8}
                maxLength={100_000}
                required
              />
            </Field>
          </>
        )}
        <p className="text-xs text-faint">
          The text is sent to AI providers, who may use it to improve their
          products. Do not add anything confidential.
        </p>
      </ActionForm>
    </>
  );
}
