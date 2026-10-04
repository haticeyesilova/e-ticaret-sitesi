"use client";
import { useEffect, useState } from "react";
import Link from "next/link";

const SLIDES = [
  { t: "Teknoloji Günleri", d: "Elektronikte %20'ye varan indirim + HOSGELDIN10 ile ekstra %10.", grad: "from-indigo-600 via-violet-600 to-fuchsia-600", emoji: "🎧", href: "/?category=Elektronik" },
  { t: "500₺ Üzeri Kargo Bedava", d: "Sepetini büyüt, kargo ücreti ödeme. KARGO20 kuponunu unutma.", grad: "from-amber-500 via-orange-500 to-rose-500", emoji: "🚚", href: "/checkout" },
  { t: "Evini Yenile", d: "Kahve makinesinden difüzöre ev favorileri stokta.", grad: "from-emerald-500 via-teal-500 to-cyan-600", emoji: "🏠", href: "/?category=Ev" },
];

export default function HeroCarousel() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % SLIDES.length), 4500);
    return () => clearInterval(t);
  }, []);
  const s = SLIDES[i];
  return (
    <section className={`relative overflow-hidden rounded-[2rem] bg-gradient-to-br text-white shadow-2xl ${s.grad}`}>
      <div className="hero-grid absolute inset-0" />
      <div className="relative flex min-h-56 flex-col justify-center gap-2 p-8 sm:p-12">
        <p className="text-6xl">{s.emoji}</p>
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">{s.t}</h1>
        <p className="max-w-lg text-white/85">{s.d}</p>
        <div className="mt-3 flex items-center gap-3">
          <Link href={s.href} className="rounded-2xl bg-white px-5 py-2.5 text-sm font-bold text-slate-950 shadow-xl transition hover:-translate-y-0.5">Hemen Keşfet →</Link>
          <div className="flex gap-1.5">
            {SLIDES.map((_, k) => (
              <button key={k} onClick={() => setI(k)} aria-label={`slayt ${k + 1}`}
                className={`h-2 rounded-full transition-all ${k === i ? "w-8 bg-white" : "w-2 bg-white/40 hover:bg-white/70"}`} />
            ))}
          </div>
        </div>
      </div>
      <button onClick={() => setI((i + SLIDES.length - 1) % SLIDES.length)} className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/25 px-3 py-2 backdrop-blur hover:bg-black/45">‹</button>
      <button onClick={() => setI((i + 1) % SLIDES.length)} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/25 px-3 py-2 backdrop-blur hover:bg-black/45">›</button>
    </section>
  );
}
