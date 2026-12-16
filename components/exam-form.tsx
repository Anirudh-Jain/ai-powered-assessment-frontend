import type { ComponentProps } from "react";
import type { ActionState, Exam } from "@/lib/types";
import { ActionForm } from "./forms";
import { Field, inputClass } from "./ui";

export function ExamForm({
  action,
  exam,
}: {
  action: (state: ActionState, form: FormData) => Promise<ActionState>;
  exam?: Exam;
}) {
  return (
    <ActionForm
      action={action}
      submitLabel={exam ? "Save details" : "Create assessment"}
      pendingLabel="Saving…"
    >
      <Field label="Title">
        <input
          className={inputClass}
          name="title"
          defaultValue={exam?.title}
          maxLength={200}
          required
        />
      </Field>
      <Field label="Description" hint="Optional. Shown to participants.">
        <textarea
          className={inputClass}
          name="description"
          defaultValue={exam?.description}
          maxLength={5000}
          rows={3}
        />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Time limit (minutes)">
          <input
            className={inputClass}
            type="number"
            name="duration_minutes"
            defaultValue={exam?.duration_minutes ?? 30}
            min={1}
            max={600}
            required
          />
        </Field>
        <Field label="Passing score (%)">
          <input
            className={inputClass}
            type="number"
            name="pass_percentage"
            defaultValue={exam?.pass_percentage ?? 60}
            min={0}
            max={100}
            step="any"
            required
          />
        </Field>
      </div>
      <fieldset className="space-y-3">
        <legend className="mb-1.5 text-sm font-medium text-soft">
          Discourage cheating
        </legend>
        <Setting
          name="record_activity"
          defaultChecked={exam?.record_activity}
          label="Record activity"
          hint="Shows you when a participant leaves the page or pastes long text. They are told before they start."
        />
        <Setting
          name="block_paste"
          defaultChecked={exam?.block_paste}
          label="Block pasting"
          hint="Participants can still move their own text around."
        />
        <Setting
          name="full_screen"
          defaultChecked={exam?.full_screen}
          label="Ask for full screen"
          hint="Covers the questions while a participant is out of full screen, and shows you each time they left it. Devices without full screen, such as iPhones, still work."
        />
      </fieldset>
    </ActionForm>
  );
}

function Setting({
  label,
  hint,
  ...props
}: ComponentProps<"input"> & { label: string; hint: string }) {
  return (
    <label className="flex items-start gap-3 text-sm">
      <input type="checkbox" className="mt-1" {...props} />
      <span>
        {label}
        <span className="block text-xs text-faint">{hint}</span>
      </span>
    </label>
  );
}
