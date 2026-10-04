// lib/auth.ts — sunucu tarafı: şifre hash (scrypt) + cookie session yönetimi.
import { cookies } from "next/headers";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { query } from "./db";

export const SESSION_COOKIE = "shop_session";
const SESSION_DAYS = 14;

export type SessionUser = { id: number; name: string; email: string };

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const bufA = Buffer.from(hash, "hex");
  const bufB = scryptSync(password, salt, 64);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function newToken(): string {
  return randomBytes(32).toString("hex");
}

export async function createSession(userId: number): Promise<string> {
  const token = newToken();
  await query(
    `INSERT INTO shop_sessions (token, user_id, expires_at)
     VALUES ($1, $2, now() + make_interval(days => $3))`,
    [token, userId, SESSION_DAYS]
  );
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 3600,
  });
  return token;
}

export async function destroySession(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await query("DELETE FROM shop_sessions WHERE token = $1", [token]);
  jar.delete(SESSION_COOKIE);
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const { rows } = await query<SessionUser & { token: string }>(
    `SELECT u.id, u.name, u.email FROM shop_sessions s
     JOIN shop_users u ON u.id = s.user_id
     WHERE s.token = $1 AND s.expires_at > now()`,
    [token]
  );
  return rows[0] ?? null;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
