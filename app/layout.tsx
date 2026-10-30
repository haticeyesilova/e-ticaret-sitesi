import type { Metadata } from "next";
import { Suspense } from "react";
import "./globals.css";
import Navbar from "@/components/Navbar";
import CartDrawer from "@/components/CartDrawer";
import AuthModal from "@/components/AuthModal";
import LoginRequiredModal from "@/components/LoginRequiredModal";
import { CartProvider } from "@/store/CartContext";
import { AuthProvider } from "@/store/AuthContext";
import { FavoritesProvider } from "@/store/FavoritesContext";
import { ToastProvider } from "@/store/ToastContext";

export const metadata: Metadata = {
  title: "HTC Market",
  description: "Next.js + PostgreSQL e-ticaret örneği",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <ToastProvider>
          <AuthProvider>
            <CartProvider>
              <FavoritesProvider>
                <Suspense fallback={<div className="h-[61px] bg-slate-950" />}>
                  <Navbar />
                </Suspense>
                <CartDrawer />
                <AuthModal />
                <LoginRequiredModal />
                <div>{children}</div>
              </FavoritesProvider>
            </CartProvider>
          </AuthProvider>
        </ToastProvider>
        <footer className="mt-16 bg-slate-950 text-slate-300">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-3">
            <div>
              <p className="text-lg font-extrabold text-white">◈ HTC Market</p>
              <p className="mt-2 text-sm text-slate-400">Elektronik, giyim ve ev kategorilerinde hızlı teslimat. 500₺ üzeri kargo bedava.</p>
            </div>
            <div className="text-sm">
              <p className="font-bold text-white">Kuponlar</p>
              <p className="mt-2 text-slate-400">HOSGELDIN10 → %10 indirim<br />KARGO20 → %20 indirim</p>
            </div>
            <div className="text-sm">
              <p className="font-bold text-white">Güvenli alışveriş</p>
              <p className="mt-2 text-slate-400">Toplam backend&apos;de hesaplanır, stok transaction ile korunur.</p>
            </div>
          </div>
          <p className="border-t border-white/10 py-4 text-center text-xs text-slate-500">
            Proje 05 — E-Ticaret Sitesi · Next.js + PostgreSQL
          </p>
        </footer>
      </body>
    </html>
  );
}
