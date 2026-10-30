"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/store/CartContext";
import { COUPONS, calcTotals, tl, type Address } from "@/lib/shop";

export default function CheckoutWizard() {
  const { state, refresh } = useCart();
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [addr, setAddr] = useState<Address>({ name: "", phone: "", city: "", line: "" });
  const [card, setCard] = useState({ no: "", name: "", exp: "", cvv: "" });
  const [coupon, setCoupon] = useState("");
  const [couponMsg, setCouponMsg] = useState("");
  const [couponRate, setCouponRate] = useState(0);
  const [err, setErr] = useState("");
  const [placing, setPlacing] = useState(false);

  const subtotal = state.items.reduce((s, i) => s + i.price * i.qty, 0);
  const { discounted, shipping, total } = calcTotals(subtotal, couponRate);

  const applyCoupon = () => {
    const code = coupon.trim().toUpperCase();
    if (!code) return;
    if (COUPONS[code]) { setCouponRate(COUPONS[code]); setCouponMsg(`✔ ${code} uygulandı (%${COUPONS[code] * 100} indirim)`); }
    else { setCouponRate(0); setCouponMsg(""); setErr("Geçersiz kupon kodu"); setTimeout(() => setErr(""), 2500); }
  };

  const place = async () => {
    setPlacing(true); setErr("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ address: addr, coupon: couponRate > 0 ? coupon.trim().toUpperCase() : null }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        window.dispatchEvent(new CustomEvent("auth:required", { detail: { reason: "checkout" } }));
        throw new Error("Siparişi tamamlamak için giriş yapmalısın.");
      }
      if (!res.ok) throw new Error(data.error ?? "Sipariş oluşturulamadı");
      await refresh();
      window.dispatchEvent(new CustomEvent("toast:show", { detail: { message: `Siparişin alındı! Sipariş #${data.id} hesabına kaydedildi.`, kind: "success" } }));
      router.push(`/orders/${data.id}`);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Hata");
    } finally { setPlacing(false); }
  };

  const inp = "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100";

  return (
    <div>
      <div className="mb-6 flex items-center gap-2">
        {[1, 2, 3].map((s, k) => (
          <div key={s} className="flex flex-1 items-center gap-2">
            <span className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-extrabold ${step >= s ? "bg-slate-950 text-white" : "bg-slate-200 text-slate-500"}`}>{s}</span>
            <span className="text-sm font-bold">{["Adres", "Ödeme", "Onay"][k]}</span>
            {k < 2 && <div className={`mx-1 h-1 flex-1 rounded-full ${step > s ? "bg-emerald-500" : "bg-slate-200"}`} />}
          </div>
        ))}
      </div>

      {err && <div className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{err}</div>}

      {step === 1 && (
        <div className="grid gap-3 rounded-3xl border bg-white p-6 shadow-sm">
          <div className="grid gap-3 sm:grid-cols-2">
            <input className={inp} placeholder="Ad Soyad" value={addr.name} onChange={(e) => setAddr({ ...addr, name: e.target.value })} />
            <input className={inp} placeholder="Telefon (05xx)" value={addr.phone} onChange={(e) => setAddr({ ...addr, phone: e.target.value })} />
          </div>
          <input className={inp} placeholder="Şehir" value={addr.city} onChange={(e) => setAddr({ ...addr, city: e.target.value })} />
          <textarea className={inp} rows={3} placeholder="Adres satırı (Mahalle, sokak, no)" value={addr.line} onChange={(e) => setAddr({ ...addr, line: e.target.value })} />
          <button disabled={!addr.name || !addr.city || !addr.line} onClick={() => setStep(2)}
            className="mt-1 rounded-xl bg-slate-950 py-3 font-bold text-white disabled:bg-slate-300">Devam: Ödeme →</button>
        </div>
      )}

      {step === 2 && (
        <div className="grid gap-3 rounded-3xl border bg-white p-6 shadow-sm">
          <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">Demo ödeme — gerçek kart çekilmez, bilgiler saklanmaz.</p>
          <input className={inp} placeholder="Kart numarası (mock: 4111 1111 1111 1111)" value={card.no} onChange={(e) => setCard({ ...card, no: e.target.value })} />
          <input className={inp} placeholder="Kart üzerindeki isim" value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} />
          <div className="grid grid-cols-2 gap-3">
            <input className={inp} placeholder="AA/YY" value={card.exp} onChange={(e) => setCard({ ...card, exp: e.target.value })} />
            <input className={inp} placeholder="CVV" value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value })} />
          </div>
          <div className="flex gap-2">
            <input className={inp} placeholder="Kupon: HOSGELDIN10 / KARGO20" value={coupon} onChange={(e) => setCoupon(e.target.value)} />
            <button onClick={applyCoupon} className="shrink-0 rounded-xl bg-indigo-600 px-4 font-bold text-white hover:bg-indigo-700">Uygula</button>
          </div>
          {couponMsg && <p className="text-sm font-bold text-emerald-700">{couponMsg}</p>}
          <div className="flex gap-2">
            <button onClick={() => setStep(1)} className="flex-1 rounded-xl bg-slate-100 py-3 font-bold hover:bg-slate-200">← Geri</button>
            <button onClick={() => setStep(3)} className="flex-1 rounded-xl bg-slate-950 py-3 font-bold text-white">Devam: Onay →</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="grid gap-3 rounded-3xl border bg-white p-6 shadow-sm">
          <p className="font-extrabold">Sipariş Özeti</p>
          {state.items.map((i) => (
            <div key={i.product_id} className="flex justify-between text-sm">
              <span>{i.name} × {i.qty}</span><b>{tl(i.price * i.qty)}</b>
            </div>
          ))}
          <div className="border-t pt-2 text-sm">
            <div className="flex justify-between"><span>Ara toplam</span><span>{tl(subtotal)}</span></div>
            {couponRate > 0 && <div className="flex justify-between text-emerald-700"><span>İndirim</span><span>−{tl(subtotal * couponRate)}</span></div>}
            <div className="flex justify-between"><span>Kargo</span><span>{shipping === 0 ? "Ücretsiz" : tl(shipping)}</span></div>
            <div className="mt-1 flex justify-between text-xl font-extrabold"><span>Toplam</span><span>{tl(total)}</span></div>
          </div>
          <p className="text-xs text-slate-500">Teslimat: {addr.name}, {addr.line}, {addr.city} · {addr.phone}</p>
          <div className="flex gap-2">
            <button onClick={() => setStep(2)} className="flex-1 rounded-xl bg-slate-100 py-3 font-bold hover:bg-slate-200">← Geri</button>
            <button onClick={place} disabled={placing || state.items.length === 0}
              className="flex-1 rounded-xl bg-emerald-600 py-3 font-bold text-white disabled:bg-slate-300">
              {placing ? "Oluşturuluyor…" : "✔ Siparişi Onayla"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
