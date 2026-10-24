import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";
import { relatedProducts, type ProductRow } from "@/lib/search";

// Ürün detay + benzer ürünler (Fuse.js tabanlı fuzzy eşleşme)
export async function GET(req: NextRequest) {
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "id gerekli" }, { status: 400 });
  const { rows } = await query<ProductRow>("SELECT * FROM shop_products WHERE id = $1", [id]);
  if (!rows.length) return NextResponse.json({ error: "Ürün yok" }, { status: 404 });
  const product = rows[0];
  const related = await relatedProducts(product, 4);
  return NextResponse.json({ product, related });
}
