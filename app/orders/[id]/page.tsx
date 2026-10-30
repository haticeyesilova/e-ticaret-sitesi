import Link from "next/link";
import { redirect } from "next/navigation";
import OrderStatusBadge from "@/components/OrderStatusBadge";
import OrderDate from "@/components/OrderDate";
import { query } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { STATUS_TR, tl } from "@/lib/shop";

// Build sirasinda prerender yapilmasin; DB'ye canli istekte baglanilsin.
export const dynamic = "force-dynamic";

const FLOW = ["pending", "paid", "shipped", "delivered"];

export default async function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = await getSessionUser();
  if (!user) redirect("/orders");
  const key = `user-${user.id}`;
  const { rows } = await query<Record<string, unknown>>(
    "SELECT * FROM shop_orders WHERE id = $1 AND user_id = $2", [id, key]
  );
  if (!rows.length) return <main className="mx-auto max-w-3xl px-4 py-16 text-center">Sipariş bulunamadı. Başka bir hesaba ait olabilir.</main>;
  const o = rows[0] as { id: number; status: string; total: string; address: { name: string; city: string; line: string; phone: string }; coupon: string | null; created_at: string };
  const items = await query<{ product_id: number; name: string; qty: number; unit_price: string }>(
    "SELECT oi.product_id, p.name, oi.qty, oi.unit_price FROM shop_order_items oi JOIN shop_products p ON p.id = oi.product_id WHERE oi.order_id = $1", [id]
  );

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <Link href="/orders" className="cursor-pointer text-sm font-bold text-slate-500 transition hover:text-slate-900">← Siparişlerim</Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-extrabold">Sipariş #{o.id}</h1>
        <OrderStatusBadge status={o.status} />
      </div>
      <p className="text-sm text-slate-500"><OrderDate value={o.created_at} /> · {STATUS_TR[o.status]}</p>

      <div className="mt-4 flex items-center gap-1 rounded-2xl border bg-white p-4 shadow-sm">
        {FLOW.map((s, k) => {
          const done = FLOW.indexOf(o.status) >= k && o.status !== "cancelled";
          return (
            <div key={s} className="flex flex-1 items-center gap-1">
              <div className="flex-1 text-center">
                <div className={`mx-auto h-2.5 rounded-full ${done ? "bg-emerald-500" : "bg-slate-200"}`} />
                <p className="mt-1 text-[11px] font-bold">{STATUS_TR[s]}</p>
              </div>
              {k < FLOW.length - 1 && <span className="text-slate-300">→</span>}
            </div>
          );
        })}
      </div>

      <div className="mt-4 overflow-hidden rounded-2xl border bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr><th className="px-4 py-3">Ürün</th><th className="px-4 py-3">Adet</th><th className="px-4 py-3 text-right">Birim</th></tr>
          </thead>
          <tbody>
            {items.rows.map((i) => (
              <tr key={i.product_id} className="border-t">
                <td className="px-4 py-3 font-semibold">{i.name}</td>
                <td className="px-4 py-3">{i.qty}</td>
                <td className="px-4 py-3 text-right font-bold">{tl(i.unit_price)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex justify-between border-t bg-slate-50 px-4 py-3 text-lg font-extrabold">
          <span>Toplam{o.coupon ? ` (${o.coupon})` : ""}</span><span>{tl(o.total)}</span>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border bg-white p-4 text-sm shadow-sm">
        <p className="font-extrabold">Teslimat Adresi</p>
        <p className="mt-1 text-slate-600">{o.address?.name} · {o.address?.phone}<br />{o.address?.line}, {o.address?.city}</p>
      </div>
    </main>
  );
}
