"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { useFavorites } from "@/store/FavoritesContext";
import type { Product } from "@/lib/shop";

export default function FavoritesPage() {
  const { ids } = useFavorites();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (ids.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    Promise.all(ids.map((id) => fetch(`/api/products-detail?id=${id}`).then((r) => r.json()).catch(() => null)))
      .then((all) => {
        // ids sırasını koru; bulunamayanları ele.
        const byId = new Map<number, Product>();
        for (const d of all) {
          if (d?.product) byId.set(d.product.id, d.product);
        }
        setProducts(ids.map((id) => byId.get(id)).filter((p): p is Product => Boolean(p)));
      })
      .finally(() => setLoading(false));
  }, [ids]);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-extrabold">Favorilerim ♥ {ids.length > 0 && <span className="text-lg text-slate-400">({ids.length})</span>}</h1>
      <p className="mt-1 text-sm text-slate-500">
        Giriş yapmadıysan favorilerin bu cihazda saklanır; giriş yapınca hesabına taşınır ve her yerde görünür.
      </p>
      {loading ? (
        <p className="py-16 text-center text-slate-400">Yükleniyor…</p>
      ) : products.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-sky-200 bg-sky-50 p-10 text-center text-sky-900">
          Henüz favorin yok. <Link href="/" className="cursor-pointer font-bold underline">Vitrine göz at →</Link>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      )}
    </main>
  );
}
