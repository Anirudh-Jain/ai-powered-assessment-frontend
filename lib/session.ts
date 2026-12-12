import "server-only";
import { cookies } from "next/headers";
import type { DemoSession, Role } from "./types";

export const SESSION_COOKIE = "session";
// In a demo, holds the other role's token so visitors can switch sides.
const DEMO_COOKIE = "demo_other_session";

const options = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 60 * 60 * 24, // matches the backend's JWT_EXPIRATION_HOURS default
} as const;

export async function getToken() {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

export async function isDemo() {
  return (await cookies()).has(DEMO_COOKIE);
}

export async function saveSession(token: string) {
  const store = await cookies();
  store.set(SESSION_COOKIE, token, options);
  store.delete(DEMO_COOKIE);
}

export async function saveDemoSession(demo: DemoSession, role: Role) {
  const other = role === "teacher" ? "student" : "teacher";
  const store = await cookies();
  store.set(SESSION_COOKIE, demo[role].access_token, options);
  store.set(DEMO_COOKIE, demo[other].access_token, options);
}

export async function swapDemoSession() {
  const store = await cookies();
  const current = store.get(SESSION_COOKIE)?.value;
  const other = store.get(DEMO_COOKIE)?.value;
  if (!current || !other) return false;
  store.set(SESSION_COOKIE, other, options);
  store.set(DEMO_COOKIE, current, options);
  return true;
}

export async function clearSession() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  store.delete(DEMO_COOKIE);
}
