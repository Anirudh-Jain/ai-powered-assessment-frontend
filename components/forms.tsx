"use client";

import {
  startTransition,
  useActionState,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import type { ActionState } from "@/lib/types";
import { useConfirm, type Confirmation } from "./confirm-dialog";
import { buttonClass, FormMessage, type ButtonVariant } from "./ui";

/** A form bound to a Server Action, with pending and result messages. */
export function ActionForm({
  action,
  submitLabel,
  pendingLabel,
  pendingHint,
  children,
}: {
  action: (state: ActionState, form: FormData) => Promise<ActionState>;
  submitLabel: string;
  pendingLabel: string;
  pendingHint?: string;
  children: ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  return (
    <form
      className="space-y-4"
      // onSubmit rather than action: React resets uncontrolled inputs after an
      // action, which would clear the form when the server rejects it.
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        startTransition(() => formAction(form));
      }}
    >
      {children}
      <FormMessage {...(pending ? {} : state)} />
      <button className={buttonClass()} disabled={pending}>
        {pending ? pendingLabel : submitLabel}
      </button>
      {pending && pendingHint && (
        <p className="text-sm text-faint">{pendingHint}</p>
      )}
    </form>
  );
}

/** A button that runs a Server Action, optionally after a confirmation. */
export function ActionButton({
  action,
  label,
  pendingLabel = "Working…",
  confirmation,
  variant,
}: {
  action: () => Promise<ActionState | void>;
  label: string;
  pendingLabel?: string;
  confirmation?: Confirmation;
  variant?: ButtonVariant;
}) {
  const { confirm, dialog } = useConfirm();
  const [pending, run] = useTransition();
  const [error, setError] = useState<string>();
  return (
    <div>
      <button
        type="button"
        className={buttonClass(variant)}
        disabled={pending}
        onClick={async () => {
          if (confirmation && !(await confirm(confirmation))) return;
          setError(undefined);
          run(async () => {
            const result = await action();
            setError(result?.error);
          });
        }}
      >
        {pending ? pendingLabel : label}
      </button>
      {error && (
        <p role="alert" className="mt-2 max-w-xs text-sm text-danger">
          {error}
        </p>
      )}
      {confirmation && dialog}
    </div>
  );
}
