// lib/db.ts — YALNIZCA sunucu tarafı (route handler / server component).
import { Pool } from "pg";

const globalForPg = globalThis as unknown as { __pgPoolShop?: Pool };

function createPool(): Pool {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL tanimli degil. .env.local dosyasini kontrol et.");
  }
  return new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.DATABASE_URL.includes("sslmode=require")
      ? { rejectUnauthorized: false }
      : undefined,
    max: 5,
  });
}

export function getPool(): Pool {
  if (!globalForPg.__pgPoolShop) globalForPg.__pgPoolShop = createPool();
  return globalForPg.__pgPoolShop;
}

export async function query<T = unknown>(
  text: string,
  params?: unknown[]
): Promise<{ rows: T[]; rowCount: number }> {
  const pool = getPool();
  const res = await pool.query(text, params);
  return { rows: res.rows as T[], rowCount: res.rowCount ?? 0 };
}
