import { Suspense } from "react";
import { AppShell } from "@/components/app-shell";
import { WakingNotice } from "@/components/waking-notice";

// Server Actions on these pages may wait for AI or for a sleeping backend.
export const maxDuration = 120;

export default function CreatorLayout({ children }: LayoutProps<"/creator">) {
  return (
    <Suspense fallback={<WakingNotice />}>
      <AppShell role="teacher">{children}</AppShell>
    </Suspense>
  );
}
