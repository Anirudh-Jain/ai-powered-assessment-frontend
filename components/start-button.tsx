"use client";

import { startExam } from "@/lib/actions";
import { ActionButton } from "./forms";
import { enterFullScreen, leaveFullScreen } from "./use-full-screen";

export function StartButton({
  examId,
  fullScreen,
}: {
  examId: string;
  fullScreen: boolean;
}) {
  return (
    <ActionButton
      action={async () => {
        // Before the request, while the browser still counts this as a click.
        if (fullScreen) void enterFullScreen();
        const result = await startExam(examId);
        if (result?.error) leaveFullScreen();
        return result;
      }}
      label="Start assessment"
      pendingLabel="Starting…"
    />
  );
}
