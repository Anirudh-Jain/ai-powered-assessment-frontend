import { generateQuestions } from "@/lib/actions";
import { QUESTION_TYPES } from "@/lib/types";
import { ActionForm } from "./forms";
import { Field, inputClass } from "./ui";

export function GenerateForm({ examId }: { examId: string }) {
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
