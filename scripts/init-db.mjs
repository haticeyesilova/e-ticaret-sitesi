// scripts/init-db.mjs — schema + seed'i DATABASE_URL'e uygular (psql gerekmez).
import { readFileSync, existsSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import pg from "pg";

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

function loadEnv() {
  for (const f of [".env.local", ".env"]) {
    const p = join(root, f);
    if (!existsSync(p)) continue;
    for (const line of readFileSync(p, "utf8").split("\n")) {
      const t = line.trim();
      if (!t || t.startsWith("#")) continue;
      const i = t.indexOf("=");
      if (i > 0) process.env[t.slice(0, i).trim()] ??= t.slice(i + 1).trim();
    }
  }
}
loadEnv();

const { Pool } = pg;
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: (process.env.DATABASE_URL ?? "").includes("sslmode=require")
    ? { rejectUnauthorized: false }
    : undefined,
});

await pool.query(readFileSync(join(__dirname, "schema.sql"), "utf8"));
const { rows } = await pool.query("SELECT COUNT(*)::int AS c FROM shop_products");
if (rows[0].c === 0) {
  await pool.query(readFileSync(join(__dirname, "seed.sql"), "utf8"));
  console.log("seed uygulandi (12 urun).");
} else {
  console.log(`shop_products tablosunda ${rows[0].c} satir var, seed atlandi.`);
}
console.log("DB hazir.");
await pool.end();
