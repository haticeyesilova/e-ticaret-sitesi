"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/store/AuthContext";

type Reason = "cart" | "checkout" | "orders" | "general";

const TEXT: Record<Reason, { title: string; desc: string }> = {
  cart: {
    title: "Sepete eklemek için giriş yap",
    desc: "Sepetin hesabına kaydedilsin ve tüm cihazlarında seni takip etsin diye giriş yapman gerekiyor. 30 saniyede kayıt olabilir ya da mevcut hesabınla devam edebilirsin.",
  },
  checkout: {
    title: "Siparişi tamamlamak için giriş yap",
    desc: "Siparişin doğru hesaba işlenmesi ve Siparişlerim'de görünmesi için giriş yapmalısın.",
  },
  orders: {
    title: "Siparişlerini görmek için giriş yap",
    desc: "Sipariş geçmişin hesabına bağlı. Devam etmek için giriş yap veya kayıt ol.",
  },
  general: {
    title: "Devam etmek için giriş yap",
    desc: "Bu işlem için bir hesaba ihtiyacın var. Giriş yap ya da ücretsiz kayıt ol, kaldığın yerden devam et.",
  },
};

export default function LoginRequiredModal() {
  const { openAuth } = useAuth();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState<Reason>("general");

  useEffect(() => {
    const onRequired = (e: Event) => {
      const detail = (e as CustomEvent).detail ?? {};
      const r = detail.reason as Reason | undefined;
      setReason(r && TEXT[r] ? r : detail.mode === "register" ? "general" : "cart");
      setOpen(true);
    };
    window.addEventListener("auth:required", onRequired);
    return () => window.removeEventListener("auth:required", onRequired);
  }, []);

  if (!open) return null;
  const t = TEXT[reason];

  const go = (m: "login" | "register") => {
    setOpen(false);
    // AuthModal ile çakışmaması için bir tick sonra aç.
    setTimeout(() => openAuth(m), 0);
  };

  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setOpen(false)} />
      <div className="fade-up relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-orange-950 p-6 text-white">
          <p className="text-3xl">🔐</p>
          <p className="mt-2 text-lg font-extrabold">{t.title}</p>
          <p className="mt-1 text-sm text-slate-300">{t.desc}</p>
        </div>
        <div className="grid gap-2.5 p-6">
          <button
            onClick={() => go("login")}
            className="cursor-pointer rounded-xl bg-slate-950 py-3 font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-orange-600"
          >
            Giriş Yap →
          </button>
          <button
            onClick={() => go("register")}
            className="cursor-pointer rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 py-3 font-extrabold text-white shadow-lg transition hover:-translate-y-0.5"
          >
            Ücretsiz Kayıt Ol
          </button>
          <button
            onClick={() => setOpen(false)}
            className="cursor-pointer py-1 text-sm font-semibold text-slate-500 hover:text-slate-800"
          >
            Vazgeç, alışverişe devam et
          </button>
          <p className="text-center text-xs text-slate-400">Misafir sepeti saklanmaz — giriş yapınca sepetin korunur.</p>
        </div>
      </div>
    </div>
  );
}
