import { redirect } from "next/navigation";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme";
import { getUser } from "@/lib/dal";
import { ROLES } from "@/lib/roles";

export default async function AuthLayout({ children }: LayoutProps<"/">) {
  const user = await getUser();
  if (user) redirect(ROLES[user.role].home);
  return (
    <main className="relative flex flex-1 flex-col items-center justify-center px-6 py-16">
      <div className="absolute top-4 right-4">
        <ThemeToggle />
      </div>
      <Logo className="mb-6" />
      <div className="w-full max-w-md rounded-2xl border border-line bg-surface p-8 shadow-sm">
        {children}
      </div>
    </main>
  );
}
