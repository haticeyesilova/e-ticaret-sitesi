"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/store/CartContext";
import ProductCard from "@/components/ProductCard";
import QtyStepper from "@/components/QtyStepper";
import { tl, type Product } from "@/lib/shop";

export default function ProductDetail({ params }: { params: Promise<{ id: string }> }) {
  const [id, setId] = useState<string | null>(null);
  const [p, setP] = useState<Product | null>(null);
  const [related, setRelated] = useState<Product[]>([]);
  const [img, setImg] = useState(0);
  const [qty, setQty] = useState(1);
  const { add } = useCart();

  useEffect(() => { params.then((v) => setId(v.id)); }, [params]);
  useEffect(() => {
    if (!id) return;
    fetch(`/api/products-detail?id=${id}`).then(async (r) => {
      const d = await r.json();
      setP(d.product); setRelated(d.related ?? []);
    }).catch(console.error);
  }, [id]);

  if (!p) return <main className="mx-auto max-w-6xl px-4 py-16 text-center text-slate-400">Yükleniyor…</main>;
  const out = p.stock === 0;
  const gallery = p.images?.length ? p.images : [p.image_url];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8">
      <Link href="/" className="text-sm font-bold text-slate-500 hover:text-slate-900">← Vitrine dön</Link>
      <div className="mt-4 grid gap-8 rounded-3xl border bg-white p-6 shadow-sm md:grid-cols-2">
        <div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={gallery[img]} alt={p.name} className="h-80 w-full rounded-2xl object-cover" />
          {gallery.length > 1 && (
            <div className="mt-3 flex gap-2">
              {gallery.map((g, k) => (
                <button key={k} onClick={() => setImg(k)} className={`overflow-hidden rounded-xl border-2 ${k === img ? "border-orange-500" : "border-transparent"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={g} alt="" className="h-16 w-20 object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold">{p.category}</span>
          <h1 className="mt-2 text-3xl font-extrabold">{p.name}</h1>
          <p className="mt-2 text-3xl font-extrabold text-orange-600">{tl(p.price)}</p>
          <p className="mt-2">
            {out
              ? <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700">Tükendi</span>
              : <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">Stokta · {p.stock} adet</span>}
          </p>
          <p className="mt-3 text-sm text-slate-600">{p.description}</p>
          <div className="mt-4 flex items-center gap-3">
            <QtyStepper value={qty} onChange={(v) => setQty(Math.max(1, Math.min(v, p.stock || 1)))} />
            <button disabled={out} onClick={() => add(p.id, qty).catch((e) => alert(String(e)))}
              className="flex-1 rounded-xl bg-slate-950 py-3 font-bold text-white hover:bg-orange-600 disabled:bg-slate-300">
              {out ? "Stok Yok" : "Sepete Ekle"}
            </button>
          </div>
        </div>
      </div>
      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-extrabold">Benzer Ürünler</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((r) => <ProductCard key={r.id} p={r} />)}
          </div>
        </section>
      )}
    </main>
  );
}
