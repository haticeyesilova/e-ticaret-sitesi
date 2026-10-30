import Link from "next/link";
import OrderStatusBadge from "@/components/OrderStatusBadge";
import OrderDate from "@/components/OrderDate";
import { query } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { tl } from "@/lib/shop";

// Build sirasinda prerender yapilmasin; DB'ye canli istekte baglanilsin.
export const dynamic = "force-dynamic";

export default async function OrdersPage() {
  const user = await getSessionUser();
  if (!user) {
    return (
      <main className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-3xl font-extrabold">Siparişlerim</h1>
        <div className="mt-6 rounded-3xl border border-amber-200 bg-amber-50 p-10 text-center text-amber-900">
          <p className="text-4xl">🔐</p>
          <p className="mt-2 text-lg font-extrabold">Siparişlerini görmek için giriş yap</p>
          <p className="mt-1 text-sm">Sipariş geçmişin hesabına bağlı. Giriş yap ya da ücretsiz kayıt ol.</p>
          <p className="mt-4 text-sm text-slate-500">Giriş yaptıktan sonra bu sayfaya tekrar gel, siparişlerin burada listelenecek.</p>
          <Link href="/" className="mt-4 inline-block cursor-pointer rounded-xl bg-slate-950 px-5 py-2.5 font-bold text-white transition hover:bg-orange-600">
            Vitrine dön →
          </Link>
        </div>
      </main>
    );
  }
  // Siparişler kullanıcı hesabına `user-<id>` anahtarıyla kaydedilir; listeleme aynı anahtarla yapılır.
  const { rows } = await query<{ id: number; total: string; status: string; created_at: string }>(
    "SELECT id, total, status, created_at FROM shop_orders WHERE user_id = $1 ORDER BY id DESC",
    [`user-${user.id}`]
  );
  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-3xl font-extrabold">Siparişlerim</h1>
      <p className="mt-1 text-sm text-slate-500">{user.name} olarak giriş yaptın — {rows.length} sipariş bulundu.</p>
      {rows.length === 0 ? (
        <div className="mt-6 rounded-3xl border border-sky-200 bg-sky-50 p-10 text-center text-sky-900">
          Henüz siparişin yok. <Link href="/" className="cursor-pointer font-bold underline">Alışverişe başla →</Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-3">
          {rows.map((o) => (
            <Link key={o.id} href={`/orders/${o.id}`}
              className="flex cursor-pointer items-center gap-4 rounded-2xl border bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-lg">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-rose-500 text-xl">📦</span>
              <div className="flex-1">
                <p className="font-extrabold">Sipariş #{o.id}</p>
                <p className="text-xs text-slate-500"><OrderDate value={o.created_at} /></p>
              </div>
              <p className="font-extrabold">{tl(o.total)}</p>
              <OrderStatusBadge status={o.status} />
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
