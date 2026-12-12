import { ButtonLink } from "@/components/ui";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <h1 className="text-2xl font-bold">Page not found</h1>
      <p className="mt-2 mb-6 text-slate-600">
        It may have been removed, or you may not have access to it.
      </p>
      <ButtonLink href="/">Go home</ButtonLink>
    </main>
  );
}
