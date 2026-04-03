import type { NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  authenticateAdmin,
  clearAuthSessionCookie,
  getRequestSession,
  isAdminAuthenticated,
  setAuthSessionCookie,
  validateAdminCredentials,
} from "@/lib/auth";

export const ADMIN_COOKIE_NAME = AUTH_COOKIE_NAME;

export function validateAdminLogin(input: { username?: string; password?: string }) {
  return validateAdminCredentials({
    username: String(input.username ?? ""),
    password: String(input.password ?? ""),
  });
}

export function createAdminSession(input: { username?: string; password?: string }) {
  return authenticateAdmin({
    username: String(input.username ?? ""),
    password: String(input.password ?? ""),
  });
}

export function isAdminSessionValue() {
  return true;
}

export { clearAuthSessionCookie as clearAdminSessionCookie, isAdminAuthenticated };

export async function setAdminSessionCookie(response: NextResponse, session: ReturnType<typeof createAdminSession>) {
  await setAuthSessionCookie(response, session);
}

export function isAdminRequestAuthenticated(request: Request) {
  const session = getRequestSession(request);
  return session?.user.role === "admin";
}
