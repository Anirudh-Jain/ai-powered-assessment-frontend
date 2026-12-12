"use client";

import {
  startTransition,
  useActionState,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import type { ActionState } from "@/lib/types";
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
        <p className="text-sm text-slate-500">{pendingHint}</p>
      )}
    </form>
  );
}

/** A button that runs a Server Action, optionally after a confirmation. */
export function ActionButton({
  action,
  label,
  pendingLabel = "Working…",
  confirm,
  variant,
}: {
  action: () => Promise<ActionState | void>;
  label: string;
  pendingLabel?: string;
  confirm?: string;
  variant?: ButtonVariant;
}) {
  const [pending, run] = useTransition();
  const [error, setError] = useState<string>();
  return (
    <div>
      <button
        type="button"
        className={buttonClass(variant)}
        disabled={pending}
        onClick={() => {
          if (confirm && !window.confirm(confirm)) return;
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
        <p role="alert" className="mt-2 max-w-xs text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}
