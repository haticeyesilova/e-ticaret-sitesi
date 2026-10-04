module.exports = [
"[externals]/next/dist/compiled/@opentelemetry/api [external] (next/dist/compiled/@opentelemetry/api, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/@opentelemetry/api", () => require("next/dist/compiled/@opentelemetry/api"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/runtime-reacts.external.js [external] (next/dist/server/runtime-reacts.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/server/runtime-reacts.external.js", () => require("next/dist/server/runtime-reacts.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/node:stream [external] (node:stream, cjs)", ((__turbopack_context__, module, exports) => {

var mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),
"[project]/app/api/orders/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "GET",
    ()=>GET,
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/db.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$shop$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/shop.ts [app-route] (ecmascript)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__
]);
[__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
;
;
function userId(req) {
    return req.headers.get("x-user-id")?.trim() || "demo-user-1";
}
async function POST(req) {
    const user = userId(req);
    const { address, coupon } = await req.json();
    if (!address?.line || !address?.city) {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Adres eksik"
        }, {
            status: 400
        });
    }
    const pool = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getPool"])();
    const client = await pool.connect();
    try {
        await client.query("BEGIN");
        const { rows } = await client.query(`SELECT ci.product_id, ci.qty, p.price, p.stock
       FROM shop_cart_items ci JOIN shop_products p ON p.id = ci.product_id
       WHERE ci.user_id = $1 FOR UPDATE`, [
            user
        ]);
        if (rows.length === 0) {
            await client.query("ROLLBACK");
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: "Sepet boş"
            }, {
                status: 400
            });
        }
        for (const r of rows){
            if (r.qty > r.stock) {
                await client.query("ROLLBACK");
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    error: `${r.product_id} nolu üründe yetersiz stok`
                }, {
                    status: 400
                });
            }
        }
        // Toplamı BACKEND hesaplar (istemciden gelen total'e güvenilmez!)
        let subtotal = rows.reduce((s, r)=>s + Number(r.price) * r.qty, 0);
        const discount = coupon && __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$shop$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["COUPONS"][coupon] ? subtotal * __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$shop$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["COUPONS"][coupon] : 0;
        subtotal -= discount;
        const shipping = subtotal >= __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$shop$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["FREE_SHIPPING_LIMIT"] ? 0 : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$shop$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["SHIPPING_FEE"];
        const total = (subtotal + shipping).toFixed(2);
        const order = await client.query(`INSERT INTO shop_orders (user_id, total, status, address, coupon)
       VALUES ($1, $2, 'pending', $3, $4) RETURNING id, total, status, created_at`, [
            user,
            total,
            address,
            coupon ?? null
        ]);
        const orderId = order.rows[0].id;
        for (const r of rows){
            await client.query("INSERT INTO shop_order_items (order_id, product_id, qty, unit_price) VALUES ($1,$2,$3,$4)", [
                orderId,
                r.product_id,
                r.qty,
                r.price
            ]);
            await client.query("UPDATE shop_products SET stock = stock - $1 WHERE id = $2", [
                r.qty,
                r.product_id
            ]);
        }
        await client.query("DELETE FROM shop_cart_items WHERE user_id = $1", [
            user
        ]);
        await client.query("COMMIT");
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(order.rows[0], {
            status: 201
        });
    } catch  {
        await client.query("ROLLBACK");
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "Sipariş oluşturulamadı"
        }, {
            status: 500
        });
    } finally{
        client.release();
    }
}
async function GET(req) {
    const user = userId(req);
    const { rows } = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$db$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["query"])("SELECT id, total, status, created_at FROM shop_orders WHERE user_id = $1 ORDER BY id DESC", [
        user
    ]);
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
        data: rows
    });
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/lib/db.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

return __turbopack_context__.a(async (__turbopack_handle_async_dependencies__, __turbopack_async_result__) => { try {
__turbopack_context__.s([
    "getPool",
    ()=>getPool,
    "query",
    ()=>query
]);
// lib/db.ts — YALNIZCA sunucu tarafı (route handler / server component).
var __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$pg$29$__ = __turbopack_context__.i("[externals]/pg [external] (pg, esm_import, [project]/node_modules/pg)");
var __turbopack_async_dependencies__ = __turbopack_handle_async_dependencies__([
    __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$pg$29$__
]);
[__TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$pg$29$__] = __turbopack_async_dependencies__.then ? (await __turbopack_async_dependencies__)() : __turbopack_async_dependencies__;
;
const globalForPg = globalThis;
function createPool() {
    if (!process.env.DATABASE_URL) {
        throw new Error("DATABASE_URL tanimli degil. .env.local dosyasini kontrol et.");
    }
    return new __TURBOPACK__imported__module__$5b$externals$5d2f$pg__$5b$external$5d$__$28$pg$2c$__esm_import$2c$__$5b$project$5d2f$node_modules$2f$pg$29$__["Pool"]({
        connectionString: process.env.DATABASE_URL,
        ssl: process.env.DATABASE_URL.includes("sslmode=require") ? {
            rejectUnauthorized: false
        } : undefined,
        max: 5
    });
}
function getPool() {
    if (!globalForPg.__pgPoolShop) globalForPg.__pgPoolShop = createPool();
    return globalForPg.__pgPoolShop;
}
async function query(text, params) {
    const pool = getPool();
    const res = await pool.query(text, params);
    return {
        rows: res.rows,
        rowCount: res.rowCount ?? 0
    };
}
__turbopack_async_result__();
} catch(e) { __turbopack_async_result__(e); } }, false);}),
"[project]/lib/shop.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

// lib/shop.ts — ürün/sepet/sipariş tipleri + toplam/kargo/kupon hesapları.
// Kural (Bölüm 10.2): istemci önizlemesi ile backend AYNI formülü kullanır.
__turbopack_context__.s([
    "CATEGORIES",
    ()=>CATEGORIES,
    "COUPONS",
    ()=>COUPONS,
    "FREE_SHIPPING_LIMIT",
    ()=>FREE_SHIPPING_LIMIT,
    "SHIPPING_FEE",
    ()=>SHIPPING_FEE,
    "STATUS_TR",
    ()=>STATUS_TR,
    "calcTotals",
    ()=>calcTotals,
    "tl",
    ()=>tl
]);
const FREE_SHIPPING_LIMIT = 500;
const SHIPPING_FEE = 49.9;
const COUPONS = {
    HOSGELDIN10: 0.1,
    KARGO20: 0.2
};
const CATEGORIES = [
    "Elektronik",
    "Giyim",
    "Ev"
];
function calcTotals(subtotal, couponRate = 0) {
    const discounted = subtotal * (1 - couponRate);
    const shipping = discounted >= FREE_SHIPPING_LIMIT || discounted === 0 ? 0 : SHIPPING_FEE;
    return {
        discounted,
        shipping,
        total: discounted + shipping
    };
}
function tl(n) {
    const v = typeof n === "string" ? Number(n) : n;
    return `₺${v.toLocaleString("tr-TR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    })}`;
}
const STATUS_TR = {
    pending: "Hazırlanıyor",
    paid: "Ödendi",
    shipped: "Kargoda",
    delivered: "Teslim Edildi",
    cancelled: "İptal"
};
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__20_8t-v._.js.map