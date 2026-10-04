import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

async function userKey(req: NextRequest): Promise<string | null> {
  const h = req.headers.get("x-user-id")?.trim();
  if (h) return h; // geriye dönük uyumluluk
  const u = await getSessionUser();
  return u ? `user-${u.id}` : null;
}

const NEXT: Record<string, string[]> = {
  pending: ["paid", "cancelled"],
  paid: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

// GET /api/orders/[id] (Bölüm 4.4) + bonus: PATCH ile durum ilerletme
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await userKey(req);
  if (!user) return NextResponse.json({ error: "Önce giriş yap" }, { status: 401 });
  const { id } = await params;
  const { rows } = await query(
    "SELECT id, status, total, address, coupon, created_at FROM shop_orders WHERE id = $1 AND user_id = $2",
    [id, user]
  );
  if (!rows.length) return NextResponse.json({ error: "Sipariş bulunamadı" }, { status: 404 });
  const items = await query(
    `SELECT oi.product_id, p.name, oi.qty, oi.unit_price
     FROM shop_order_items oi JOIN shop_products p ON p.id = oi.product_id WHERE oi.order_id = $1`,
    [id]
  );
  return NextResponse.json({ ...(rows[0] as Record<string, unknown>), items: items.rows });
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const user = await userKey(req);
  if (!user) return NextResponse.json({ error: "Önce giriş yap" }, { status: 401 });
  const { id } = await params;
  const { status } = await req.json();
  const cur = await query<{ status: string }>(
    "SELECT status FROM shop_orders WHERE id = $1 AND user_id = $2", [id, user]
  );
  if (!cur.rows.length) return NextResponse.json({ error: "Sipariş bulunamadı" }, { status: 404 });
  const from = cur.rows[0].status;
  if (!(NEXT[from] ?? []).includes(status)) {
    return NextResponse.json({ error: `Geçersiz geçiş: ${from} → ${status}` }, { status: 400 });
  }
  await query("UPDATE shop_orders SET status = $1 WHERE id = $2", [status, id]);
  return NextResponse.json({ ok: true, status });
}
