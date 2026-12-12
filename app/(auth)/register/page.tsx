import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm } from "@/components/forms";
import { Field, inputClass } from "@/components/ui";
import { register } from "@/lib/actions";

export const metadata: Metadata = { title: "Create an account" };

const roles = [
  { value: "teacher", label: "Create assessments" },
  { value: "student", label: "Take assessments" },
];

export default function RegisterPage() {
  return (
    <>
      <h1 className="mb-6 text-2xl font-bold">Create an account</h1>
      <ActionForm
        action={register}
        submitLabel="Create account"
        pendingLabel="Creating account…"
        pendingHint="The first request can take up to a minute while the server wakes up."
      >
        <fieldset>
          <legend className="mb-1.5 text-sm font-medium text-slate-700">
            I want to
          </legend>
          <div className="grid grid-cols-2 gap-3">
            {roles.map(({ value, label }) => (
              <label
                key={value}
                className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm has-checked:border-indigo-500 has-checked:bg-indigo-50"
              >
                <input type="radio" name="role" value={value} required />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <Field label="Full name">
          <input
            className={inputClass}
            name="full_name"
            autoComplete="name"
            maxLength={200}
            required
          />
        </Field>
        <Field label="Email">
          <input
            className={inputClass}
            type="email"
            name="email"
            autoComplete="email"
            required
          />
        </Field>
        <Field label="Password" hint="At least 8 characters">
          <input
            className={inputClass}
            type="password"
            name="password"
            autoComplete="new-password"
            minLength={8}
            required
          />
        </Field>
      </ActionForm>
      <p className="mt-6 text-sm text-slate-600">
        Already have an account?{" "}
        <Link href="/login" className="text-indigo-700 hover:underline">
          Log in
        </Link>
      </p>
    </>
  );
}
