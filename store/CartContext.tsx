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

async function api(path: string, init?: RequestInit) {
  const res = await fetch(path, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
  });
  if (res.status === 401) {
    window.dispatchEvent(new CustomEvent("auth:required", { detail: { mode: "login" } }));
    throw new Error("Önce giriş yap");
  }
  if (!res.ok) throw new Error((await res.text()).slice(0, 200));
  return res.json();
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
    await api("/api/cart", { method: "POST", body: JSON.stringify({ product_id, qty }) });
    await refresh();
    dispatch({ type: "OPEN" });
  };
  const setQty = async (product_id: number, qty: number) => {
    if (qty <= 0) return remove(product_id);
    await api("/api/cart", { method: "PATCH", body: JSON.stringify({ product_id, qty }) });
    await refresh();
  };
  const remove = async (product_id: number) => {
    await api(`/api/cart?product_id=${product_id}`, { method: "DELETE" });
    await refresh();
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
