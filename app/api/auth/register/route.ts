import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { createSession, hashPassword, isValidEmail } from "@/lib/auth";

export async function POST(req: Request) {
  const { name, email, password } = await req.json().catch(() => ({}));
  const cleanName = String(name ?? "").trim();
  const cleanEmail = String(email ?? "").trim().toLowerCase();
  const pw = String(password ?? "");

  if (!cleanName || cleanName.length < 2)
    return NextResponse.json({ error: "Ad Soyad gerekli (en az 2 karakter)" }, { status: 400 });
  if (!isValidEmail(cleanEmail))
    return NextResponse.json({ error: "Geçerli bir e-posta gir" }, { status: 400 });
  if (pw.length < 6)
    return NextResponse.json({ error: "Şifre en az 6 karakter olmalı" }, { status: 400 });

  const exists = await query("SELECT id FROM shop_users WHERE email = $1", [cleanEmail]);
  if (exists.rowCount > 0)
    return NextResponse.json({ error: "Bu e-posta zaten kayıtlı, giriş yap" }, { status: 409 });

  const { rows } = await query<{ id: number; name: string; email: string }>(
    "INSERT INTO shop_users (name, email, password_hash) VALUES ($1,$2,$3) RETURNING id, name, email",
    [cleanName, cleanEmail, hashPassword(pw)]
  );
  await createSession(rows[0].id);
  return NextResponse.json({ user: rows[0] }, { status: 201 });
}
