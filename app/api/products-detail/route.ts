import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

// Ürün detay + benzer ürünler
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id gerekli" }, { status: 400 });
  const { rows } = await query("SELECT * FROM shop_products WHERE id = $1", [id]);
  if (!rows.length) return NextResponse.json({ error: "Ürün yok" }, { status: 404 });
  const product = rows[0] as Record<string, unknown>;
  const rel = await query("SELECT * FROM shop_products WHERE category = $1 AND id <> $2 LIMIT 4", [product.category, id]);
  return NextResponse.json({ product, related: rel.rows });
}
