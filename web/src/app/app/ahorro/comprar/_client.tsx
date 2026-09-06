"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAppStore } from "@/lib/store";
import { CetesSimulator } from "@/components/cetes/simulator";
import type { CetesTenor } from "@/lib/cetes";

export default function ComprarClient() {
  const router = useRouter();
  const params = useSearchParams();
  const buy = useAppStore((s) => s.buyCetes);

  const initialAmount = Number(params.get("monto")) || 1000;

  function onBuy(amount: number, tenorDays: number) {
    const tenor = tenorDays as CetesTenor;
    const pos = buy(amount, tenor);
    router.push(`/app/ahorro/confirmacion?id=${pos.id}`);
  }

  return (
    <div className="px-5 pt-6 pb-24">
      <Link href="/app/ahorro" className="text-sm text-ink-muted">
        ← Atrás
      </Link>
      <h1 className="mt-4 font-heading font-bold text-2xl text-primary">
        Comprar CETES
      </h1>
      <p className="mt-1 text-sm text-ink-muted">
        Elige monto y plazo. Puedes retirar tu dinero cuando lo necesites.
      </p>
      <div className="mt-6">
        <CetesSimulator
          variant="app"
          initialAmount={initialAmount}
          onBuy={onBuy}
        />
      </div>
      <p className="mt-6 text-[10px] text-ink-muted">
        Invertir conlleva riesgos, incluyendo la posible pérdida del capital.
        Rendimientos pasados no garantizan resultados futuros.
      </p>
    </div>
  );
}
