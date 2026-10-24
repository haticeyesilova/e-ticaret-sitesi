// lib/search.ts — Fuse.js tabanlı bulanık (fuzzy) arama çekirdeği.
//
// Tasarım:
//  1) Kesin eşleşmeler bellekte, normalize edilmiş metin üzerinden yapılır
//     (Türkçe karakter duyarsız: "kulaklik" = "Kulaklık").
//  2) Bulanık eşleşmeler Fuse.js ile tüm ürünler üzerinde — yazım hataları,
//     kısmi kelimeler ("kabloss" -> "Kablosuz").
//  3) İki liste birleştirilir: kesin eşleşmeler önce, bulanık eşleşmeler puana
//     göre arkaya eklenir (aynı ürün iki kez listelenmez).
//  4) Çok kelimeli sorgular kelime grupları hâlinde aranır ve kesişim alınır;
//     eş anlamlı kelimeler ALIASES sözlüğüyle desteklenir.
//  5) Ürün listesi + Fuse indeksi bellekte önbelleklenir (stale-while-revalidate),
//     böylece arama isteği veritabanına gitmez.
//
// YALNIZCA sunucu tarafında kullanılır (route handler / server component).

import Fuse, { type IFuseOptions } from "fuse.js";
import { query } from "./db";
import type { Product } from "./shop";

/* ------------------------------------------------------------------ */
/* Türkçe normalizasyon                                                */
/* ------------------------------------------------------------------ */

const TR_MAP: Record<string, string> = {
  ç: "c", Ç: "c", ğ: "g", Ğ: "g", ı: "i", I: "i", İ: "i",
  ö: "o", Ö: "o", ş: "s", Ş: "s", ü: "u", Ü: "u",
  â: "a", Â: "a", î: "i", Î: "i", û: "u", Û: "u",
};

/** "KABLOSUZ Kulaklık" -> "kablosuz kulaklik" (diyakritiksiz, küçük harf). */
export function normalizeTr(input: string): string {
  return (input ?? "")
    .toLocaleLowerCase("tr-TR")
    .replace(/[çÇğĞıIİöÖşŞüÜâÂîÎûÛ]/g, (c) => TR_MAP[c] ?? c)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/* ------------------------------------------------------------------ */
/* Sözlük / eş anlamlı kelimeler (alias)                               */
/* ------------------------------------------------------------------ */
// Kullanıcı yazarken ürün adında geçmeyen ama kastettiği kelimeler.
// Anahtar: normalizeTr() uygulanmış hali. Değer: eşdeğer arama terimleri.
const ALIASES: Record<string, string[]> = {
  kahve: ["kupa", "fincan", "seramik", "kadeh"],
  kupa: ["kahve", "fincan", "kadeh"],
  fincan: ["kupa", "kahve"],
  kulaklik: ["kulaklık", "earbuds", "earbud", "headset", "headphone", "bluetooth"],
  kulak: ["kulaklik", "earbuds"],
  earbuds: ["kulaklik", "earbud"],
  klavye: ["keyboard", "mekanik"],
  saat: ["watch"],
  tshirt: ["t-shirt", "tişört", "gömlek", "pamuk"],
  ayakkabi: ["sneaker", "spor", "koşu"],
  pantolon: ["jean", "denim", "kot", "pantolon"],
  jeans: ["jean", "denim", "kot", "pantolon"],
  gozluk: ["güneş", "sunglasses", "polarize"],
  berjer: ["koltuk", "kanepe", "krem"],
  koltuk: ["berjer", "kanepe"],
  lamba: ["aydinlatma", "ışık", "nord"],
  bitki: ["saksi", "monstera", "çiçek", "ağaç"],
  saksi: ["bitki", "monstera", "çiçek"],
  kablo: ["bluetooth", "kablosuz"],
  kablosuz: ["bluetooth", "wireless"],
  ev: ["ev", "masa", "berjer", "lamba"],
};

/** Bir terimi, arama sırasında birlikte kullanılacak eşdeğerleriyle döndürür. */
function aliasGroup(token: string): string[] {
  const alts = ALIASES[token] ?? [];
  const group = new Set<string>([token]);
  for (const a of alts) {
    const n = normalizeTr(a);
    if (n) group.add(n);
  }
  return [...group];
}

/* ------------------------------------------------------------------ */
/* Ürün önbelleği + Fuse indeksi                                        */
/* ------------------------------------------------------------------ */

export type ProductRow = Product & { id: number };

type Indexed = {
  product: ProductRow;
  nameNorm: string;
  descNorm: string;
  catNorm: string;
};

const CACHE_TTL_MS = 60_000;

type SearchCache = {
  at: number;
  items: Indexed[];
  fuse: Fuse<Indexed>;
  refreshing: Promise<void> | null;
};

let cache: SearchCache | null = null;

const FUSE_OPTIONS: IFuseOptions<Indexed> = {
  keys: [
    { name: "nameNorm", weight: 0.55 },
    { name: "catNorm", weight: 0.2 },
    { name: "descNorm", weight: 0.25 },
  ],
  includeScore: true,
  ignoreLocation: true,
  threshold: 0.4,
  minMatchCharLength: 2,
  fieldNormWeight: 1,
  shouldSort: true,
};

async function fetchProducts(): Promise<ProductRow[]> {
  const { rows } = await query<ProductRow>(
    "SELECT id, name, description, price, stock, category, image_url, images FROM shop_products ORDER BY id"
  );
  return rows;
}

function buildIndex(rows: ProductRow[]): { items: Indexed[]; fuse: Fuse<Indexed> } {
  const items: Indexed[] = rows.map((p) => ({
    product: p,
    nameNorm: normalizeTr(p.name ?? ""),
    descNorm: normalizeTr(p.description ?? ""),
    catNorm: normalizeTr(p.category ?? ""),
  }));
  return { items, fuse: new Fuse(items, FUSE_OPTIONS) };
}

/**
 * Ürün listesini (ve Fuse indeksini) döndürür.
 * "Stale-while-revalidate": süresi dolmuşsa eski veri hemen servis edilir,
 * tazeleme arka planda yapılır — arama hiçbir zaman DB'yi beklemez.
 */
export async function getIndexedProducts(force = false): Promise<Indexed[]> {
  const now = Date.now();

  if (!cache) {
    // İlk çağrı: veriyi bekle.
    const rows = await fetchProducts();
    const { items, fuse } = buildIndex(rows);
    cache = { at: now, items, fuse, refreshing: null };
    return items;
  }

  if (force) {
    const rows = await fetchProducts();
    const { items, fuse } = buildIndex(rows);
    cache = { at: now, items, fuse, refreshing: null };
    return items;
  }

  if (now - cache.at > CACHE_TTL_MS && !cache.refreshing) {
    cache.refreshing = (async () => {
      try {
        const rows = await fetchProducts();
        const { items, fuse } = buildIndex(rows);
        cache = { at: Date.now(), items, fuse, refreshing: null };
      } catch {
        if (cache) cache.refreshing = null; // sonraki denemede tekrar dene
      }
    })();
  }
  return cache.items;
}

/** Test/DEBUG: önbelleği temizler. */
export function invalidateSearchCache(): void {
  cache = null;
}

/* ------------------------------------------------------------------ */
/* Bulanık arama                                                       */
/* ------------------------------------------------------------------ */

export type SearchOptions = {
  q?: string;
  category?: string;
  page?: number;
  limit?: number;
};

export type SearchResult = {
  data: ProductRow[];
  total: number;
  page: number;
  limit: number;
  /** Tanı bilgisi: hangi kaynaktan kaç sonuç geldi. */
  meta: { exact: number; fuzzy: number; tookMs: number; cached: boolean; idxMs?: number; fuseMs?: number };
};

/**
 * Bulanık eşleşmeler için skor sınırları (0 = tam eşleşme).
 * Fuse skorları deneysel olarak şu dağılımı gösteriyor:
 *   ≤ 0.15  -> doğrudan eşleşme (isimde/açıklamada geçiyor)
 *   ~0.46-0.55 -> yazım hatasıyla eşleşme ("kabloss" -> "Kablosuz")
 *   ≥ 0.56  -> alakasız (gürültü)
 * Kısa terimler ("saat", "kupa") çok daha fazla gürültü ürettiği için daha
 * sıkı bir sınır uygulanır.
 */
function scoreLimit(term: string): number {
  return term.length <= 4 ? 0.35 : 0.55;
}

/** Ortalama (tüm kelime grupları) skor üst sınırı. */
const AVG_MAX_SCORE = 0.55;

/**
 * Çok kelimeli fuzzy arama: her kelime grubu için Fuse çalıştırılır, gruplar
 * arasında kesişim alınır. ("kablosuz kulaklik" -> her iki kelimeyi de içeren
 * ürünler). Bir kelime grubu eş anlamlı kelimeleri de kapsar (OR mantığı).
 */
function fuzzyMatch(
  fuse: Fuse<Indexed>,
  items: Indexed[],
  groups: string[][]
): { product: ProductRow; score: number }[] {
  if (groups.length === 0) return [];

  // Her grup için ürün -> en iyi skor haritası (grup içi OR).
  const perGroup: Map<number, number>[] = [];
  for (const variants of groups) {
    const map = new Map<number, number>();
    for (const v of variants) {
      const limit = scoreLimit(v);
      for (const r of fuse.search(v)) {
        const score = r.score ?? 1;
        if (score > limit) continue; // gürültüyü ele
        const id = r.item.product.id;
        const prev = map.get(id);
        if (prev === undefined || score < prev) map.set(id, score);
      }
    }
    perGroup.push(map);
  }

  const byIdMap = new Map(items.map((i) => [i.product.id, i.product]));
  const out: { product: ProductRow; score: number }[] = [];
  for (const [id] of perGroup[0]) {
    let sum = 0;
    let ok = true;
    for (const map of perGroup) {
      const s = map.get(id);
      // Her kelime grubu ayrı ayrı eşleşmeli.
      if (s === undefined) { ok = false; break; }
      sum += s;
    }
    if (!ok) continue;
    const product = byIdMap.get(id);
    if (product) out.push({ product, score: sum / perGroup.length });
  }
  out.sort((a, b) => a.score - b.score);
  return out.filter((o) => o.score <= AVG_MAX_SCORE).slice(0, 50);
}

/**
 * Ana arama fonksiyonu.
 * - q boşsa: saf SQL (hızlı yol, sayfalama DB'de).
 * - q doluysa: bellekte kesin + Fuse bulanık eşleşme birleşimi, sayfalama uygulamada.
 */
export async function searchProducts(opts: SearchOptions): Promise<SearchResult> {
  const t0 = performance.now();
  const q = (opts.q ?? "").trim();
  const category = (opts.category ?? "").trim();
  const limit = Math.min(48, Math.max(1, Number(opts.limit ?? 12) || 12));
  const page = Math.max(1, Number(opts.page ?? 1) || 1);

  /* --- hızlı yol: arama metni yok --- */
  if (!q) {
    const params: unknown[] = [];
    const conds: string[] = [];
    if (category && category !== "All") {
      params.push(category);
      conds.push(`category = $${params.length}`);
    }
    const where = conds.length ? `WHERE ${conds.join(" AND ")}` : "";
    params.push(limit, (page - 1) * limit);
    const { rows } = await query<ProductRow & { total_count: string }>(
      `SELECT *, COUNT(*) OVER() AS total_count FROM shop_products ${where} ORDER BY id LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );
    const total = rows.length ? Number(rows[0].total_count) : 0;
    const data = rows.map(({ total_count, ...r }) => r as ProductRow);
    return {
      data,
      total,
      page,
      limit,
      meta: { exact: total, fuzzy: 0, tookMs: Math.round(performance.now() - t0), cached: false },
    };
  }

  const normalized = normalizeTr(q);
  const tokens = normalized.split(" ").filter((t) => t.length >= 2);
  const groups = tokens.map(aliasGroup);

  /* Önbellekten ürün listesi + Fuse indeksi (DB'ye gitmeden). */
  const tIdx = performance.now();
  const indexed = await getIndexedProducts();
  const idxMs = performance.now() - tIdx;
  const fuse = cache!.fuse;
  const catNorm = category && category !== "All" ? normalizeTr(category) : "";
  const scoped = catNorm ? indexed.filter((i) => i.catNorm === catNorm) : indexed;
  const scopedFuse = scoped.length === indexed.length ? fuse : new Fuse(scoped, FUSE_OPTIONS);

  /* 1) Kesin eşleşmeler — normalize edilmiş metin üzerinden (diyakritik duyarsız). */
  const rankedExact = scoped
    .filter(
      (i) =>
        i.nameNorm.includes(normalized) ||
        i.descNorm.includes(normalized) ||
        i.catNorm.includes(normalized)
    )
    .map((i) => {
      const rank = i.nameNorm.startsWith(normalized)
        ? 0
        : i.nameNorm.includes(normalized)
          ? 1
          : i.descNorm.includes(normalized)
            ? 2
            : 3;
      return { i, rank, len: i.nameNorm.length };
    })
    .sort((a, b) => a.rank - b.rank || a.len - b.len || a.i.product.id - b.i.product.id)
    .map((x) => x.i.product);

  const exactIds = new Set(rankedExact.map((p) => p.id));

  /* 2) Bulanık eşleşmeler (Fuse). */
  const fuzzy = fuzzyMatch(scopedFuse, scoped, groups).filter((f) => !exactIds.has(f.product.id));
  const fuseMs = performance.now() - tIdx - idxMs;

  /* 3) Birleştir + sayfala */
  const merged = [...rankedExact, ...fuzzy.map((f) => f.product)];
  const total = merged.length;
  const start = (page - 1) * limit;

  return {
    data: merged.slice(start, start + limit),
    total,
    page,
    limit,
    meta: {
      exact: rankedExact.length,
      fuzzy: fuzzy.length,
      tookMs: Math.round(performance.now() - t0),
      cached: true,
      idxMs: Math.round(idxMs),
      fuseMs: Math.round(fuseMs),
    },
  };
}

/** Ürün adına göre en yakın "benzer ürünler" (fuzzy). */
export async function relatedProducts(product: ProductRow, limit = 4): Promise<ProductRow[]> {
  const indexed = await getIndexedProducts();
  const fuse = cache!.fuse;
  // Sadece gerçekten yakın sonuçlar (gürültü elenir), kalanı kategoriyle tamamlanır.
  const res = fuse
    .search(normalizeTr(product.name))
    .filter((r) => r.item.product.id !== product.id && (r.score ?? 1) <= 0.35);
  const byCat = indexed.filter(
    (i) => i.product.id !== product.id && i.product.category === product.category
  );
  const out: ProductRow[] = [];
  for (const r of res) if (!out.some((p) => p.id === r.item.product.id)) out.push(r.item.product);
  for (const i of byCat) if (out.length < limit && !out.some((p) => p.id === i.product.id)) out.push(i.product);
  return out.slice(0, limit);
}
