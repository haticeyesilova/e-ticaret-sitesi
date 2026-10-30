"use client";
import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/store/CartContext";
import { useFavorites } from "@/store/FavoritesContext";
import { tl, type Product } from "@/lib/shop";

const CAT_GRAD: Record<string, string> = {
  Elektronik: "from-indigo-500 to-violet-600",
  Giyim: "from-pink-500 to-rose-600",
  Ev: "from-emerald-500 to-teal-600",
};

function stars(id: number) {
  const r = 4 + ((id * 7) % 10) / 10; // 4.0–4.9 deterministik
  return r.toFixed(1);
}

export default function ProductCard({ p }: { p: Product }) {
  const { add } = useCart();
  const { isFav, toggle } = useFavorites();
  const [added, setAdded] = useState(false);
  const out = Number(p.stock) === 0;
  const old = Number(p.price) > 800;
  const fav = isFav(p.id);

  const onAdd = async () => {
    try {
      await add(p.id, 1);
      setAdded(true);
      setTimeout(() => setAdded(false), 1400);
    } catch {
      // 401'de LoginRequiredModal açılır, diğer hatalarda toast gösterilir.
    }
  };

  return (
    <div className="pcard group relative flex cursor-default flex-col overflow-hidden rounded-3xl border border-white/60 bg-white/80 shadow-[0_2px_16px_-6px_rgba(15,23,42,0.15)] backdrop-blur transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_24px_50px_-16px_rgba(249,115,22,0.45)]">
      <Link href={`/products/${p.id}`} className="relative block cursor-pointer overflow-hidden">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={p.image_url} alt={p.name} loading="lazy"
          className="h-48 w-full object-cover transition-transform duration-500 ease-out group-hover:rotate-1 group-hover:scale-110"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        {/* shine */}
        <span className="pshine" />
        <span className={`absolute left-3 top-3 rounded-full bg-gradient-to-r px-2.5 py-1 text-[11px] font-extrabold text-white shadow-lg ${CAT_GRAD[p.category] ?? "from-slate-500 to-slate-600"}`}>
          {p.category}
        </span>
        {old && !out && (
          <span className="absolute right-3 top-3 animate-pulse rounded-full bg-rose-500 px-2.5 py-1 text-[11px] font-extrabold text-white shadow-lg">−%15</span>
        )}
        {/* hover'da beliren hızlı ekle */}
        {!out && (
          <span className="absolute inset-x-3 bottom-3 translate-y-14 rounded-2xl bg-white/95 py-2.5 text-center text-sm font-extrabold text-slate-950 opacity-0 shadow-xl backdrop-blur transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            İncele →
          </span>
        )}
      </Link>

      <button
        onClick={() => toggle(p.id)} aria-label="favori" title={fav ? "Favorilerden çıkar" : "Favorilere ekle"}
        className={`absolute right-3 top-12 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full shadow-lg backdrop-blur transition-all duration-300 active:scale-90 ${fav ? "bg-rose-500 text-white scale-110" : "bg-white/90 text-slate-400 hover:scale-105 hover:text-rose-500"}`}
      >
        <span className={`text-lg transition-transform duration-300 ${fav ? "scale-125" : ""}`}>{fav ? "♥" : "♡"}</span>
      </button>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1.5 flex items-center gap-1.5 text-xs">
          <span className="text-amber-400">★</span>
          <b>{stars(p.id)}</b>
          <span className="text-slate-400">({(p.id * 37) % 240 + 12})</span>
          <span className="ml-auto">
            {out
              ? <span className="rounded-full bg-rose-100 px-2.5 py-1 text-[11px] font-bold text-rose-700">Tükendi</span>
              : p.stock < 10
                ? <span className="animate-pulse rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-700">Son {p.stock}!</span>
                : <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700">Stokta</span>}
          </span>
        </div>
        <Link href={`/products/${p.id}`} className="cursor-pointer font-bold leading-snug transition-colors group-hover:text-orange-600">{p.name}</Link>
        <div className="mt-1 flex items-baseline gap-2">
          <p className="bg-gradient-to-r from-orange-600 to-rose-600 bg-clip-text text-xl font-extrabold text-transparent">{tl(p.price)}</p>
          {old && <s className="text-xs text-slate-400">{tl(Number(p.price) * 1.18)}</s>}
        </div>
        <button
          disabled={out}
          onClick={onAdd}
          className={`relative mt-3 w-full cursor-pointer overflow-hidden rounded-2xl py-2.5 text-sm font-bold text-white transition-all duration-300 active:scale-95 disabled:cursor-not-allowed ${added ? "bg-emerald-500" : "bg-slate-950 hover:bg-gradient-to-r hover:from-orange-500 hover:to-rose-500 hover:shadow-[0_10px_25px_-8px_rgba(249,115,22,0.7)] disabled:bg-slate-300"}`}
          style={{ marginTop: "auto" }}
        >
          {out ? "Stok Yok" : added ? "✓ Sepette!" : "Sepete Ekle"}
        </button>
      </div>
    </div>
  );
}
