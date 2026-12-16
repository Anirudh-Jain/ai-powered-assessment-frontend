"use server";

// The backend authenticates and authorizes every one of these calls; these
// actions only forward the session token and translate the result for the UI.

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { api, ApiError, path } from "./api";
import { ROLES } from "./roles";
import {
  clearSession,
  saveDemoSession,
  saveSession,
  swapDemoSession,
} from "./session";
import type {
  ActionState,
  ActivityReport,
  Answer,
  AuthResponse,
  DemoSession,
  Exam,
  Question,
  Role,
  Source,
  SourceKind,
  Submission,
} from "./types";

async function attempt<T>(
  call: () => Promise<T>,
): Promise<{ data: T; error?: undefined } | { error: string }> {
  try {
    return { data: await call() };
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return {
      error:
        error.status === 401 && error.message === "Not authenticated"
          ? "Your session has expired. Please log in again."
          : error.message,
    };
  }
}

/** Runs a change, then re-renders the current page with fresh data. */
async function change(
  url: string,
  options: { method: string; body?: unknown },
  success?: string,
): Promise<ActionState> {
  const result = await attempt(() => api<unknown>(url, options));
  if (result.error !== undefined) return { error: result.error };
  refresh();
  return { success };
}

const text = (form: FormData, name: string) => String(form.get(name) ?? "");
const number = (form: FormData, name: string) => Number(form.get(name));

// Accounts

export async function login(
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  const body = { email: text(form, "email"), password: text(form, "password") };
  const result = await attempt(() =>
    api<AuthResponse>("/auth/login", { method: "POST", body }),
  );
  if (result.error !== undefined) return { error: result.error };
  await saveSession(result.data.access_token);
  redirect(ROLES[result.data.user.role].home);
}

export async function register(
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  const body = {
    full_name: text(form, "full_name"),
    email: text(form, "email"),
    password: text(form, "password"),
    role: text(form, "role"),
  };
  const result = await attempt(() =>
    api<AuthResponse>("/auth/register", { method: "POST", body }),
  );
  if (result.error !== undefined) return { error: result.error };
  await saveSession(result.data.access_token);
  redirect(ROLES[result.data.user.role].home);
}

export async function startDemo(role: Role): Promise<ActionState> {
  const result = await attempt(() =>
    api<DemoSession>("/auth/demo", { method: "POST" }),
  );
  if (result.error !== undefined) return { error: result.error };
  const chosen = role === "student" ? "student" : "teacher";
  await saveDemoSession(result.data, chosen);
  redirect(ROLES[chosen].home);
}

export async function switchDemoRole(to: Role) {
  const switched = await swapDemoSession();
  redirect(switched ? ROLES[to === "student" ? to : "teacher"].home : "/login");
}

export async function logout() {
  await clearSession();
  redirect("/");
}

// Exams

function examBody(form: FormData) {
  return {
    title: text(form, "title"),
    description: text(form, "description"),
    duration_minutes: number(form, "duration_minutes"),
    pass_percentage: number(form, "pass_percentage"),
    record_activity: form.has("record_activity"),
    block_paste: form.has("block_paste"),
    full_screen: form.has("full_screen"),
  };
}

export async function createExam(
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  const result = await attempt(() =>
    api<Exam>("/exams", { method: "POST", body: examBody(form) }),
  );
  if (result.error !== undefined) return { error: result.error };
  redirect(`/creator/assessments/${result.data.id}`);
}

export async function updateExam(
  id: string,
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  const options = { method: "PUT", body: examBody(form) };
  return change(path`/exams/${id}`, options, "Saved");
}

export async function deleteExam(id: string): Promise<ActionState> {
  const result = await attempt(() =>
    api(path`/exams/${id}`, { method: "DELETE" }),
  );
  if (result.error !== undefined) return { error: result.error };
  redirect(ROLES.teacher.home);
}

export async function setPublished(
  id: string,
  published: boolean,
): Promise<ActionState> {
  const url = published
    ? path`/exams/${id}/publish`
    : path`/exams/${id}/unpublish`;
  return change(url, { method: "POST" });
}

// Questions

export async function saveQuestion(
  examId: string,
  questionId: string | null,
  question: Omit<Question, "id" | "citation">,
): Promise<ActionState> {
  return questionId
    ? change(path`/exams/${examId}/questions/${questionId}`, {
        method: "PUT",
        body: question,
      })
    : change(path`/exams/${examId}/questions`, {
        method: "POST",
        body: question,
      });
}

export async function deleteQuestion(
  examId: string,
  questionId: string,
): Promise<ActionState> {
  return change(path`/exams/${examId}/questions/${questionId}`, {
    method: "DELETE",
  });
}

export async function generateQuestions(
  examId: string,
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  const body = {
    topic: text(form, "topic"),
    num_questions: number(form, "num_questions"),
    question_type: text(form, "question_type"),
    difficulty: text(form, "difficulty"),
    marks: number(form, "marks"),
    source_ids: form.getAll("source_ids"),
  };
  const result = await attempt(() =>
    api<Question[]>(path`/exams/${examId}/questions/generate`, {
      method: "POST",
      body,
    }),
  );
  if (result.error !== undefined) return { error: result.error };
  refresh();
  const added = result.data.length;
  return {
    success: `Added ${added} question${added === 1 ? "" : "s"}. Review them before publishing.`,
  };
}

// Sources

export async function addSource(
  kind: SourceKind,
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  const requests = {
    file: () => {
      const body = new FormData();
      body.set("file", form.get("file") ?? "");
      return api<Source>("/sources/file", { method: "POST", body });
    },
    link: () =>
      api<Source>("/sources/link", {
        method: "POST",
        body: { url: text(form, "url") },
      }),
    text: () =>
      api<Source>("/sources/text", {
        method: "POST",
        body: { title: text(form, "title"), text: text(form, "text") },
      }),
  };
  const result = await attempt(requests[kind]);
  if (result.error !== undefined) return { error: result.error };
  redirect(`/creator/sources/${result.data.id}`);
}

export async function refreshSource(id: string): Promise<ActionState> {
  return change(path`/sources/${id}/refresh`, { method: "POST" });
}

export async function deleteSource(id: string): Promise<ActionState> {
  const result = await attempt(() =>
    api(path`/sources/${id}`, { method: "DELETE" }),
  );
  if (result.error !== undefined) return { error: result.error };
  redirect("/creator/sources");
}

// Attempts

export async function startExam(examId: string): Promise<ActionState> {
  const result = await attempt(() =>
    api<Submission>(path`/exams/${examId}/start`, { method: "POST" }),
  );
  if (result.error !== undefined) return { error: result.error };
  redirect(`/participant/attempts/${result.data.id}`);
}

export async function saveAnswers(
  submissionId: string,
  answers: Answer[],
  activity: ActivityReport[],
): Promise<ActionState> {
  const result = await attempt(() =>
    api(path`/submissions/${submissionId}/answers`, {
      method: "PUT",
      body: { answers, activity },
    }),
  );
  return { error: result.error };
}

export async function submitExam(
  submissionId: string,
  answers: Answer[],
  activity: ActivityReport[],
): Promise<ActionState> {
  const url = path`/submissions/${submissionId}/submit`;
  return change(url, { method: "POST", body: { answers, activity } });
}

export async function regrade(submissionId: string): Promise<ActionState> {
  return change(path`/submissions/${submissionId}/regrade`, { method: "POST" });
}

export async function overrideMarks(
  submissionId: string,
  questionId: string,
  _: ActionState,
  form: FormData,
): Promise<ActionState> {
  const body = {
    marks_obtained: number(form, "marks_obtained"),
    feedback: text(form, "feedback"),
  };
  return change(
    path`/submissions/${submissionId}/answers/${questionId}/marks`,
    { method: "PUT", body },
    "Saved",
  );
}
