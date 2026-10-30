"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type AuthUser = { id: number; name: string; email: string };

type Mode = "login" | "register";

const Ctx = createContext<{
  user: AuthUser | null;
  loading: boolean;
  modalOpen: boolean;
  mode: Mode;
  openAuth: (m?: Mode) => void;
  closeAuth: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
} | null>(null);

async function api(path: string, body?: unknown) {
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? "İşlem başarısız");
  return data;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false); // açılışta kapalı
  const [mode, setMode] = useState<Mode>("login");

  useEffect(() => {
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((d) => setUser(d.user ?? null))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
    // Not: "auth:required" olayında modalı LoginRequiredModal açar;
    // burası sadece kullanıcı bilgisini tazeler.
    const onRefresh = () => {
      fetch("/api/auth/session")
        .then((r) => r.json())
        .then((d) => setUser(d.user ?? null))
        .catch(() => {});
    };
    window.addEventListener("auth:refresh", onRefresh);
    return () => window.removeEventListener("auth:refresh", onRefresh);
  }, []);

  const openAuth = useCallback((m: Mode = "login") => {
    setMode(m);
    setModalOpen(true);
  }, []);
  const closeAuth = useCallback(() => setModalOpen(false), []);

  const login = useCallback(async (email: string, password: string) => {
    const data = await api("/api/auth/login", { email, password });
    setUser(data.user);
    setModalOpen(false);
    window.dispatchEvent(new Event("cart:refresh"));
    window.dispatchEvent(new CustomEvent("toast:show", { detail: { message: `Hoş geldin, ${data.user.name}!`, kind: "success" } }));
  }, []);

  const register = useCallback(async (name: string, email: string, password: string) => {
    const data = await api("/api/auth/register", { name, email, password });
    setUser(data.user);
    setModalOpen(false);
    window.dispatchEvent(new Event("cart:refresh"));
    window.dispatchEvent(new CustomEvent("toast:show", { detail: { message: "Kaydın oluştu, hoş geldin!", kind: "success" } }));
  }, []);

  const logout = useCallback(async () => {
    await api("/api/auth/session");
    setUser(null);
    window.dispatchEvent(new Event("cart:refresh"));
    window.dispatchEvent(new CustomEvent("toast:show", { detail: { message: "Çıkış yapıldı, yine bekleriz.", kind: "info" } }));
  }, []);

  const value = useMemo(
    () => ({ user, loading, modalOpen, mode, openAuth, closeAuth, login, register, logout }),
    [user, loading, modalOpen, mode, openAuth, closeAuth, login, register, logout]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth AuthProvider dışında kullanılamaz");
  return v;
}
