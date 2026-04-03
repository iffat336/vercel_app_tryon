import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import type { AuthSession, AuthUser, LoginInput, RegisterInput, UserRole } from "@/types/store";
import { getDatabase } from "@/lib/database";
import { verifyPassword, hashPassword } from "@/lib/passwords";

export const AUTH_COOKIE_NAME = "kinetic_session";

const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 30;

type UserRow = {
  id: string;
  email: string;
  username: string | null;
  name: string;
  password_hash: string;
  role: UserRole;
  created_at: string;
  email_verified_at: string | null;
  body_height_cm: number | null;
  body_chest_cm: number | null;
  body_waist_cm: number | null;
  fit_preference: string | null;
};

type SessionRow = {
  token: string;
  user_id: string;
  created_at: string;
  expires_at: string;
  last_seen_at: string;
};

function nowIso() {
  return new Date().toISOString();
}

function secureCookies() {
  return process.env.NODE_ENV === "production";
}

function mapUser(row: UserRow): AuthUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    username: row.username,
    role: row.role,
    createdAt: row.created_at,
    emailVerifiedAt: row.email_verified_at,
  };
}

function getUserByEmail(email: string) {
  const db = getDatabase();
  return db
    .prepare(`
      SELECT id, email, username, name, password_hash, role, created_at, email_verified_at,
             body_height_cm, body_chest_cm, body_waist_cm, fit_preference
      FROM users
      WHERE lower(email) = lower(?)
      LIMIT 1
    `)
    .get(email) as UserRow | undefined;
}

function getAdminByUsernameOrEmail(identifier: string) {
  const db = getDatabase();
  return db
    .prepare(`
      SELECT id, email, username, name, password_hash, role, created_at, email_verified_at,
             body_height_cm, body_chest_cm, body_waist_cm, fit_preference
      FROM users
      WHERE role = 'admin' AND (lower(email) = lower(?) OR lower(coalesce(username, '')) = lower(?))
      LIMIT 1
    `)
    .get(identifier, identifier) as UserRow | undefined;
}

function getUserById(userId: string) {
  const db = getDatabase();
  return db
    .prepare(`
      SELECT id, email, username, name, password_hash, role, created_at, email_verified_at,
             body_height_cm, body_chest_cm, body_waist_cm, fit_preference
      FROM users
      WHERE id = ?
      LIMIT 1
    `)
    .get(userId) as UserRow | undefined;
}

export function getSessionByToken(token: string) {
  const db = getDatabase();
  const session = db
    .prepare("SELECT token, user_id, created_at, expires_at, last_seen_at FROM sessions WHERE token = ? LIMIT 1")
    .get(token) as SessionRow | undefined;

  if (!session) {
    return null;
  }

  if (new Date(session.expires_at).getTime() <= Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    return null;
  }

  db.prepare("UPDATE sessions SET last_seen_at = ? WHERE token = ?").run(nowIso(), token);
  const user = getUserById(session.user_id);

  if (!user) {
    db.prepare("DELETE FROM sessions WHERE token = ?").run(token);
    return null;
  }

  return {
    token: session.token,
    user: mapUser(user),
    expiresAt: session.expires_at,
  } satisfies AuthSession;
}

export async function getCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  return token ? getSessionByToken(token) : null;
}

export async function getCurrentUser() {
  return (await getCurrentSession())?.user ?? null;
}

export async function isAuthenticated() {
  return Boolean(await getCurrentUser());
}

export async function isAdminAuthenticated() {
  const user = await getCurrentUser();
  return user?.role === "admin";
}

export function getRequestSession(request: Request) {
  const cookieHeader = request.headers.get("cookie") ?? "";
  const token = cookieHeader
    .split(";")
    .map((entry) => entry.trim())
    .find((entry) => entry.startsWith(`${AUTH_COOKIE_NAME}=`))
    ?.split("=")[1];

  if (!token) {
    return null;
  }

  return getSessionByToken(decodeURIComponent(token));
}

function createSessionForUser(userId: string) {
  const db = getDatabase();
  const token = randomUUID();
  const createdAt = nowIso();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS).toISOString();

  db.prepare("INSERT INTO sessions (token, user_id, created_at, expires_at, last_seen_at) VALUES (?, ?, ?, ?, ?)")
    .run(token, userId, createdAt, expiresAt, createdAt);

  const user = getUserById(userId);

  if (!user) {
    throw new Error("Unable to create session");
  }

  return {
    token,
    user: mapUser(user),
    expiresAt,
  } satisfies AuthSession;
}

export function registerCustomer(input: RegisterInput) {
  const db = getDatabase();
  const existing = getUserByEmail(input.email);

  if (existing) {
    throw new Error("An account with this email already exists");
  }

  const createdAt = nowIso();
  const userId = randomUUID();

  db.prepare(`
    INSERT INTO users (id, email, username, name, password_hash, role, created_at, updated_at, email_verified_at)
    VALUES (?, ?, NULL, ?, ?, 'customer', ?, ?, NULL)
  `).run(userId, input.email.toLowerCase(), input.name, hashPassword(input.password), createdAt, createdAt);

  return createSessionForUser(userId);
}

export function authenticateCustomer(input: LoginInput) {
  const user = getUserByEmail(input.email);

  if (!user || user.role !== "customer" || !verifyPassword(input.password, user.password_hash)) {
    throw new Error("Invalid email or password");
  }

  return createSessionForUser(user.id);
}

export function authenticateAdmin(input: { username: string; password: string }) {
  const user = getAdminByUsernameOrEmail(input.username);

  if (!user || !verifyPassword(input.password, user.password_hash)) {
    throw new Error("Invalid admin credentials");
  }

  return createSessionForUser(user.id);
}

export function validateAdminCredentials(input: { username: string; password: string }) {
  const user = getAdminByUsernameOrEmail(input.username);
  return Boolean(user && verifyPassword(input.password, user.password_hash));
}

export function destroySession(token?: string | null) {
  if (!token) {
    return;
  }

  getDatabase().prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

export async function setAuthSessionCookie(response: NextResponse, session: AuthSession) {
  response.cookies.set({
    name: AUTH_COOKIE_NAME,
    value: session.token,
    httpOnly: true,
    sameSite: "lax",
    secure: secureCookies(),
    path: "/",
    maxAge: Math.floor(SESSION_DURATION_MS / 1000),
    expires: new Date(session.expiresAt),
  });
}

export async function clearAuthSessionCookie(response: NextResponse) {
  response.cookies.set({
    name: AUTH_COOKIE_NAME,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: secureCookies(),
    path: "/",
    maxAge: 0,
  });
}
