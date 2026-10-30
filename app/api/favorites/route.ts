import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

async function ensureTable() {
  await query(`
    CREATE TABLE IF NOT EXISTS shop_favorites (
      id SERIAL PRIMARY KEY,
      user_id TEXT NOT NULL,
      product_id INT NOT NULL REFERENCES shop_products(id) ON DELETE CASCADE,
      created_at TIMESTAMPTZ DEFAULT now(),
      UNIQUE(user_id, product_id)
    );
    CREATE INDEX IF NOT EXISTS idx_shop_favorites_user ON shop_favorites(user_id);
  `);
}

// GET /api/favorites — giriş yapmış kullanıcının favori id listesi
export async function GET() {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Önce giriş yap" }, { status: 401 });
  await ensureTable();
  const { rows } = await query<{ product_id: number }>(
    "SELECT product_id FROM shop_favorites WHERE user_id = $1 ORDER BY created_at DESC",
    [`user-${u.id}`]
  );
  return NextResponse.json({ ids: rows.map((r) => r.product_id) });
}

// POST /api/favorites { product_id } — favoriye ekle
export async function POST(req: Request) {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Önce giriş yap" }, { status: 401 });
  await ensureTable();
  const { product_id } = await req.json().catch(() => ({}));
  const pid = Number(product_id);
  if (!Number.isInteger(pid) || pid < 1)
    return NextResponse.json({ error: "Geçersiz ürün" }, { status: 400 });
  const prod = await query("SELECT id FROM shop_products WHERE id = $1", [pid]);
  if (prod.rowCount === 0) return NextResponse.json({ error: "Ürün yok" }, { status: 404 });
  await query(
    "INSERT INTO shop_favorites (user_id, product_id) VALUES ($1,$2) ON CONFLICT DO NOTHING",
    [`user-${u.id}`, pid]
  );
  return NextResponse.json({ ok: true }, { status: 201 });
}

// DELETE /api/favorites?product_id= — favoriden çıkar
export async function DELETE(req: Request) {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ error: "Önce giriş yap" }, { status: 401 });
  await ensureTable();
  const id = new URL(req.url).searchParams.get("product_id");
  await query("DELETE FROM shop_favorites WHERE user_id = $1 AND product_id = $2", [`user-${u.id}`, id]);
  return NextResponse.json({ ok: true });
}
