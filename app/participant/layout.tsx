import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { WakingNotice } from "@/components/waking-notice";

// Server Actions on these pages may wait for AI or for a sleeping backend.
export const maxDuration = 120;

export default function ParticipantLayout({ children }: LayoutProps<"/participant">) {
  return (
    <Suspense fallback={<WakingNotice />}>
      <AppShell role="student">{children}</AppShell>
    </Suspense>
  );
}
