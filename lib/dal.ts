import "server-only";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { api, ApiError } from "./api";
import { ROLES } from "./roles";
import { getToken } from "./session";
import type { Role, User } from "./types";

/** The signed-in user, checked against the backend once per request. */
export const getUser = cache(async (): Promise<User | null> => {
  if (!(await getToken())) return null;
  try {
    return await api<User>("/auth/me");
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
});

export async function requireRole(role: Role): Promise<User> {
  const user = await getUser();
  if (!user) redirect("/login");
  if (user.role !== role) redirect(ROLES[user.role].home);
  return user;
}

/** Loads data for a page, turning missing or malformed ids into a 404 page. */
export async function load<T>(url: string): Promise<T> {
  try {
    return await api<T>(url);
  } catch (error) {
    if (error instanceof ApiError && [404, 422].includes(error.status)) {
      notFound();
    }
    throw error;
  }
}
