import "server-only";
import { getToken } from "./session";

const BACKEND_URL = (
  process.env.BACKEND_URL ?? "http://localhost:8000"
).replace(/\/+$/, "");
// AI generation can be slow, and free hosting takes about a minute to wake up.
const TIMEOUT_MS = 110_000;

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

/** Builds a path with every inserted value encoded, so ids cannot alter it. */
export function path(strings: TemplateStringsArray, ...values: string[]) {
  return String.raw({ raw: strings }, ...values.map(encodeURIComponent));
}

type ValidationDetail = { msg: string; loc: (string | number)[] };

function errorMessage(status: number, body: unknown) {
  const detail = (body as { detail?: string | ValidationDetail[] } | null)
    ?.detail;
  if (typeof detail === "string") return detail;
  if (Array.isArray(detail) && detail.length > 0) {
    const { msg, loc } = detail[0];
    if (msg.startsWith("Value error, ")) return msg.slice(13);
    const field = loc.filter((part) => part !== "body").at(-1);
    return typeof field === "string"
      ? `${field.replaceAll("_", " ").replace("marks", "points")}: ${msg}`
      : msg;
  }
  return `The server returned an error (${status}). Please try again.`;
}

export async function api<T = void>(
  url: string,
  { method = "GET", body }: { method?: string; body?: unknown } = {},
): Promise<T> {
  const token = await getToken();
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  // fetch sets the type of a form itself, because it includes a boundary.
  const isForm = body instanceof FormData;
  if (body !== undefined && !isForm) {
    headers["Content-Type"] = "application/json";
  }

  let response: Response;
  try {
    response = await fetch(BACKEND_URL + url, {
      method,
      headers,
      body: body === undefined || isForm ? body : JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    throw new ApiError(
      503,
      timedOut
        ? "The server took too long to respond. Refresh the page in a moment."
        : "Could not reach the server. Please try again in a moment.",
    );
  }

  const text = await response.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    // A proxy or platform error page, not our API; handled below.
    if (response.ok) throw new ApiError(502, "Unexpected server response.");
  }
  if (!response.ok) {
    throw new ApiError(response.status, errorMessage(response.status, data));
  }
  return data as T;
}
