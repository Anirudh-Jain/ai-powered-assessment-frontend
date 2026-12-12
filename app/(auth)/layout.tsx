import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser } from "@/lib/dal";

export default async function AuthLayout({ children }: LayoutProps<"/">) {
  const user = await getUser();
  if (user) redirect(`/${user.role}`);
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <Link href="/" className="mb-6 font-semibold">
        AI Assessment
      </Link>
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        {children}
      </div>
    </main>
  );
}
