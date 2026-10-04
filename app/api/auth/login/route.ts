import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { createSession, isValidEmail, verifyPassword } from "@/lib/auth";

export async function POST(req: Request) {
  const { email, password } = await req.json().catch(() => ({}));
  const cleanEmail = String(email ?? "").trim().toLowerCase();
  const pw = String(password ?? "");

  if (!isValidEmail(cleanEmail) || !pw)
    return NextResponse.json({ error: "E-posta ve şifre gerekli" }, { status: 400 });

  const { rows } = await query<{ id: number; name: string; email: string; password_hash: string }>(
    "SELECT id, name, email, password_hash FROM shop_users WHERE email = $1",
    [cleanEmail]
  );
  const user = rows[0];
  if (!user || !verifyPassword(pw, user.password_hash))
    return NextResponse.json({ error: "E-posta veya şifre hatalı" }, { status: 401 });

  await createSession(user.id);
  return NextResponse.json({ user: { id: user.id, name: user.name, email: user.email } });
}
