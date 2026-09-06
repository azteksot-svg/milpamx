"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { useAppStore } from "@/lib/store";
import { formatMXN } from "@/lib/format";

export default function ConfirmacionClient() {
  const params = useSearchParams();
  const id = params.get("id");
  const pos = useAppStore((s) => s.cetesPositions.find((p) => p.id === id));

  if (!pos) {
    return (
      <div className="px-5 pt-16 text-center">
        <p className="text-ink-muted">No encontramos la operación.</p>
        <Link
          href="/app/ahorro"
          className="mt-4 inline-block text-primary font-medium"
        >
          Volver a Ahorro
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full items-center justify-center px-6 py-10">
      <motion.svg
        width="88"
        height="88"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden
        initial={{ scale: 0.85 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <rect x="2" y="8" width="28" height="20" rx="4" fill="#D9A441" />
        <motion.circle
          cx="16"
          cy="20"
          r="3"
          fill="#1B2A4A"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.4, delay: 0.4 }}
        />
        <motion.path
          d="M10 8V6a6 6 0 0 1 12 0v2"
          stroke="#1B2A4A"
          strokeWidth="2.5"
          strokeLinecap="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 0.6, delay: 0.15 }}
        />
      </motion.svg>

      <h1 className="mt-6 font-heading font-bold text-2xl text-primary text-center">
        ¡Listo! Apartaste {formatMXN(pos.principal)}
      </h1>
      <p className="mt-2 text-sm text-ink-muted text-center">
        CETES a {pos.tenor} días
      </p>

      <div className="mt-6 w-full rounded-2xl bg-surface border border-hairline p-5 space-y-2">
        <Row
          label="Vencimiento"
          value={new Date(pos.maturityAt).toLocaleDateString("es-MX", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        />
        <Row
          label="Rendimiento estimado"
          value={`+${formatMXN(pos.estimatedYield)}`}
        />
        <Row label="Tasa referencial" value="10.4% anual" />
      </div>

      <p className="mt-4 text-xs text-ink-muted text-center">
        Verás intereses acumulados cada día.
      </p>

      <Link
        href="/app/inicio"
        className="mt-6 w-full text-center rounded-2xl bg-primary text-white font-semibold py-3 hover:bg-primary-light transition"
      >
        Volver al inicio
      </Link>

      <p className="mt-4 text-[10px] text-ink-muted text-center">
        Invertir conlleva riesgos, incluyendo la posible pérdida del capital. Rendimientos pasados no garantizan resultados futuros.
      </p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-baseline">
      <span className="text-sm text-ink-muted">{label}</span>
      <span className="text-sm text-primary font-medium tabular">{value}</span>
    </div>
  );
}
