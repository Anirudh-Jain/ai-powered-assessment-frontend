import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/forms";
import { Field, inputClass } from "@/components/ui";
import { login } from "@/lib/actions";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Log in</h1>
      <ActionForm
        action={login}
        submitLabel="Log in"
        pendingLabel="Logging in…"
        pendingHint="The first request can take up to a minute while the server wakes up."
      >
        <Field label="Email">
          <input
            className={inputClass}
            type="email"
            name="email"
            autoComplete="email"
            required
          />
        </Field>
        <Field label="Password">
          <input
            className={inputClass}
            type="password"
            name="password"
            autoComplete="current-password"
            required
          />
        </Field>
      </ActionForm>
      <p className="mt-6 text-sm text-slate-600">
        New here?{" "}
        <Link href="/register" className="text-indigo-700 hover:underline">
          Create an account
        </Link>{" "}
        or{" "}
        <Link href="/" className="text-indigo-700 hover:underline">
          try the demo
        </Link>
        .
      </p>
    </>
  );
}
