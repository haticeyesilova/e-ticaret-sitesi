// scripts/test-search.mjs — Fuzzy (Fuse.js) arama doğruluk + performans testi.
//
// Çalıştırma:
//   npm run dev            (ayrı terminalde sunucuyu aç)
//   npm run test:search
//
// Kapsam:
//   * Doğruluk: gerçekçi arama terimleri (yazım hatası, diyakritik eksik,
//     kısmi kelime, çok kelime, eş anlamlı kelime) için beklenen ürünün
//     ilk 5 sonuç içinde bulunduğu kontrol edilir.
//   * Kategori filtresi, boş sorgu, joker karakter güvenliği, sayfalama tutarlılığı.
//   * Performans: her istek ölçülür; p95 < 300ms olmalı.

const BASE = process.env.BASE_URL || "http://localhost:3005";

const TR_MAP = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", İ: "i" };
const norm = (s) =>
  (s || "")
    .toLocaleLowerCase("tr-TR")
    .replace(/[çğıöşüİ]/g, (c) => TR_MAP[c] ?? c)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

async function api(q, extra = "") {
  const t0 = performance.now();
  const res = await fetch(`${BASE}/api/products?q=${encodeURIComponent(q)}${extra}`);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  const json = await res.json();
  return { ...json, tookMs: performance.now() - t0 };
}

/* --- test vakaları: [arama terimi, beklenen ürün adında geçen kalıp] --- */
const CASES = [
  ["Kablosuz Kulaklık", "Kablosuz Kulaklık"],
  ["kulaklik", "Kablosuz Kulaklık"],
  ["kulaklik X", "Kablosuz Kulaklık"],
  ["kabloss kulaklik", "Kablosuz Kulaklık"],
  ["kulaklik pro", "Kablosuz Earbuds Pro"],
  ["earbuds", "Kablosuz Earbuds Pro"],
  ["klavye", "Mekanik Klavye"],
  ["klavye pro", "Mekanik Klavye"],
  ["mekanik klavye", "Mekanik Klavye"],
  ["saat", "Kol Saati"],
  ["kol saati", "Kol Saati"],
  ["t-shirt", "Pamuk T-Shirt"],
  ["tshirt", "Pamuk T-Shirt"],
  ["ayakkabi", "Koşu Ayakkabısı"],
  ["aykkabi", "Koşu Ayakkabısı"],
  ["pantolon", "Jean Pantolon"],
  ["jeans", "Jean Pantolon"],
  ["gözlük", "Güneş Gözlüğü"],
  ["gozluk", "Güneş Gözlüğü"],
  ["berjer", "Berjer Koltuk"],
  ["koltuk", "Berjer Koltuk"],
  ["lamba", "Masa Lambası"],
  ["masa lambasi", "Masa Lambası"],
  ["kupa", "Seramik Kupa"],
  ["kahve", "Seramik Kupa"],            // eş anlamlı kelime (alias)
  ["saksı", "Monstera Saksı"],
  ["saksi", "Monstera Saksı"],
  ["bitki", "Monstera"],                // eş anlamlı kelime (alias)
  ["100%", null],                       // joker karakter -> sonuç yok
  ["telefon kılıfı", null],              // ilgisiz terim -> sonuç beklenmez
  ["zzzqqq", null],                      // alakasız terim -> sonuç beklenmez
];

let pass = 0;
let fail = 0;
const failures = [];
const times = [];

for (const [term, expected] of CASES) {
  const res = await api(term);
  times.push(res.tookMs);
  if (expected === null) {
    // sonuç beklenmeyen terim
    if (res.total === 0) pass++;
    else { fail++; failures.push({ term, expected: "sonuç yok", got: res.data.map((d) => d.name) }); }
    continue;
  }
  const hitIdx = res.data.findIndex((d) => norm(d.name).includes(norm(expected)));
  if (hitIdx >= 0 && hitIdx <= 4) pass++;
  else {
    fail++;
    failures.push({ term, expected, got: res.data.slice(0, 5).map((d) => d.name) });
  }
}

/* --- kategori filtresi --- */
const catRes = await api("seramik", "&category=Ev");
if (catRes.data.length > 0 && catRes.data.every((d) => d.category === "Ev")) pass++;
else { fail++; failures.push({ term: "seramik + category=Ev", expected: "sadece Ev", got: catRes.data.map((d) => `${d.name}:${d.category}`) }); }

/* --- boş sorgu: tüm ürünler --- */
const all = await api("");
if (all.total >= 12 && all.data.length === Math.min(12, all.total)) pass++;
else { fail++; failures.push({ term: "(boş)", expected: "tüm ürünler", got: `${all.total}/${all.data.length}` }); }

/* --- joker karakter güvenliği (tüm ürünleri dönmemeli) --- */
const inj = await api("100%");
if (inj.total === 0) pass++;
else { fail++; failures.push({ term: "100%", expected: "0 sonuç", got: inj.total }); }

/* --- sayfalama tutarlılığı --- */
const p1 = await api("", "&page=1&limit=5");
const p2 = await api("", "&page=2&limit=5");
const overlap = p1.data.filter((d) => p2.data.some((x) => x.id === d.id)).length;
if (p1.data.length === 5 && p2.data.length === 5 && overlap === 0) pass++;
else { fail++; failures.push({ term: "page=2", expected: "5 yeni sonuç", got: `${p1.data.length}/${p2.data.length}, ortak ${overlap}` }); }

/* --- arama sonrası sayfalama tutarlılığı (bulanık sonuçlarda) --- */
const f1 = await api("a", "&page=1&limit=3");
const f2 = await api("a", "&page=2&limit=3");
const fOverlap = f1.data.filter((d) => f2.data.some((x) => x.id === d.id)).length;
if (fOverlap === 0) pass++;
else { fail++; failures.push({ term: "a page=2", expected: "ortak 0", got: `ortak ${fOverlap}` }); }

/* --- arama sonuçlarında tekrarlı ürün olmamalı --- */
const dup = await api("kablosuz");
const ids = dup.data.map((d) => d.id);
if (new Set(ids).size === ids.length) pass++;
else { fail++; failures.push({ term: "kablosuz", expected: "tekrar yok", got: ids }); }

/* --- kesinlik (precision): ilgisiz sonuç gelmemeli, ilgili olan önce --- */
const prec = [
  // [terim, ilk sonuçta olması gereken, gelmemesi gereken]
  ["saat", "Kol Saati", ["Koltuk", "Lambası"]],
  ["kupa", "Kupa", ["Koltuk", "Saat", "Kulaklık"]],
  ["kahve", "Kupa", ["Pantolon", "Koltuk", "Lambası"]],
  ["kulaklik", "Kulaklık", ["Pantolon", "Koltuk"]],
];
for (const [term, first, mustNot] of prec) {
  const res = await api(term);
  const names = res.data.map((d) => d.name);
  const okFirst = names.length > 0 && norm(names[0]).includes(norm(first));
  const bad = names.some((n) => mustNot.some((m) => norm(n).includes(norm(m))));
  if (okFirst && !bad) pass++;
  else { fail++; failures.push({ term, expected: `ilk sonuç "${first}", şu olmasın: ${mustNot.join("/")}`, got: names }); }
}

/* --- performans özeti --- */
times.sort((a, b) => a - b);
const p95 = times[Math.min(times.length - 1, Math.floor(times.length * 0.95))];
const avg = times.reduce((a, b) => a + b, 0) / times.length;
const max = times[times.length - 1];

console.log("Fuzzy arama testi (Fuse.js + ILIKE birleşik) — " + BASE);
console.log(`  test sayısı   : ${pass + fail}`);
console.log(`  geçen         : ${pass}`);
console.log(`  kalan         : ${fail}`);
console.log(`  ort. süre     : ${avg.toFixed(1)} ms`);
console.log(`  p95 süre      : ${p95.toFixed(1)} ms`);
console.log(`  max süre      : ${max.toFixed(1)} ms`);

if (failures.length) {
  console.log("\nBaşarısız vakalar:");
  for (const f of failures) {
    const got = Array.isArray(f.got) ? f.got.join(" | ") : String(f.got);
    console.log(`  "${f.term}" -> beklenen "${f.expected}", gelen: ${got || "(boş)"}`);
  }
}

const perfOk = p95 < 300;
console.log(`\nperformans (p95 < 300ms): ${perfOk ? "OK" : "BAŞARISIZ"}`);
const ok = fail === 0 && perfOk;
console.log(ok ? "SONUÇ: BAŞARILI" : "SONUÇ: BAŞARISIZ");
process.exit(ok ? 0 : 1);
