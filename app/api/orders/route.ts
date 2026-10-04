import { NextRequest, NextResponse } from "next/server";
import { getPool, query } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { COUPONS, FREE_SHIPPING_LIMIT, SHIPPING_FEE } from "@/lib/shop";

async function userKeyOr401() {
  const u = await getSessionUser();
  if (!u) return { error: NextResponse.json({ error: "Önce giriş yap" }, { status: 401 }) as NextResponse };
  return { key: `user-${u.id}` };
}

// POST /api/orders — checkout transaction (Bölüm 9.2 harfiyen)
export async function POST(req: NextRequest) {
  const auth = await userKeyOr401();
  if ("error" in auth) return auth.error;
  const user = auth.key;
  const { address, coupon } = await req.json();
  if (!address?.line || !address?.city) {
    return NextResponse.json({ error: "Adres eksik" }, { status: 400 });
  }
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query("BEGIN");

    const { rows } = await client.query(
      `SELECT ci.product_id, ci.qty, p.price, p.stock
       FROM shop_cart_items ci JOIN shop_products p ON p.id = ci.product_id
       WHERE ci.user_id = $1 FOR UPDATE`,
      [user]
    );
    if (rows.length === 0) {
      await client.query("ROLLBACK");
      return NextResponse.json({ error: "Sepet boş" }, { status: 400 });
    }

    for (const r of rows) {
      if (r.qty > r.stock) {
        await client.query("ROLLBACK");
        return NextResponse.json({ error: `${r.product_id} nolu üründe yetersiz stok` }, { status: 400 });
      }
    }

    // Toplamı BACKEND hesaplar (istemciden gelen total'e güvenilmez!)
    let subtotal = rows.reduce((s: number, r: { price: string; qty: number }) => s + Number(r.price) * r.qty, 0);
    const discount = coupon && COUPONS[coupon] ? subtotal * COUPONS[coupon] : 0;
    subtotal -= discount;
    const shipping = subtotal >= FREE_SHIPPING_LIMIT ? 0 : SHIPPING_FEE;
    const total = (subtotal + shipping).toFixed(2);

    const order = await client.query(
      `INSERT INTO shop_orders (user_id, total, status, address, coupon)
       VALUES ($1, $2, 'pending', $3, $4) RETURNING id, total, status, created_at`,
      [user, total, address, coupon ?? null]
    );
    const orderId = order.rows[0].id;

    for (const r of rows) {
      await client.query(
        "INSERT INTO shop_order_items (order_id, product_id, qty, unit_price) VALUES ($1,$2,$3,$4)",
        [orderId, r.product_id, r.qty, r.price]
      );
      await client.query("UPDATE shop_products SET stock = stock - $1 WHERE id = $2", [r.qty, r.product_id]);
    }
    await client.query("DELETE FROM shop_cart_items WHERE user_id = $1", [user]);

    await client.query("COMMIT");
    return NextResponse.json(order.rows[0], { status: 201 });
  } catch {
    await client.query("ROLLBACK");
    return NextResponse.json({ error: "Sipariş oluşturulamadı" }, { status: 500 });
  } finally {
    client.release();
  }
}

export async function GET() {
  const auth = await userKeyOr401();
  if ("error" in auth) return auth.error;
  const user = auth.key;
  const { rows } = await query(
    "SELECT id, total, status, created_at FROM shop_orders WHERE user_id = $1 ORDER BY id DESC",
    [user]
  );
  return NextResponse.json({ data: rows });
}
