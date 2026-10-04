"use client";
import { useState } from "react";
import { useAuth } from "@/store/AuthContext";

export default function AuthModal() {
  const { modalOpen, closeAuth, mode, openAuth, login, register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  if (!modalOpen) return null;
  const isLogin = mode === "login";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      if (isLogin) await login(email, password);
      else await register(name, email, password);
      setName(""); setEmail(""); setPassword("");
    } catch (ex) {
      setErr(ex instanceof Error ? ex.message : "Hata");
    } finally {
      setBusy(false);
    }
  };

  const inp =
    "w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:border-orange-500 focus:ring-2 focus:ring-orange-100";

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={closeAuth} />
      <div className="fade-up relative w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-orange-950 p-6 text-white">
          <p className="text-lg font-extrabold">{isLogin ? "Tekrar hoş geldin 👋" : "Aramıza katıl 🎉"}</p>
          <p className="text-sm text-slate-300">
            {isLogin ? "Hesabına giriş yap, sepetin seni bekliyor." : "Kayıt ol, siparişlerin hesabına işlensin."}
          </p>
          <div className="mt-4 grid grid-cols-2 gap-1 rounded-xl bg-white/10 p-1 text-sm font-bold">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                onClick={() => openAuth(m)}
                className={`rounded-lg py-2 transition ${mode === m ? "bg-white text-slate-950 shadow" : "text-slate-300 hover:text-white"}`}
              >
                {m === "login" ? "Giriş Yap" : "Kayıt Ol"}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={submit} className="grid gap-3 p-6">
          {err && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm font-semibold text-rose-700">
              {err}
            </div>
          )}
          {!isLogin && (
            <input className={inp} placeholder="Ad Soyad" value={name} onChange={(e) => setName(e.target.value)} />
          )}
          <input
            className={inp} type="email" placeholder="E-posta (ornek@mail.com)"
            value={email} onChange={(e) => setEmail(e.target.value)}
          />
          <input
            className={inp} type="password" placeholder={isLogin ? "Şifre" : "Şifre (en az 6 karakter)"}
            value={password} onChange={(e) => setPassword(e.target.value)}
          />
          <button
            disabled={busy}
            className="rounded-xl bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 py-3 font-extrabold text-white shadow-lg transition hover:-translate-y-0.5 disabled:opacity-60"
          >
            {busy ? "Bekle…" : isLogin ? "Giriş Yap" : "Kayıt Ol"}
          </button>
          <button type="button" onClick={closeAuth} className="text-sm font-semibold text-slate-500 hover:text-slate-800">
            Vazgeç, alışverişe devam et
          </button>
        </form>
      </div>
    </div>
  );
}
