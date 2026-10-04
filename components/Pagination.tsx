import Link from "next/link";

export default function Pagination({ page, total, limit, base }: { page: number; total: number; limit: number; base: string }) {
  const totalPages = Math.max(1, Math.ceil(total / limit));
  if (totalPages <= 1) return null;
  const link = (p: number) => `${base}${base.includes("?") ? "&" : "?"}page=${p}`;
  return (
    <div className="mt-8 flex items-center justify-center gap-1.5">
      {Array.from({ length: totalPages }, (_, k) => k + 1).map((p) => (
        <Link key={p} href={link(p)}
          className={`flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold transition ${p === page ? "bg-slate-950 text-white shadow-lg" : "bg-white text-slate-600 shadow-sm hover:bg-slate-100"}`}>
          {p}
        </Link>
      ))}
    </div>
  );
}
