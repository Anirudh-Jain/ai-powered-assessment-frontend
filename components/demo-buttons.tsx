import { startDemo } from "@/lib/actions";
import { ActionButton } from "./forms";

export function DemoButtons() {
  const pendingLabel = "Preparing demo… (up to a minute)";
  return (
    <div className="flex flex-wrap gap-3">
      <ActionButton
        action={startDemo.bind(null, "teacher")}
        label="Try as a creator"
        pendingLabel={pendingLabel}
      />
      <ActionButton
        action={startDemo.bind(null, "student")}
        label="Try as a participant"
        pendingLabel={pendingLabel}
        variant="secondary"
      />
    </div>
  );
}
