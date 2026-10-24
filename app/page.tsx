import Link from "next/link";
import HeroCarousel from "@/components/HeroCarousel";
import ProductCard from "@/components/ProductCard";
import Pagination from "@/components/Pagination";
import Reveal from "@/components/Reveal";
import { searchProducts } from "@/lib/search";
import { CATEGORIES } from "@/lib/shop";

const CAT_META: Record<string, { icon: string; grad: string; desc: string }> = {
  All: { icon: "✨", grad: "from-slate-700 to-slate-900", desc: "Tümü" },
  Elektronik: { icon: "🎧", grad: "from-indigo-500 to-violet-600", desc: "Elektronik" },
  Giyim: { icon: "👕", grad: "from-pink-500 to-rose-600", desc: "Giyim" },
  Ev: { icon: "🏠", grad: "from-emerald-500 to-teal-600", desc: "Ev" },
};

const PERKS = [
  { icon: "🚚", t: "Hızlı Teslimat", d: "Aynı gün kargo" },
  { icon: "🛡", t: "Güvenli Ödeme", d: "%100 koruma" },
  { icon: "↩️", t: "14 Gün İade", d: "Koşulsuz iade" },
  { icon: "🎁", t: "Kuponlar", d: "HOSGELDIN10" },
];

export default async function Home({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const category = str(sp.category) ?? "All";
  const q = (str(sp.q) ?? "").trim();
  const page = Math.max(1, Number(str(sp.page) ?? 1) || 1);
  const limit = 12;

  // Fuse.js tabanlı arama: q doluysa kesin + bulanık sonuçlar birleştirilir.
  const { data: rows, total } = await searchProducts({ q, category, page, limit });
  const base = (() => {
    const p = new URLSearchParams();
    if (category !== "All") p.set("category", category);
    if (q) p.set("q", q);
    return `/?${p.toString()}`;
  })();

  return (
    <main className="mx-auto max-w-7xl px-4 pb-4">
      <div className="mt-6"><HeroCarousel /></div>

      {/* Avantaj şeridi */}
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {PERKS.map((p, k) => (
          <Reveal key={p.t} delay={k * 80}>
            <div className="group flex items-center gap-3 rounded-2xl border border-white/60 bg-white/70 p-3.5 shadow-sm backdrop-blur transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-100 to-rose-100 text-xl transition-transform duration-300 group-hover:scale-110 group-hover:rotate-6">{p.icon}</span>
              <div><p className="text-sm font-extrabold">{p.t}</p><p className="text-xs text-slate-500">{p.d}</p></div>
            </div>
          </Reveal>
        ))}
      </div>

      {/* Kategori kartları */}
      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {["All", ...CATEGORIES].map((c, k) => {
          const meta = CAT_META[c];
          const active = category === c;
          const href = c === "All" ? (q ? `/?q=${encodeURIComponent(q)}` : "/") : `/?category=${c}${q ? `&q=${encodeURIComponent(q)}` : ""}`;
          return (
            <Reveal key={c} delay={k * 70}>
              <Link href={href}
                className={`group relative flex items-center gap-3 overflow-hidden rounded-2xl p-4 text-white shadow-lg transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl ${active ? "ring-4 ring-orange-400/60" : ""} bg-gradient-to-br ${meta.grad}`}>
                <span className="absolute -right-4 -top-4 h-20 w-20 rounded-full bg-white/15 blur-sm transition-transform duration-500 group-hover:scale-150" />
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/20 text-2xl backdrop-blur transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6">{meta.icon}</span>
                <span>
                  <span className="block font-extrabold">{meta.desc}</span>
                  <span className="text-xs text-white/75 transition-all group-hover:text-white">Keşfet →</span>
                </span>
                {active && <span className="absolute right-3 top-3 rounded-full bg-white px-2 py-0.5 text-[11px] font-extrabold text-slate-900">✓</span>}
              </Link>
            </Reveal>
          );
        })}
      </div>

      {/* Bölüm başlığı */}
      <div className="mt-10 flex items-end justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-orange-500">HTC Market seçkisi</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">
            {q ? <>“{q}” için sonuçlar</> : category === "All" ? "Öne çıkan ürünler" : `${category} ürünleri`}
          </h2>
        </div>
        <p className="rounded-full bg-white px-4 py-1.5 text-sm text-slate-500 shadow-sm"><b className="text-slate-900">{total}</b> ürün</p>
      </div>

      {rows.length === 0 ? (
        <div className="mt-4 rounded-3xl border border-sky-200 bg-sky-50 p-10 text-center text-sky-900">
          <p className="text-lg font-extrabold">Sonuç bulunamadı</p>
          <p className="mt-1 text-sm">
            Arama; yazım hatalarına ve Türkçe karakter farklarına duyarlıdır (örn. <b>kulaklik</b>). Yine de bulunamadıysa
            filtreleri temizleyip tekrar dene.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            {["kulaklik", "klavye", "ayakkabi", "kupa"].map((s) => (
              <Link
                key={s}
                href={`/?q=${encodeURIComponent(s)}`}
                className="rounded-full bg-white px-3 py-1.5 text-sm font-bold text-slate-700 shadow-sm hover:bg-sky-100"
              >
                {s}
              </Link>
            ))}
            <Link href="/" className="rounded-full bg-sky-600 px-4 py-1.5 text-sm font-bold text-white shadow-sm hover:bg-sky-700">
              filtreleri temizle
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {rows.map((p, k) => (
            <Reveal key={p.id} delay={(k % 4) * 90}>
              <ProductCard p={p} />
            </Reveal>
          ))}
        </div>
      )}
      <Pagination page={page} total={total} limit={limit} base={base} />
    </main>
  );
}
