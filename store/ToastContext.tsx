"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

export type Toast = { id: number; kind: "success" | "error" | "info"; message: string };

const Ctx = createContext<{ toasts: Toast[]; toast: (message: string, kind?: Toast["kind"]) => void } | null>(null);

let nextId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Map<number, ReturnType<typeof setTimeout>>>(new Map());

  const push = useCallback((message: string, kind: Toast["kind"] = "info") => {
    const id = nextId++;
    setToasts((t) => [...t.slice(-3), { id, kind, message }]);
    const timer = setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id));
      timers.current.delete(id);
    }, 3200);
    timers.current.set(id, timer);
  }, []);

  useEffect(() => {
    const onToast = (e: Event) => {
      const d = (e as CustomEvent).detail ?? {};
      push(String(d.message ?? "İşlem tamamlandı"), d.kind ?? "info");
    };
    window.addEventListener("toast:show", onToast);
    return () => window.removeEventListener("toast:show", onToast);
  }, [push]);

  const dismiss = (id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id));
    const tm = timers.current.get(id);
    if (tm) clearTimeout(tm);
    timers.current.delete(id);
  };

  const value = useMemo(() => ({ toasts, toast: push }), [toasts, push]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed bottom-5 left-1/2 z-[90] flex w-full max-w-sm -translate-x-1/2 flex-col items-stretch gap-2 px-4">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-2 rounded-2xl border px-4 py-3 text-sm font-semibold shadow-2xl backdrop-blur ${
              t.kind === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : t.kind === "error"
                  ? "border-rose-200 bg-rose-50 text-rose-800"
                  : "border-slate-200 bg-white/95 text-slate-800"
            }`}
          >
            <span>{t.kind === "success" ? "✓" : t.kind === "error" ? "⚠" : "ℹ"}</span>
            <span className="flex-1">{t.message}</span>
            <button onClick={() => dismiss(t.id)} aria-label="kapat" className="cursor-pointer rounded-full px-1.5 font-bold opacity-60 hover:opacity-100">✕</button>
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

export function toast(message: string, kind: Toast["kind"] = "info") {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("toast:show", { detail: { message, kind } }));
  }
}

export function useToast() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useToast ToastProvider dışında kullanılamaz");
  return v;
}
