"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/store/CartContext";
import { useAuth } from "@/store/AuthContext";

export default function Navbar() {
  const { count, open } = useCart();
  const { user, loading, openAuth, logout } = useAuth();
  const [q, setQ] = useState("");
  const [menu, setMenu] = useState(false);
  const router = useRouter();

  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-slate-950/90 text-white backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <Link href="/" className="flex items-center gap-2 text-lg font-extrabold">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 text-base shadow-lg">◈</span>
          HTC<span className="bg-gradient-to-r from-amber-300 to-rose-300 bg-clip-text text-transparent">Market</span>
        </Link>
        <form
          className="mx-auto hidden w-full max-w-md items-center gap-2 sm:flex"
          onSubmit={(e) => { e.preventDefault(); router.push(q ? `/?q=${encodeURIComponent(q)}` : "/"); }}
        >
          <input
            value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ürün ara… (kulaklık, kahve)"
            className="w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2 text-sm outline-none placeholder:text-slate-400 focus:border-amber-400/60"
          />
        </form>
        <nav className="ml-auto flex items-center gap-1.5 text-sm font-semibold">
          <Link href="/orders" className="hidden rounded-xl px-3 py-2 text-slate-300 transition hover:bg-white/10 hover:text-white sm:block">Siparişlerim</Link>
          <button onClick={open} className="relative rounded-xl bg-white px-4 py-2 font-bold text-slate-950 shadow transition hover:-translate-y-0.5">
            🛒 Sepet
            {count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-rose-500 px-1.5 text-xs font-extrabold text-white">{count}</span>
            )}
          </button>
          {loading ? (
            <span className="h-9 w-24 animate-pulse rounded-xl bg-white/10" />
          ) : user ? (
            <div className="relative">
              <button
                onClick={() => setMenu((v) => !v)}
                className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 px-3.5 py-2 font-bold text-white shadow transition hover:-translate-y-0.5"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/25 text-xs">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-24 truncate">{user.name.split(" ")[0]}</span>
              </button>
              {menu && (
                <>
                  <div className="fixed inset-0 z-10" onClick={() => setMenu(false)} />
                  <div className="absolute right-0 z-20 mt-2 w-56 overflow-hidden rounded-2xl bg-white text-slate-900 shadow-2xl">
                    <div className="border-b px-4 py-3">
                      <p className="truncate font-extrabold">{user.name}</p>
                      <p className="truncate text-xs text-slate-500">{user.email}</p>
                    </div>
                    <Link href="/orders" onClick={() => setMenu(false)} className="block px-4 py-2.5 text-sm font-semibold hover:bg-slate-100">📦 Siparişlerim</Link>
                    <button
                      onClick={() => { setMenu(false); logout(); }}
                      className="block w-full px-4 py-2.5 text-left text-sm font-bold text-rose-600 hover:bg-rose-50"
                    >
                      ⎋ Çıkış Yap
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <>
              <button
                onClick={() => openAuth("login")}
                className="rounded-xl px-3.5 py-2 text-slate-200 transition hover:bg-white/10 hover:text-white"
              >
                Giriş Yap
              </button>
              <button
                onClick={() => openAuth("register")}
                className="rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 px-4 py-2 font-bold shadow transition hover:-translate-y-0.5"
              >
                Kayıt Ol
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
