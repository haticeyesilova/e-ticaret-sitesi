import { NextRequest, NextResponse } from "next/server";
import { searchProducts } from "@/lib/search";

// GET /api/products?category=&q=&page=&limit=  (Bölüm 4.1)
// q doluysa Fuse.js tabanlı bulanık arama kullanılır (bkz. lib/search.ts).
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const category = sp.get("category")?.trim() || "";
  const q = sp.get("q")?.trim() || "";
  const page = Math.max(1, Number(sp.get("page") ?? 1) || 1);
  const limit = Math.min(48, Math.max(1, Number(sp.get("limit") ?? 12) || 12));

  const res = await searchProducts({ q, category, page, limit });
  return NextResponse.json({
    data: res.data,
    page: res.page,
    limit: res.limit,
    total: res.total,
    meta: res.meta,
  });
}
