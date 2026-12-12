"use client";

import { buttonClass } from "@/components/ui";

export default function ErrorPage({
  unstable_retry: retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <h1 className="text-2xl font-bold">Something went wrong</h1>
      <p className="mt-2 mb-6 text-slate-600">
        The server may still be waking up. Wait a moment, then try again.
      </p>
      <button className={buttonClass()} onClick={() => retry()}>
        Try again
      </button>
    </main>
  );
}
