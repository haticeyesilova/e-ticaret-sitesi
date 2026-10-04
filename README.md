# Proje 05 — E-Ticaret Sitesi (HTC Market)

Next.js App Router + Route Handlers REST API + PostgreSQL. Vitrin, ürün detay, sepet drawer, 3 adımlı checkout wizard, sipariş takibi.

## Kurulum

```bash
npm install
cp example.env .env.local   # DATABASE_URL'i doldur
npm run db:init              # schema + 12 ürün seed
npm run dev                  # http://localhost:3005
```

## Endpoint'ler

- `GET /api/products?category=&q=&page=&limit=`
- `GET/POST/PATCH/DELETE /api/cart`
- `GET/POST /api/orders` (POST transaction: FOR UPDATE + stok kontrolü + total backend'de + sepet temizleme)
- `GET/PATCH /api/orders/[id]` (durum makinesi: pending→paid→shipped→delivered, pending/paid→cancelled)

## Kurallar

- Para `NUMERIC(10,2)`, total istemciden alınmaz.
- Kargo: indirimli tutar ≥500₺ ise bedava, değilse 49.90₺.
- Kuponlar: `HOSGELDIN10` (%10), `KARGO20` (%20).
