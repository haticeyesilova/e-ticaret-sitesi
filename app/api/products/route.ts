import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db";

// GET /api/products?category=&q=&page=&limit=  (Bölüm 4.1)
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const category = sp.get("category")?.trim() || "";
  const q = sp.get("q")?.trim() || "";
  const page = Math.max(1, Number(sp.get("page") ?? 1) || 1);
  const limit = Math.min(24, Math.max(1, Number(sp.get("limit") ?? 12) || 12));
  const offset = (page - 1) * limit;

  const conds: string[] = [];
  const params: unknown[] = [];
  if (category && category !== "All") {
    params.push(category);
    conds.push(`category = $${params.length}`);
  }
  if (q) {
    params.push(`%${q}%`);
    conds.push(`(name ILIKE $${params.length} OR description ILIKE $${params.length})`);
  }
  const where = conds.length ? `WHERE ${conds.join(" AND ")}` : "";

  params.push(limit, offset);
  const { rows } = await query(
    `SELECT *, COUNT(*) OVER() AS total_count FROM shop_products ${where} ORDER BY id LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );
  const total = rows.length ? Number((rows[0] as Record<string, unknown>).total_count) : 0;
  const data = (rows as Record<string, unknown>[]).map(({ total_count, ...r }) => r);
  return NextResponse.json({ data, page, limit, total });
}
