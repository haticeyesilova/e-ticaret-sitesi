"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { tl, type Product } from "@/lib/shop";

type Suggest = {
  id: number;
  name: string;
  category: string;
  price: string;
  image_url: string;
  stock: number;
};

/**
 * Arama çubuğu — Fuse.js tabanlı bulanık aramanın istemci tarafı.
 * Her tuş vuruşunda (debounce ile) /api/products?q=... adresine gidilir;
 * sunucu kesin + bulanık sonuçları birleştirip en alakalı 6 ürünü döner.
 */
export default function SearchBar({
  initialQuery = "",
  className = "",
  autoFocus = false,
}: {
  initialQuery?: string;
  className?: string;
  autoFocus?: boolean;
}) {
  const router = useRouter();
  const [q, setQ] = useState(initialQuery);
  const [items, setItems] = useState<Suggest[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(-1);
  const boxRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const reqId = useRef(0);

  // URL'deki q değişirse input'u senkronla (kategori linklerine tıklayınca vb.)
  // Render sırasında setState yerine effect kullanılır (hydration-safe).
  useEffect(() => {
    setQ(initialQuery);
  }, [initialQuery]);

  // Dışarı tıklayınca kapat
  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  // Debounce'lu öneri isteği
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;

    const id = ++reqId.current;
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/products?q=${encodeURIComponent(term)}&limit=6`);
        if (!res.ok) throw new Error(String(res.status));
        const json = await res.json();
        if (id !== reqId.current) return; // eski istek -> yoksay
        setItems((json.data ?? []) as Suggest[]);
        setActive(-1);
        setOpen(true);
      } catch {
        if (id === reqId.current) setItems([]);
      } finally {
        if (id === reqId.current) setLoading(false);
      }
    }, 180);
    return () => clearTimeout(t);
  }, [q]);

  const term = q.trim();
  // Öneri listesi yalnızca anlamlı bir arama metni varken gösterilir.
  const visibleItems = useMemo(() => (term.length >= 2 ? items : []), [term, items]);

  const submit = useCallback(
    (e?: React.FormEvent) => {
      e?.preventDefault();
      const term = q.trim();
      setOpen(false);
      router.push(term ? `/?q=${encodeURIComponent(term)}` : "/");
    },
    [q, router]
  );

  const go = useCallback(
    (i: number) => {
      const item = visibleItems[i];
      if (!item) return;
      setOpen(false);
      router.push(`/products/${item.id}`);
    },
    [visibleItems, router]
  );

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!open || visibleItems.length === 0) {
      if (e.key === "Escape") setOpen(false);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((v) => (v + 1) % visibleItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((v) => (v - 1 + visibleItems.length) % visibleItems.length);
    } else if (e.key === "Enter" && active >= 0) {
      e.preventDefault();
      go(active);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const show = open && term.length >= 2;

  return (
    <div ref={boxRef} className={`relative ${className}`}>
      <form onSubmit={submit} className="flex items-center gap-2">
        <span className="pointer-events-none absolute left-3 text-slate-400">🔍</span>
        <input
          ref={inputRef}
          value={q}
          autoFocus={autoFocus}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={onKeyDown}
          onFocus={() => { if (q.trim().length >= 2) setOpen(true); }}
          placeholder="Ürün ara… (kulaklık, kahve)"
          aria-label="Ürün ara"
          className="w-full rounded-xl border border-white/15 bg-white/10 py-2 pl-9 pr-9 text-sm text-white outline-none placeholder:text-slate-400 focus:border-amber-400/60"
        />
        {q && (
          <button
            type="button"
            onClick={() => { setQ(""); inputRef.current?.focus(); }}
            aria-label="Aramayı temizle"
            className="absolute right-2 rounded-md px-1.5 py-0.5 text-xs font-bold text-slate-400 hover:bg-white/10 hover:text-white"
          >
            ✕
          </button>
        )}
      </form>

      {show && (
        <div className="absolute left-0 right-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-white/10 bg-slate-900/95 text-white shadow-2xl backdrop-blur">
          {loading && visibleItems.length === 0 && (
            <p className="px-4 py-3 text-sm text-slate-400">Aranıyor…</p>
          )}
          {!loading && visibleItems.length === 0 && (
            <p className="px-4 py-3 text-sm text-slate-400">“{term}” için sonuç yok.</p>
          )}
          {visibleItems.length > 0 && (
            <ul>
              {visibleItems.map((it, i) => (
                <li key={it.id}>
                  <Link
                    href={`/products/${it.id}`}
                    onClick={() => setOpen(false)}
                    onMouseEnter={() => setActive(i)}
                    className={`flex items-center gap-3 px-3 py-2.5 transition ${i === active ? "bg-white/10" : ""}`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={it.image_url} alt="" className="h-10 w-10 shrink-0 rounded-lg object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold">{it.name}</span>
                      <span className="block text-xs text-slate-400">{it.category}</span>
                    </span>
                    <span className="shrink-0 text-sm font-extrabold text-amber-300">{tl(it.price)}</span>
                  </Link>
                </li>
              ))}
              <li>
                <button
                  onClick={() => submit()}
                  className="block w-full border-t border-white/10 px-3 py-2.5 text-left text-sm font-bold text-orange-300 hover:bg-white/5"
                >
                  “{term}” için tüm sonuçlar →
                </button>
              </li>
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
