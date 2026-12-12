"use client";

import { useSyncExternalStore } from "react";

const never = () => () => {};

/** Shows a timestamp in the visitor's time zone, which the server can't know. */
export function LocalTime({ value }: { value: string }) {
  const label = useSyncExternalStore(
    never,
    () =>
      new Date(value).toLocaleString(undefined, {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    () => value.slice(0, 10),
  );
  return <time dateTime={value}>{label}</time>;
}
