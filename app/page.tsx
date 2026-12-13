import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import { DemoButtons } from "@/components/demo-buttons";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme";
import { ButtonLink } from "@/components/ui";
import dashboardDark from "@/public/screenshots/dashboard-dark.png";
import dashboard from "@/public/screenshots/dashboard.png";
import examDark from "@/public/screenshots/exam-dark.png";
import exam from "@/public/screenshots/exam.png";
import questionsDark from "@/public/screenshots/questions-dark.png";
import questions from "@/public/screenshots/questions.png";
import resultDark from "@/public/screenshots/result-dark.png";
import result from "@/public/screenshots/result.png";

const steps = [
  {
    title: "Draft questions with AI",
    text: "Pick a topic, or add your own documents and web pages. AI writes the questions and answer key, and you edit anything before publishing.",
    images: { light: questions, dark: questionsDark },
    alt: "Form for generating questions from a topic, type and difficulty",
  },
  {
    title: "Run timed assessments",
    text: "Answers save as people type, the server enforces the time limit, and questions are shuffled for each participant.",
    images: { light: exam, dark: examDark },
    alt: "Participant answering a timed assessment with questions grouped by points",
  },
  {
    title: "Score automatically",
    text: "Choices are checked instantly. AI scores written answers with feedback, and creators can change any score.",
    images: { light: result, dark: resultDark },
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
      <header className="border-b border-line bg-surface">
        <nav className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 py-3">
          <Logo />
          <div className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-soft hover:underline"
            >
              Log in
            </Link>
            <ButtonLink href="/register" variant="secondary">
              Sign up
            </ButtonLink>
            <ThemeToggle />
          </div>
        </nav>
      </header>

      <main className="flex-1">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">
              Assess faster. Score smarter.
            </h1>
            <p className="mt-5 mb-8 max-w-xl text-lg text-muted">
              Create assessments with AI-written questions for hiring, training or
              teaching, and get every answer scored automatically, with feedback.
            </p>
            <DemoButtons />
            <p className="mt-4 max-w-md text-sm text-muted">
              No sign-up needed. You get a private workspace with a sample
              assessment, and can switch between creator and participant at any
              time.
            </p>
          </div>
          <Screenshot
            images={{ light: dashboard, dark: dashboardDark }}
            alt="Creator dashboard with totals, assessments and latest attempts"
            sizes="(min-width: 1024px) 36rem, 100vw"
            fetchPriority="high"
          />
        </div>

        <section className="border-y border-line bg-surface">
          <div className="mx-auto max-w-6xl px-6 py-16">
            <h2 className="text-3xl font-bold tracking-tight">How it works</h2>
            <ol className="mt-10 grid gap-10 lg:grid-cols-3 lg:gap-8">
              {steps.map((step, index) => (
                <li key={step.title}>
                  <Screenshot
                    images={step.images}
                    alt={step.alt}
                    sizes="(min-width: 1024px) 24rem, 100vw"
                  />
                  <h3 className="mt-5 text-lg font-semibold">
                    {index + 1}. {step.title}
                  </h3>
                  <p className="mt-2 text-muted">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>

      <footer className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-muted">
        <p>Built with {stack.join(", ")}</p>
        <ul className="flex flex-wrap gap-6">
          {repositories.map(({ label, href }) => (
            <li key={href}>
              <a href={href} className="text-brand hover:underline">
                {label}
              </a>
            </li>
          ))}
        </ul>
      </footer>
    </>
  );
}

/** Both versions are lazy, so the browser only loads the one being shown. */
function Screenshot({
  images,
  alt,
  ...props
}: {
  images: { light: StaticImageData; dark: StaticImageData };
  alt: string;
  sizes: string;
  fetchPriority?: "high";
}) {
  const className =
    "h-auto w-full rounded-xl border border-line shadow-lg shadow-black/5";
  return (
    <>
      <Image
        src={images.light}
        alt={alt}
        className={`${className} dark:hidden`}
        {...props}
      />
      <Image
        src={images.dark}
        alt={alt}
        className={`${className} hidden dark:block`}
        {...props}
      />
    </>
  );
}
