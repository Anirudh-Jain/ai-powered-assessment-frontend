import { redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { getUser } from "@/lib/dal";
import { ROLES } from "@/lib/roles";

export default async function AuthLayout({ children }: LayoutProps<"/">) {
  const user = await getUser();
  if (user) redirect(ROLES[user.role].home);
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <Logo className="mb-6" />
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        {children}
      </div>
    </main>
  );
}
