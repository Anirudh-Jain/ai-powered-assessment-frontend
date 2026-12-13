import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { SubmissionStatus } from "@/lib/types";

export const buttonFocus =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-fill";
const variants = {
  primary: "bg-action text-on-action hover:bg-action-hover",
  secondary:
    "border border-line-strong bg-surface text-soft hover:border-faint hover:bg-subtle",
  danger: "border border-danger-line bg-surface text-danger hover:bg-danger-soft",
};

export type ButtonVariant = keyof typeof variants;

export function buttonClass(variant: ButtonVariant = "primary") {
  return `inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60 ${buttonFocus} ${variants[variant]}`;
}

export const inputClass =
  "w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-sm text-ink placeholder:text-faint focus:border-brand-line focus:outline-2 focus:outline-brand-line/40";

export function ButtonLink({
  variant,
  ...props
}: ComponentProps<typeof Link> & { variant?: ButtonVariant }) {
  return <Link className={buttonClass(variant)} {...props} />;
}

export function Card({
  className = "",
  ...props
}: ComponentProps<"section">) {
  return (
    <section
      className={`rounded-2xl border border-line bg-surface p-6 shadow-sm ${className}`}
      {...props}
    />
  );
}

/** A labelled control. The label wraps the control, so no ids are needed. */
export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-soft">
        {label}
      </span>
      {children}
      {hint && <span className="mt-1 block text-xs text-faint">{hint}</span>}
    </label>
  );
}

const tones = {
  slate: "bg-subtle text-soft",
  indigo: "bg-brand-soft text-brand",
  green: "bg-success-soft text-success",
  red: "bg-danger-soft text-danger",
  amber: "bg-warning-soft text-warning",
};

export function Badge({
  tone = "slate",
  children,
}: {
  tone?: keyof typeof tones;
  children: ReactNode;
}) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

const statuses = {
  in_progress: { tone: "indigo", label: "In progress" },
  grading: { tone: "amber", label: "Scoring" },
  graded: { tone: "green", label: "Scored" },
  grading_failed: { tone: "red", label: "Waiting for review" },
} as const;

export function StatusBadge({ status }: { status: SubmissionStatus }) {
  const { tone, label } = statuses[status];
  return <Badge tone={tone}>{label}</Badge>;
}

export function FormMessage({
  error,
  success,
}: {
  error?: string;
  success?: string;
}) {
  return (
    <div aria-live="polite">
      {error && (
        <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">
          {error}
        </p>
      )}
      {success && (
        <p className="rounded-lg bg-success-soft px-3 py-2 text-sm text-success">
          {success}
        </p>
      )}
    </div>
  );
}

export function PageHeader({
  title,
  description,
  back,
  children,
}: {
  title: string;
  description?: ReactNode;
  back?: { href: string; label: string };
  children?: ReactNode;
}) {
  return (
    <header className="mb-8">
      {back && (
        <Link
          href={back.href}
          className="mb-3 inline-block text-sm text-brand hover:underline"
        >
          ← {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold tracking-tight break-words">
            {title}
          </h1>
          {description && (
            <div className="mt-2 whitespace-pre-line text-muted">
              {description}
            </div>
          )}
        </div>
        {children && <div className="flex flex-wrap gap-3">{children}</div>}
      </div>
    </header>
  );
}

export function StatTiles({
  stats,
}: {
  stats: { label: string; value: ReactNode; note?: string }[];
}) {
  return (
    <dl className="mb-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map(({ label, value, note }) => (
        <div
          key={label}
          className="rounded-2xl border border-line bg-surface p-5 shadow-sm"
        >
          <dt className="text-sm text-muted">{label}</dt>
          <dd className="mt-1 text-3xl font-semibold">{value}</dd>
          {note && <dd className="mt-1 text-xs text-faint">{note}</dd>}
        </div>
      ))}
    </dl>
  );
}

export function EmptyState({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-line-strong p-10 text-center">
      <p className="font-medium">{title}</p>
      {children && <div className="mt-2 text-sm text-muted">{children}</div>}
    </div>
  );
}
