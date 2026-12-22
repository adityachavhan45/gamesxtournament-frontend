import { ApiError } from "./db";
import type { User } from "../types";

/** Admin login talks to the real backend (Express + MySQL) through the /api proxy in next.config.ts. */
interface AdminSelf {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: "admin" | "super_admin";
  createdAt: string;
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/admin/auth${path}`, {
      ...init,
      credentials: "same-origin",
      cache: "no-store",
      headers: { "Content-Type": "application/json", ...init?.headers },
    });
  } catch {
    throw new ApiError("Can't reach the server. Please try again.", 0);
  }
  const body = (await res.json().catch(() => null)) as ({ error?: string } & T) | null;
  if (!res.ok) {
    const fallback = res.status >= 500 ? "Server error. Is the backend running?" : "Request failed.";
    throw new ApiError(body?.error ?? fallback, res.status);
  }
  return body as T;
}

function toUser(a: AdminSelf): User {
  return { ...a, gameIds: {}, banned: false };
}

export async function login(email: string, password: string): Promise<User> {
  const { admin } = await call<{ admin: AdminSelf }>("/login", { method: "POST", body: JSON.stringify({ email, password }) });
  return toUser(admin);
}

/** Verifies the httpOnly session cookie. Throws ApiError(401) when logged out. */
export async function me(): Promise<User> {
  const { admin } = await call<{ admin: AdminSelf }>("/me");
  return toUser(admin);
}

export async function logout(): Promise<void> {
  await call("/logout", { method: "POST" }).catch(() => undefined);
}

/** Changes the logged-in admin's own password. Other devices are logged out; this one stays logged in. */
export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  await call("/change-password", { method: "POST", body: JSON.stringify({ currentPassword, newPassword }) });
}
