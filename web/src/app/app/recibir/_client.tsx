"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { useAppStore } from "@/lib/store";
import { formatMXN } from "@/lib/format";
import { estimateCetesGrowth, CETES_ANNUAL_RATE } from "@/lib/cetes";

export default function RecibirClient() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const lastReceived = useAppStore((s) =>
    s.movements.find((m) => m.type === "remittance_received"),
  );

  const received = lastReceived?.amount ?? 4200;
  const tenPct = Math.round(received * 0.1);
  const { future } = estimateCetesGrowth(tenPct, 365, CETES_ANNUAL_RATE);

  return (
    <div className="px-5 pt-10 pb-24 relative overflow-hidden">
      {!reduce && (
        <motion.div
          aria-hidden
          className="absolute -top-8 left-1/2 -translate-x-1/2 text-3xl select-none"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: [0, 1, 0], y: [-20, 40, 80] }}
          transition={{ duration: 1.4, ease: "easeOut" }}
        >
          🎉
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="rounded-3xl bg-action text-white p-6 text-center"
      >
        <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center mx-auto text-2xl">
          ↙
        </div>
        <p className="mt-4 text-sm text-white/70 uppercase tracking-wider font-semibold">
          Dinero recibido
        </p>
        <p className="mt-1 font-heading font-bold text-4xl tabular">
          {formatMXN(received)}
        </p>
        <p className="mt-1 text-sm text-white/80">
          De: {lastReceived?.counterparty ?? "Carlos"}
        </p>
      </motion.div>

      {/* Mandatory CETES upsell */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="mt-6 rounded-3xl bg-accent-soft border border-accent/30 p-5"
      >
        <p className="font-heading font-bold text-lg text-primary">
          🌱 Aparta el 10% en CETES
        </p>
        <p className="mt-2 text-sm text-primary/80">
          Con {formatMXN(tenPct)} podrías tener {formatMXN(future)} en 12 meses.
        </p>
        <div className="mt-5 space-y-2">
          <button
            type="button"
            onClick={() =>
              router.push(`/app/ahorro/comprar?monto=${tenPct}&origen=remesa`)
            }
            className="w-full rounded-2xl bg-primary text-white font-semibold py-3 hover:bg-primary-light transition"
          >
            Sí, apartar {formatMXN(tenPct)}
          </button>
          <Link
            href="/app/inicio"
            className="block w-full text-center rounded-2xl border border-primary/20 text-primary font-medium py-3 hover:bg-primary/5 transition"
          >
            Ahora no
          </Link>
        </div>
      </motion.div>

      <p className="mt-6 text-[10px] text-ink-muted text-center">
        Invertir conlleva riesgos, incluyendo la posible pérdida del capital.
        Rendimientos pasados no garantizan resultados futuros.
      </p>
    </div>
  );
}
