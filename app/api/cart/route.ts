import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

// Giriş yapan kullanıcı: "user-<id>". Misafir yazma yapamaz (401).
async function userKeyOr401() {
  const u = await getSessionUser();
  if (!u) return { error: NextResponse.json({ error: "Önce giriş yap" }, { status: 401 }) as NextResponse };
  return { key: `user-${u.id}` };
}

// GET /api/cart — misafir için boş sepet döner (Bölüm 4.2)
export async function GET() {
  const u = await getSessionUser();
  if (!u) return NextResponse.json({ items: [], subtotal: "0.00", guest: true });
  const user = `user-${u.id}`;
  const { rows } = await query(
    `SELECT ci.product_id, ci.qty, p.name, p.price, p.image_url, p.stock,
            (p.price * ci.qty) AS line_total
     FROM shop_cart_items ci JOIN shop_products p ON p.id = ci.product_id
     WHERE ci.user_id = $1 ORDER BY ci.created_at`,
    [user]
  );
  const subtotal = rows.reduce((s: number, r: unknown) => s + Number((r as Record<string, unknown>).line_total), 0);
  return NextResponse.json({ items: rows, subtotal: subtotal.toFixed(2) });
}

export async function POST(req: Request) {
  const auth = await userKeyOr401();
  if ("error" in auth) return auth.error;
  const user = auth.key;
  const { product_id, qty = 1 } = await req.json();
  if (!product_id || qty < 1) return NextResponse.json({ error: "Geçersiz ürün/adet" }, { status: 400 });

  const prod = await query<{ stock: number }>("SELECT stock FROM shop_products WHERE id = $1", [product_id]);
  if (prod.rowCount === 0) return NextResponse.json({ error: "Ürün yok" }, { status: 404 });

  const cur = await query<{ qty: number }>(
    "SELECT qty FROM shop_cart_items WHERE user_id = $1 AND product_id = $2", [user, product_id]
  );
  const want = (cur.rows[0]?.qty ?? 0) + qty;
  if (prod.rows[0].stock < want) return NextResponse.json({ error: "Yetersiz stok" }, { status: 400 });

  await query(
    `INSERT INTO shop_cart_items (user_id, product_id, qty)
     VALUES ($1, $2, $3)
     ON CONFLICT (user_id, product_id)
     DO UPDATE SET qty = shop_cart_items.qty + EXCLUDED.qty`,
    [user, product_id, qty]
  );
  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function PATCH(req: Request) {
  const auth = await userKeyOr401();
  if ("error" in auth) return auth.error;
  const user = auth.key;
  const { product_id, qty } = await req.json();
  if (!product_id || qty < 1) return NextResponse.json({ error: "Geçersiz adet" }, { status: 400 });
  const prod = await query<{ stock: number }>("SELECT stock FROM shop_products WHERE id = $1", [product_id]);
  if (prod.rowCount === 0) return NextResponse.json({ error: "Ürün yok" }, { status: 404 });
  if (prod.rows[0].stock < qty) return NextResponse.json({ error: "Yetersiz stok" }, { status: 400 });

  await query(
    "UPDATE shop_cart_items SET qty = $3 WHERE user_id = $1 AND product_id = $2",
    [user, product_id, qty]
  );
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: NextRequest) {
  const auth = await userKeyOr401();
  if ("error" in auth) return auth.error;
  const user = auth.key;
  const id = req.nextUrl.searchParams.get("product_id");
  if (id) await query("DELETE FROM shop_cart_items WHERE user_id = $1 AND product_id = $2", [user, id]);
  else await query("DELETE FROM shop_cart_items WHERE user_id = $1", [user]);
  return NextResponse.json({ ok: true });
}
