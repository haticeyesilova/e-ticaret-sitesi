"use client";
import { useRouter } from "next/navigation";
import { useCart } from "@/store/CartContext";
import QtyStepper from "./QtyStepper";
import { FREE_SHIPPING_LIMIT, tl } from "@/lib/shop";

export default function CartDrawer() {
  const { state, close, setQty, remove, subtotal } = useCart();
  const router = useRouter();
  const shipping = subtotal >= FREE_SHIPPING_LIMIT || subtotal === 0 ? 0 : 49.9;
  const rest = Math.max(0, FREE_SHIPPING_LIMIT - subtotal);
  const pct = Math.min(100, (subtotal / FREE_SHIPPING_LIMIT) * 100);

  if (!state.isOpen) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={close} />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-[400px] flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <p className="text-lg font-extrabold">Sepetim ({state.items.length})</p>
          <button onClick={close} className="cursor-pointer rounded-full bg-slate-100 px-3 py-1.5 text-sm font-bold transition hover:bg-slate-200">✕</button>
        </div>
        <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-5 py-3">
          {state.loading && <p className="mx-auto py-6 text-sm text-slate-400">Yükleniyor…</p>}
          {!state.loading && state.items.length === 0 && (
            <div className="mt-6 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900">
              Sepetin boş. Vitrine göz atmaya ne dersin?
            </div>
          )}
          {state.items.map((i) => (
            <div key={i.product_id} className="flex items-center gap-2 border-b border-slate-100 py-3">
              <div className="flex-1">
                <p className="text-sm font-bold">{i.name}</p>
                <p className="text-xs text-slate-500">{tl(i.price)}</p>
                <QtyStepper value={i.qty} onChange={(v) => setQty(i.product_id, v).catch(() => {})} />
              </div>
              <div className="text-right">
                <p className="font-extrabold">{tl(i.price * i.qty)}</p>
                <button onClick={() => remove(i.product_id).catch(() => {})} className="cursor-pointer text-xs font-bold text-rose-600 hover:underline">Kaldır</button>
              </div>
            </div>
          ))}
        </div>
        {state.items.length > 0 && (
          <div className="border-t bg-slate-50 px-5 py-4">
            {rest > 0 ? (
              <div className="mb-3">
                <p className="text-xs font-bold text-orange-700">Ücretsiz kargo için {tl(rest)} kaldı!</p>
                <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-rose-500 transition-all" style={{ width: `${pct}%` }} />
                </div>
              </div>
            ) : (
              <p className="mb-3 rounded-xl bg-emerald-100 px-3 py-2 text-xs font-bold text-emerald-800">🎉 Ücretsiz kargo kazandın!</p>
            )}
            <div className="flex justify-between text-sm"><span>Ara toplam</span><b>{tl(subtotal)}</b></div>
            <div className="flex justify-between text-sm"><span>Kargo</span><b>{shipping === 0 ? "Ücretsiz" : tl(shipping)}</b></div>
            <div className="mt-1 flex justify-between text-xl font-extrabold"><span>Toplam</span><span>{tl(subtotal + shipping)}</span></div>
            <button
              onClick={() => { close(); router.push("/checkout"); }}
              className="mt-3 w-full cursor-pointer rounded-xl bg-emerald-600 py-3 font-bold text-white shadow-lg transition hover:bg-emerald-700"
            >
              Checkout&apos;a Git →
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
