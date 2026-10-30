import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

// POST /api/favorites/merge { ids: number[] } — misafir favorilerini hesaba birleştir
export async function POST(req: Request) {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Önce giriş yap" }, { status: 401 });
  const { ids } = await req.json().catch(() => ({}));
  if (!Array.isArray(ids)) return NextResponse.json({ error: "Geçersiz liste" }, { status: 400 });
  const clean = [...new Set(ids.map(Number).filter((n) => Number.isInteger(n) && n > 0))].slice(0, 200);
  if (clean.length === 0) return NextResponse.json({ ok: true, merged: 0 });
  await query(`
    CREATE TABLE IF NOT EXISTS shop_favorites (
      id SERIAL PRIMARY KEY,
      user_id TEXT NOT NULL,
      product_id INT NOT NULL REFERENCES shop_products(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ DEFAULT now(),
      UNIQUE(user_id, product_id)
    );
  `);
  // Var olmayan ürünleri ele.
  const { rows } = await query<{ id: number }>(
    `SELECT id FROM shop_products WHERE id = ANY($1::int[])`,
    [clean]
  );
  const valid = new Set(rows.map((r) => r.id));
  const key = `user-${u.id}`;
  let merged = 0;
  for (const pid of clean) {
    if (!valid.has(pid)) continue;
    const r = await query(
      "INSERT INTO shop_favorites (user_id, product_id) VALUES ($1,$2) ON CONFLICT DO NOTHING",
      [key, pid]
    );
    merged += r.rowCount;
  }
  return NextResponse.json({ ok: true, merged });
}
