"use client";
export default function QtyStepper({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-50 p-1">
      <button onClick={() => onChange(value - 1)} className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white text-sm font-bold shadow-sm transition hover:bg-slate-200">−</button>
      <span className="w-7 text-center text-sm font-extrabold">{value}</span>
      <button onClick={() => onChange(value + 1)} className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-slate-950 text-sm font-bold text-white transition hover:bg-orange-600">+</button>
    </div>
  );
}
