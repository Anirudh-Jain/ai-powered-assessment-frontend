import { DemoButtons } from "@/components/demo-buttons";
import { ButtonLink } from "@/components/ui";

const features = [
  {
    title: "Generate questions",
    text: "Pick a topic and difficulty. AI drafts the questions, and you review and edit them before publishing.",
  },
  {
    title: "Run timed exams",
    text: "Answers save as students type, and the server enforces the time limit.",
  },
  {
    title: "Grade automatically",
    text: "Choices are marked instantly. AI grades written answers with feedback, and teachers can change any mark.",
  },
];

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
        <p className="mb-3 text-sm font-medium uppercase tracking-[0.2em] text-indigo-600">
          AI Powered Assessment
        </p>
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Assess faster. Grade smarter.
        </h1>
        <p className="mt-4 max-w-xl text-lg text-slate-600">
          An AI-driven platform for creating exams, evaluating submissions, and
          tracking performance.
        </p>

        <div className="mt-8 flex flex-wrap gap-4">
          <ButtonLink href="/student">Student Portal</ButtonLink>
          <ButtonLink href="/teacher" variant="secondary">
            Teacher Dashboard
          </ButtonLink>
        </div>

        <div className="mt-10 rounded-xl bg-indigo-50 p-6">
          <h2 className="font-semibold">Just looking around?</h2>
          <p className="mt-1 mb-4 text-sm text-slate-600">
            Get a private demo workspace with a sample exam. No sign-up needed,
            and you can switch between teacher and student at any time.
          </p>
          <DemoButtons />
        </div>

        <ul className="mt-10 grid gap-6 sm:grid-cols-3">
          {features.map((feature) => (
            <li key={feature.title}>
              <h2 className="font-semibold">{feature.title}</h2>
              <p className="mt-1 text-sm text-slate-600">{feature.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
