import type { ReactNode } from "react";
import { logout, switchDemoRole } from "@/lib/actions";
import { requireRole } from "@/lib/dal";
import { ROLES } from "@/lib/roles";
import { isDemo } from "@/lib/session";
import type { Role } from "@/lib/types";
import { Logo } from "./logo";

export async function AppShell({
  role,
  children,
}: {
  role: Role;
  children: ReactNode;
}) {
  const user = await requireRole(role);
  const otherRole = role === "teacher" ? "student" : "teacher";
  return (
    <>
      {(await isDemo()) && (
        <div className="bg-indigo-700 px-6 py-2 text-center text-sm text-white">
          Demo workspace: you are the {ROLES[role].name}.{" "}
          <form action={switchDemoRole.bind(null, otherRole)} className="inline">
            <button className="font-medium underline underline-offset-2 hover:no-underline">
              Switch to the {ROLES[otherRole].name}
            </button>
          </form>
        </div>
      )}
      <nav className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-6 py-4">
          <Logo href={ROLES[role].home} />
          <div className="flex items-center gap-4 text-sm text-slate-600">
            <span>{user.full_name}</span>
            <form action={logout}>
              <button className="text-indigo-700 hover:underline">
                Log out
              </button>
            </form>
          </div>
        </div>
      </nav>
      <main className="mx-auto w-full max-w-5xl flex-1 px-6 py-10">
        {children}
      </main>
    </>
  );
}
