import Link from "next/link";
import { generateQuestions } from "@/lib/actions";
import { QUESTION_TYPES, type Source } from "@/lib/types";
import { ActionForm } from "./forms";
import { Field, inputClass } from "./ui";

export function GenerateForm({
  examId,
  sources,
}: {
  examId: string;
  sources: Source[];
}) {
  return (
    <ActionForm
      action={generateQuestions.bind(null, examId)}
      submitLabel="Generate questions"
      pendingLabel="Generating…"
      pendingHint="This usually takes a few seconds, sometimes longer when the AI is busy."
    >
      <Field label="Topic">
        <input
          className={inputClass}
          name="topic"
          placeholder="e.g. Workplace safety basics"
          maxLength={200}
          required
        />
      </Field>
      <fieldset className="min-w-0">
        <legend className="mb-1.5 text-sm font-medium text-soft">
          Write from your sources (optional)
        </legend>
        {sources.length > 0 && (
          <div className="mb-2 max-h-48 space-y-2 overflow-y-auto rounded-lg border border-line p-3">
            {sources.map((source) => (
              <label key={source.id} className="flex items-start gap-2 text-sm">
                <input
                  type="checkbox"
                  name="source_ids"
                  value={source.id}
                  className="mt-1"
                />
                <span className="min-w-0 break-words">{source.title}</span>
              </label>
            ))}
          </div>
        )}
        <p className="text-xs text-faint">
          {sources.length > 0
            ? "With none selected, AI uses general knowledge. "
            : "AI can write from your own documents and web pages. "}
          <Link
            href="/creator/sources"
            className="text-brand hover:underline"
          >
            Add sources
          </Link>
        </p>
      </fieldset>
      <Field label="Question type">
        <select className={inputClass} name="question_type">
          {Object.entries(QUESTION_TYPES).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Difficulty">
        <select className={inputClass} name="difficulty" defaultValue="medium">
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Questions">
          <input
            className={inputClass}
            type="number"
            name="num_questions"
            defaultValue={5}
            min={1}
            max={25}
            required
          />
        </Field>
        <Field label="Points each">
          <input
            className={inputClass}
            type="number"
            name="marks"
            defaultValue={1}
            min={1}
            max={100}
            required
          />
        </Field>
      </div>
    </ActionForm>
  );
}
