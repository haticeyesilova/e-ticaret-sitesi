import CheckoutWizard from "@/components/CheckoutWizard";

export default function CheckoutPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-extrabold">Ödeme</h1>
      <p className="mb-6 text-sm text-slate-500">Adres → Ödeme → Onay. Bilgilerin kaybolmaz, geri dönebilirsin.</p>
      <CheckoutWizard />
    </main>
  );
}
