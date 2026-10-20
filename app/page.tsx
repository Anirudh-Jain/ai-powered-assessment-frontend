export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-6 py-16 text-slate-900">
      <div className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
        <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-indigo-600">
          AI Powered Assessment
        </p>
        <h1 className="text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Assess faster. Grade smarter.
        </h1>
        <p className="mt-4 max-w-xl text-lg text-slate-600">
          An AI-driven platform for creating exams, evaluating submissions, and tracking performance.
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <a
            href="#"
            className="rounded-full bg-slate-900 px-5 py-3 text-sm font-medium text-white transition hover:bg-slate-700"
          >
            Student Portal
          </a>
          <a
            href="#"
            className="rounded-full border border-slate-300 px-5 py-3 text-sm font-medium text-slate-700 transition hover:border-slate-400 hover:bg-slate-100"
          >
            Teacher Dashboard
          </a>
        </div>
      </div>
    </main>
  );
}
