"use client";

import { PlaceholderScreen } from "@/components/app/placeholder-screen";
import { useAppStore } from "@/lib/store";
import { useRouter } from "next/navigation";

export default function TuClient() {
  const reset = useAppStore((s) => s.reset);
  const router = useRouter();

  return (
    <>
      <PlaceholderScreen
        title="Tu perfil · próximamente"
        icon="☺"
        description="Tarjeta, referidos, educación financiera y ajustes. En construcción."
        bullets={[
          "Tarjeta física y virtual",
          "Programa de referidos",
          "Micro-lecciones financieras",
          "Seguridad y notificaciones",
        ]}
        waitlistKey="tu"
      />
      <div className="px-5 pb-24">
        <button
          type="button"
          onClick={() => {
            reset();
            router.push("/app");
          }}
          className="w-full rounded-2xl border border-danger/40 text-danger font-medium py-3 hover:bg-danger/5 transition"
        >
          Reiniciar demo
        </button>
        <p className="mt-2 text-[10px] text-ink-muted text-center">
          Borra saldo, movimientos y posiciones. Vuelve al estado inicial.
        </p>
      </div>
    </>
  );
}
