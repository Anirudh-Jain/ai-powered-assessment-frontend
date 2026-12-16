import { count } from "@/lib/format";
import type { ActivityEvent, SubmissionItem } from "@/lib/types";
import { LocalTime } from "./local-time";
import { Card } from "./ui";

function duration(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = `${seconds % 60} s`;
  return minutes > 0 ? `${minutes} min ${rest}` : rest;
}

function describe({ kind, amount }: ActivityEvent) {
  switch (kind) {
    case "away":
      return `Left the page for ${duration(amount)}`;
    case "paste":
      return `Pasted ${count(amount, "character")}`;
    case "full_screen_exit":
      // Still 0 if they closed the page and never came back.
      return amount > 0
        ? `Left full screen for ${duration(amount)}`
        : "Left full screen";
    case "no_full_screen":
      return "Full screen was not available";
  }
}

function total(events: ActivityEvent[]) {
  return events.reduce((sum, event) => sum + event.amount, 0);
}

/** What the browser noticed during an attempt, for the creator to judge. */
export function ActivitySummary({
  activity,
  items,
}: {
  activity: ActivityEvent[];
  items: SubmissionItem[];
}) {
  const away = activity.filter((event) => event.kind === "away");
  const pastes = activity.filter((event) => event.kind === "paste");
  const exits = activity.filter((event) => event.kind === "full_screen_exit");
  const numbers = new Map(
    items.map((item, index) => [item.question_id, index + 1]),
  );

  return (
    <Card className="mb-6">
      <h2 className="font-semibold">Activity during the attempt</h2>
      {activity.length === 0 ? (
        <p className="mt-2 text-sm text-muted">Nothing unusual was recorded.</p>
      ) : (
        <>
          <ul className="mt-2 space-y-1 text-sm">
            {away.length > 0 && (
              <li>
                Left the page {count(away.length, "time")},{" "}
                {duration(total(away))} in total
              </li>
            )}
            {pastes.length > 0 && (
              <li>
                Pasted long text {count(pastes.length, "time")},{" "}
                {count(total(pastes), "character")} in total
              </li>
            )}
            {exits.length > 0 && (
              <li>
                Left full screen {count(exits.length, "time")},{" "}
                {duration(total(exits))} in total
              </li>
            )}
            {activity.some((event) => event.kind === "no_full_screen") && (
              <li>Took it without full screen, which was not available</li>
            )}
          </ul>
          <details className="mt-4 text-sm">
            <summary className="cursor-pointer font-medium text-brand">
              Show each event
            </summary>
            <ol className="mt-3 divide-y divide-line border-y border-line">
              {activity.map((event, index) => (
                <li
                  key={index}
                  className="flex flex-wrap justify-between gap-x-4 py-2"
                >
                  <span>
                    {describe(event)}
                    {event.question_id !== null && (
                      <span className="text-muted">
                        {" "}
                        · question {numbers.get(event.question_id)}
                      </span>
                    )}
                  </span>
                  <span className="text-muted">
                    <LocalTime value={event.recorded_at} />
                  </span>
                </li>
              ))}
            </ol>
          </details>
          <p className="mt-4 text-xs text-faint">
            These are hints, not proof. A notification or another window can
            look like an absence. They do not affect the score.
          </p>
        </>
      )}
    </Card>
  );
}
