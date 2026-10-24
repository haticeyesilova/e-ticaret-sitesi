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

- `GET /api/products?category=&q=&page=&limit=` (q doluysa Fuse.js fuzzy arama)
- `GET /api/products-detail?id=` (ürün + fuzzy "benzer ürünler")
- `GET/POST/PATCH/DELETE /api/cart`
- `GET/POST /api/orders` (POST transaction: FOR UPDATE + stok kontrolü + total backend'de + sepet temizleme)
- `GET/PATCH /api/orders/[id]` (durum makinesi: pending→paid→shipped→delivered, pending/paid→cancelled)

## Arama (Fuse.js fuzzy)

`lib/search.ts` arama motorunun çekirdeğidir:

- **Kesin eşleşme**: ürün adı/açıklaması/kategorisi normalize edilmiş metinle karşılaştırılır (Türkçe karakter duyarsız: `kulaklik` = `Kulaklık`).
- **Bulanık eşleşme**: Fuse.js (threshold 0.4) yazım hatalarını yakalar (`kabloss` → *Kablosuz Kulaklık*).
- **Çok kelimeli sorgu**: kelimeler grup halinde aranır ve kesişim alınır (`kablosuz kulaklik`); eş anlamlı kelimeler (`kahve` → `kupa`, `seramik`) `ALIASES` sözlüğüyle desteklenir.
- **Sıralama**: kesin eşleşmeler önce, bulanık eşleşmeler puana göre; kısa terimlerde gürültü elenmesi için skor sınırları uygulanır.
- **Performans**: ürün listesi + Fuse indeksi sunucu belleğinde önbelleklenir (stale-while-revalidate, 60 sn TTL). Arama isteği veritabanına gitmez; ölçülen p95 ≈ 25 ms.

Arayüz: navbar'daki arama çubuğu (`components/SearchBar.tsx`) 180 ms debounce ile canlı öneri listesi gösterir (klavyeyle yönlendirilebilir), mobilde ayrı satırda görünür.

## Test

```bash
npm run dev            # sunucuyu başlat
npm run test:search    # doğruluk + performans testi (37+ senaryo)
```

Test, gerçek API'yi HTTP üzerinden çağırır: yazım hataları, diyakritik eksikleri, çok kelimeli ve eş anlamlı sorgular, kategori filtresi, sayfalama tutarlılığı, joker karakter güvenliği ve p95 gecikme ölçümü yapılır.

## Kurallar

- Para `NUMERIC(10,2)`, total istemciden alınmaz.
- Kargo: indirimli tutar ≥500₺ ise bedava, değilse 49.90₺.
- Kuponlar: `HOSGELDIN10` (%10), `KARGO20` (%20).
