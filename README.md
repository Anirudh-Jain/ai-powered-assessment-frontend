# Assenzo: Web App

Assenzo is an assessment platform for hiring, training and teaching. Creators draft
questions with AI, participants take timed assessments, and written answers are
scored automatically with feedback.

**[Try the live demo](https://assenzo.vercel.app)**: one click, no sign-up. The free API host sleeps
when idle, so the first visit can take about a minute.

| Generate questions | Take the assessment | Get feedback |
|---|---|---|
| ![Form for generating questions with AI](public/screenshots/questions.png) | ![Participant taking a timed assessment](public/screenshots/exam.png) | ![Scored answer with points and feedback](public/screenshots/result.png) |

**Stack:** Next.js 16 (App Router, Server Components, Server Actions), React 19,
TypeScript, Tailwind CSS 4

The API lives in a separate repository,
[assenzo-api](https://github.com/Anirudh-Jain/assenzo-api),
which also has the architecture overview, a Docker Compose setup for the full
stack, and deployment steps.

## Features

- **Dashboard:** totals, average score, assessment search and filters, and
  attempts that need the creator's review.
- **Results:** average score, pass rate, score spread and the hardest
  questions.
- **Creators:** create assessments, generate or write questions, publish, review
  attempts, change points, and retry failed scoring.
- **Question types:** multiple choice with one or several correct options, true or
  false, short answer and essay.
- **Knowledge base:** creators add documents, web pages or text, check what was
  read, and have AI write questions from it. Each question shows the passage it
  came from.
- **Participants:** timed assessments with autosave and automatic submission, then
  results with a score and feedback on every question. Questions are grouped by
  points and shuffled for each participant.
- **Signs of cheating:** a creator can choose to see when a participant left the
  page or pasted long text, and can block pasting. Participants are told first,
  and it never changes a score. Full screen can be asked for too: the questions are
  covered while a participant is out of it.
- **Finding your way in an assessment:** a question list shows what is answered,
  questions can be flagged for review, and the timer warns at five minutes and
  one minute.
- **Light and dark themes:** follows the device, with a switch in the header.
- **One-click demo:** a private workspace with no sign-up, where visitors can
  switch between the creator and participant views.

## Design

```mermaid
flowchart TB
    B[Browser] -->|opens a page| X["<b>proxy.ts</b><br/>sends signed-out<br/>visitors to log in"]
    B -->|submits a form| X
    X --> P["<b>Pages</b><br/>Server Components"]
    X --> S["<b>lib/actions.ts</b><br/>Server Actions"]
    P --> L["<b>lib/dal.ts</b><br/>checks the role,<br/>loads data"]
    L --> C["<b>lib/api.ts</b><br/>adds the token"]
    S --> C
    C -->|REST + JWT| A[API]
    C -.->|reads| K["<b>lib/session.ts</b><br/>httpOnly cookie"]
    S -.->|login, logout| K
```

- The browser never talks to the API. Server Components and Server Actions call it
  with a token kept in an `httpOnly` cookie, so page scripts cannot read it.
- `lib/dal.ts` checks the signed-in user on every protected page, and the API
  authorizes every request again.
- Colors are named by purpose in `app/globals.css`, each with a light and a dark
  value, so components rarely need theme-specific classes.
- The code follows the API's names: `exam` is an assessment, `teacher` a creator,
  `student` a participant, `submission` an attempt and `marks` are points.

## Run locally

Start the [backend](https://github.com/Anirudh-Jain/assenzo-api)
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
