"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "./AuthContext";
import { toast } from "./ToastContext";

const LS_KEY = "htc:favorites";
const COOKIE_KEY = "guest_favs";
const MAX_GUEST = 200;

function readGuestIds(): number[] {
  try {
    // Öncelik localStorage; yoksa cookie'den oku (tercihen cookie koruması).
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const arr = JSON.parse(raw);
      if (Array.isArray(arr)) return arr.map(Number).filter(Number.isFinite).slice(0, MAX_GUEST);
    }
    const m = document.cookie.match(new RegExp(`(?:^|;\\s*)${COOKIE_KEY}=([^;]*)`));
    if (m) {
      const arr = JSON.parse(decodeURIComponent(m[1]));
      if (Array.isArray(arr)) return arr.map(Number).filter(Number.isFinite).slice(0, MAX_GUEST);
    }
  } catch { /* yoksay */ }
  return [];
}

function writeGuestIds(ids: number[]) {
  try {
    const clean = [...new Set(ids.map(Number).filter(Number.isFinite))].slice(0, MAX_GUEST);
    localStorage.setItem(LS_KEY, JSON.stringify(clean));
    // Cookie aynası: 1 yıl saklanır, tekrar ziyarette okunabilir.
    document.cookie = `${COOKIE_KEY}=${encodeURIComponent(JSON.stringify(clean))}; path=/; max-age=${365 * 24 * 3600}; SameSite=Lax`;
  } catch { /* yoksay */ }
}

async function api(path: string, init?: RequestInit) {
  const res = await fetch(path, { ...init, headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) } });
  if (res.status === 401) throw new Error("UNAUTHORIZED");
  if (!res.ok) {
    const t = await res.text().catch(() => "");
    try {
      const j = JSON.parse(t);
      throw new Error(j.error ?? "Favori işlemi başarısız");
    } catch (e) {
      if (e instanceof Error && e.message !== t) throw e;
      throw new Error(t.slice(0, 200) || "Favori işlemi başarısız");
    }
  }
  return res.json().catch(() => ({}));
}

const Ctx = createContext<{
  ids: number[];
  count: number;
  isFav: (id: number) => boolean;
  toggle: (id: number) => Promise<void>;
  refresh: () => Promise<void>;
} | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [ids, setIds] = useState<number[]>([]);

  const refresh = useCallback(async () => {
    if (user) {
      try {
        const data = await api("/api/favorites");
        const list: number[] = (data.ids ?? []).map(Number).filter(Number.isFinite);
        setIds(list);
      } catch {
        setIds(readGuestIds());
      }
    } else {
      setIds(readGuestIds());
    }
  }, [user]);

  // İlk yükleme: misafir favorileri istemci depolamadan gelir.
  useEffect(() => {
    refresh().catch(() => {});
  }, [refresh]);

  // Giriş yapıldığında misafir favorilerini hesaba aktar + birleştir.
  useEffect(() => {
    if (!user) return;
    const guest = readGuestIds();
    if (guest.length === 0) {
      refresh().catch(() => {});
      return;
    }
    (async () => {
      try {
        await api("/api/favorites/merge", { method: "POST", body: JSON.stringify({ ids: guest }) });
        writeGuestIds([]);
        await refresh();
        toast(`${guest.length} favori hesabına aktarıldı`, "success");
      } catch {
        await refresh().catch(() => {});
      }
    })();
  }, [user, refresh]);

  const isFav = useCallback((id: number) => ids.includes(id), [ids]);

  const toggle = useCallback(
    async (id: number) => {
      if (user) {
        const removing = ids.includes(id);
        // İyimser güncelleme
        setIds((prev) => (removing ? prev.filter((x) => x !== id) : [...prev, id]));
        try {
          if (removing) await api(`/api/favorites?product_id=${id}`, { method: "DELETE" });
          else await api("/api/favorites", { method: "POST", body: JSON.stringify({ product_id: id }) });
          toast(removing ? "Favorilerden çıkarıldı" : "Favorilere eklendi ♥", "success");
        } catch (e) {
          await refresh();
          toast(e instanceof Error ? e.message : "Favori işlemi başarısız", "error");
          throw e;
        }
      } else {
        const has = ids.includes(id);
        const next = has ? ids.filter((x) => x !== id) : [...ids, id];
        setIds(next);
        writeGuestIds(next);
        toast(has ? "Favorilerden çıkarıldı" : "Favorilere eklendi ♥ (giriş yapınca hesabına taşınır)", "success");
      }
    },
    [ids, user, refresh]
  );

  const value = useMemo(
    () => ({ ids, count: ids.length, isFav, toggle, refresh }),
    [ids, isFav, toggle, refresh]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useFavorites() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useFavorites FavoritesProvider dışında kullanılamaz");
  return v;
}
