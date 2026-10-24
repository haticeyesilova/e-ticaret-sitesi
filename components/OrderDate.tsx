"use client";
import { useEffect, useState } from "react";

// Server ile client arasında aynı HTML üretilsin diye:
// - SSR + ilk client render'da deterministik fallback gösterilir.
// - Gerçek locale formatı sadece mount sonrası (effect'te) uygulanır.
// Böylece `new Date(...).toLocaleString("tr-TR")` hydration mismatch'i biter.
export default function OrderDate({ value, className = "" }: { value: string; className?: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  // Deterministik fallback: "2024-05-01 13:22" gibi, her ortamda aynı.
  const fallback = String(value).slice(0, 16).replace("T", " ");

  if (!mounted) {
    return <span className={className}>{fallback}</span>;
  }
  return (
    <span className={className} suppressHydrationWarning>
      {new Date(value).toLocaleString("tr-TR", { timeZone: "Europe/Istanbul" })}
    </span>
  );
}
