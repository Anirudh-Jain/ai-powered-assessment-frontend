import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { DemoButtons } from "@/components/demo-buttons";
import { Logo } from "@/components/logo";
import { ButtonLink } from "@/components/ui";
import dashboard from "@/public/screenshots/dashboard.png";
import exam from "@/public/screenshots/exam.png";
import questions from "@/public/screenshots/questions.png";
import result from "@/public/screenshots/result.png";

const steps = [
  {
    title: "Draft questions with AI",
    text: "Pick a topic, difficulty and question type. AI writes the questions and answer key, and you edit anything before publishing.",
    image: questions,
    alt: "Form for generating questions from a topic, type and difficulty",
  },
  {
    title: "Run timed assessments",
    text: "Answers save as people type, the server enforces the time limit, and questions are shuffled for each participant.",
    image: exam,
    alt: "Participant answering a timed assessment with questions grouped by points",
  },
  {
    title: "Score automatically",
    text: "Choices are checked instantly. AI scores written answers with feedback, and creators can change any score.",
    image: result,
    alt: "Scored assessment with a total and feedback on each answer",
  },
];

const stack = ["Next.js", "FastAPI", "PostgreSQL", "Groq", "Docker"];

const repositories = [
  {
    label: "Web app code",
    href: "https://github.com/Anirudh-Jain/ai-powered-assessment-frontend",
  },
  {
    label: "API code",
    href: "https://github.com/Anirudh-Jain/ai-powered-assessment-backend",
  },
];

export default function Home() {
  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-3">
          <Logo />
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-slate-700 hover:underline"
            >
              Log in
            </Link>
            <ButtonLink href="/register" variant="secondary">
              Create account
            </ButtonLink>
          </div>
        </nav>
      </header>

      <main className="flex-1">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">
              Assess faster. Score smarter.
            </h1>
            <p className="mt-5 mb-8 max-w-xl text-lg text-slate-600">
              Create assessments with AI-written questions for hiring, training or
              teaching, and get every answer scored automatically, with feedback.
            </p>
            <DemoButtons />
            <p className="mt-4 max-w-md text-sm text-slate-600">
              No sign-up needed. You get a private workspace with a sample
              assessment, and can switch between creator and participant at any
              time.
            </p>
          </div>
          <Screenshot
            image={dashboard}
            alt="Creator dashboard with totals, assessments and latest attempts"
            sizes="(min-width: 1024px) 36rem, 100vw"
            preload
          />
        </div>

        <section className="border-y border-slate-200 bg-white">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <h2 className="text-3xl font-bold tracking-tight">How it works</h2>
            <ol className="mt-10 grid gap-10 lg:grid-cols-3 lg:gap-8">
              {steps.map((step, index) => (
                <li key={step.title}>
                  <Screenshot
                    image={step.image}
                    alt={step.alt}
                    sizes="(min-width: 1024px) 24rem, 100vw"
                  />
                  <h3 className="mt-5 text-lg font-semibold">
                    {index + 1}. {step.title}
                  </h3>
                  <p className="mt-2 text-slate-600">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-slate-600">
        <p>Built with {stack.join(", ")}</p>
        <ul className="flex flex-wrap gap-6">
          {repositories.map(({ label, href }) => (
            <li key={href}>
              <a href={href} className="text-indigo-700 hover:underline">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </footer>
    </>
  );
}

function Screenshot({
  image,
  alt,
  sizes,
  preload,
}: {
  image: StaticImageData;
  alt: string;
  sizes: string;
  preload?: boolean;
}) {
  return (
    <Image
      src={image}
      alt={alt}
      sizes={sizes}
      preload={preload}
      className="h-auto w-full rounded-xl border border-slate-200 shadow-lg shadow-slate-900/5"
    />
  );
}
