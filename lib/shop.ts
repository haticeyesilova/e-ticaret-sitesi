// lib/shop.ts — ürün/sepet/sipariş tipleri + toplam/kargo/kupon hesapları.
// Kural (Bölüm 10.2): istemci önizlemesi ile backend AYNI formülü kullanır.
export type Product = {
  id: number;
  name: string;
  description: string;
  price: string;
  stock: number;
  category: string;
  image_url: string;
  images: string[];
};

export type CartLine = {
  product_id: number;
  qty: number;
  name: string;
  price: string;
  image_url: string;
  stock: number;
  line_total: string;
};

export type Address = { name: string; phone: string; city: string; line: string };

export const FREE_SHIPPING_LIMIT = 500;
export const SHIPPING_FEE = 49.9;
export const COUPONS: Record<string, number> = { HOSGELDIN10: 0.1, KARGO20: 0.2 };
export const CATEGORIES = ["Elektronik", "Giyim", "Ev"] as const;

export function calcTotals(subtotal: number, couponRate = 0) {
  const discounted = subtotal * (1 - couponRate);
  const shipping = discounted >= FREE_SHIPPING_LIMIT || discounted === 0 ? 0 : SHIPPING_FEE;
  return { discounted, shipping, total: discounted + shipping };
}

export function tl(n: number | string): string {
  const v = typeof n === "string" ? Number(n) : n;
  if (!Number.isFinite(v)) return "₺0,00";
  // toLocaleString bilinçli kullanılmıyor: Node (server) ile tarayıcı (client)
  // ICU farkları hydration mismatch üretiyordu. Manuel format her yerde aynı.
  const neg = v < 0;
  const fixed = Math.abs(v).toFixed(2); // "1234.50"
  const [intPart, decPart] = fixed.split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${neg ? "-" : ""}₺${grouped},${decPart}`;
}

export const STATUS_TR: Record<string, string> = {
  pending: "Hazırlanıyor",
  paid: "Ödendi",
  shipped: "Kargoda",
  delivered: "Teslim Edildi",
  cancelled: "İptal",
};
