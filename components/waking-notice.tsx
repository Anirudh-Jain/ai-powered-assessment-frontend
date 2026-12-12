"use client";

import { useEffect, useState } from "react";

/** A loading state that explains itself if the server is waking up. */
export function WakingNotice() {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 4000);
    return () => clearTimeout(timer);
  }, []);
  return (
    <div role="status" className="py-24 text-center text-slate-600">
      <div
        aria-hidden
        className="mx-auto mb-4 size-8 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600 motion-reduce:animate-none"
      />
      {slow ? (
        <>
          <p className="font-medium text-slate-900">Waking up the server…</p>
          <p className="mt-1 text-sm">
            It rests when nobody is using it. This can take about a minute.
          </p>
        </>
      ) : (
        <p>Loading…</p>
      )}
    </div>
  );
}
