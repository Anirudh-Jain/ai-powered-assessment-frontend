# AI Assessment: Web App

Teachers draft exam questions with AI, students take timed exams, and written
answers are graded automatically with feedback.

**[Try the live demo](https://ai-powered-assessment.vercel.app)**: one click, no sign-up. The free API host sleeps
when idle, so the first visit can take about a minute.

| Generate questions | Take the exam | Get feedback |
|---|---|---|
| ![Form for generating questions with AI](public/screenshots/questions.png) | ![Student taking a timed exam](public/screenshots/exam.png) | ![Graded answer with marks and feedback](public/screenshots/result.png) |

**Stack:** Next.js 16 (App Router, Server Components, Server Actions), React 19,
TypeScript, Tailwind CSS 4

The API lives in a separate repository,
[ai-powered-assessment-backend](https://github.com/Anirudh-Jain/ai-powered-assessment-backend),
which also has the architecture overview, a Docker Compose setup for the full
stack, and deployment steps.

## Features

- **Dashboard:** totals, average score, exam search and filters, and submissions
  that need a teacher's review.
- **Exam results:** average score, pass rate, score spread and the hardest
  questions.
- **Teachers:** create exams, generate or write questions, publish, review
  submissions, change marks, and retry failed grading.
- **Students:** timed exams with autosave and automatic submission, then results
  with a score and feedback on every question. Questions are grouped by marks and
  shuffled for each student.
- **One-click demo:** a private workspace with no sign-up, where visitors can
  switch between the teacher and student views.

## Design notes

- The browser never talks to the API. Server Components and Server Actions call it
  with a token kept in an `httpOnly` cookie, so page scripts cannot read it.
- `lib/dal.ts` checks the signed-in user on every protected page, and the API
  authorizes every request again.

## Run locally

Start the [backend](https://github.com/Anirudh-Jain/ai-powered-assessment-backend)
first, then:

```powershell
npm ci
npm run dev
```

Open http://localhost:3000. The app expects the API at `http://localhost:8000`; to
change that, copy `.env.example` to `.env.local` and set `BACKEND_URL`.

## Deploy

Import the repository on [Vercel](https://vercel.com) and set `BACKEND_URL` to the
deployed API's URL.
