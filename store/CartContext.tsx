"use client";
import { createContext, useContext, useMemo, useReducer, useEffect, ReactNode } from "react";

export type CartItem = {
  product_id: number;
  name: string;
  price: number;
  qty: number;
  image_url?: string;
};

type State = { items: CartItem[]; isOpen: boolean; loading: boolean };
type Action =
  | { type: "SET"; items: CartItem[] }
  | { type: "OPEN" }
  | { type: "CLOSE" }
  | { type: "LOADING"; value: boolean };

const initial: State = { items: [], isOpen: false, loading: false };

function reducer(s: State, a: Action): State {
  switch (a.type) {
    case "SET": return { ...s, items: a.items };
    case "OPEN": return { ...s, isOpen: true };
    case "CLOSE": return { ...s, isOpen: false };
    case "LOADING": return { ...s, loading: a.value };
    default: return s;
  }
}

const Ctx = createContext<{
  state: State;
  refresh: () => Promise<void>;
  add: (product_id: number, qty?: number) => Promise<void>;
  setQty: (product_id: number, qty: number) => Promise<void>;
  remove: (product_id: number) => Promise<void>;
  open: () => void; close: () => void;
  subtotal: number; count: number;
} | null>(null);

async function api(path: string, init?: RequestInit, reason = "cart") {
  const res = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (res.status === 401) {
    // Tarayıcı alert'i yerine uygulama içi modal: LoginRequiredModal dinler.
    window.dispatchEvent(new CustomEvent("auth:required", { detail: { reason } }));
    throw new Error("AUTH_REQUIRED");
  }
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    try {
      const j = JSON.parse(t);
      throw new Error(j.error ?? "Sepet işlemi başarısız");
    } catch (e) {
      if (e instanceof Error && e.message !== t) throw e;
      throw new Error(t.slice(0, 200) || "Sepet işlemi başarısız");
    }
  }
  return res.json();
}

function notify(message: string, kind: "success" | "error" | "info" = "info") {
  window.dispatchEvent(new CustomEvent("toast:show", { detail: { message, kind } }));
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initial);

  const refresh = async () => {
    dispatch({ type: "LOADING", value: true });
    try {
      const data = await api("/api/cart");
      dispatch({
        type: "SET",
        items: (data.items ?? []).map((i: Record<string, unknown>) => ({ ...i, price: Number(i.price) })),
      });
    } catch (e) {
      if (e instanceof Error && e.message === "AUTH_REQUIRED") {
        dispatch({ type: "SET", items: [] });
        return;
      }
      throw e;
    } finally {
      dispatch({ type: "LOADING", value: false });
    }
  };

  useEffect(() => {
    refresh().catch(() => {});
    const onRefresh = () => refresh().catch(() => {});
    window.addEventListener("cart:refresh", onRefresh);
    return () => window.removeEventListener("cart:refresh", onRefresh);
  }, []);

  const add = async (product_id: number, qty = 1) => {
    try {
      await api("/api/cart", { method: "POST", body: JSON.stringify({ product_id, qty }) });
      await refresh();
      dispatch({ type: "OPEN" });
      notify("Ürün sepete eklendi", "success");
    } catch (e) {
      if (e instanceof Error && e.message === "AUTH_REQUIRED") throw e;
      notify(e instanceof Error ? e.message : "Sepete eklenemedi", "error");
      throw e;
    }
  };
  const setQty = async (product_id: number, qty: number) => {
    if (qty <= 0) return remove(product_id);
    try {
      await api("/api/cart", { method: "PATCH", body: JSON.stringify({ product_id, qty }) });
      await refresh();
    } catch (e) {
      if (e instanceof Error && e.message === "AUTH_REQUIRED") throw e;
      notify(e instanceof Error ? e.message : "Adet güncellenemedi", "error");
      throw e;
    }
  };
  const remove = async (product_id: number) => {
    try {
      await api(`/api/cart?product_id=${product_id}`, { method: "DELETE" });
      await refresh();
      notify("Ürün sepetten kaldırıldı", "info");
    } catch (e) {
      if (e instanceof Error && e.message === "AUTH_REQUIRED") throw e;
      notify(e instanceof Error ? e.message : "Ürün kaldırılamadı", "error");
      throw e;
    }
  };

  const subtotal = useMemo(
    () => state.items.reduce((s, i) => s + i.price * i.qty, 0),
    [state.items]
  );
  const count = useMemo(() => state.items.reduce((s, i) => s + i.qty, 0), [state.items]);

  const value = useMemo(() => ({
    state, refresh, add, setQty, remove,
    open: () => dispatch({ type: "OPEN" }),
    close: () => dispatch({ type: "CLOSE" }),
    subtotal, count,
  }), [state, subtotal, count]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useCart() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useCart CartProvider dışında kullanılamaz");
  return v;
}
