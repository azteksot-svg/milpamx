"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useAppStore } from "@/lib/store";
import { formatMXN } from "@/lib/format";

export default function AhorroClient() {
  const positions = useAppStore((s) => s.cetesPositions);
  const totalPrincipal = positions.reduce((a, p) => a + p.principal, 0);
  const totalYield = positions.reduce((a, p) => a + p.estimatedYield, 0);

  return (
    <div className="px-5 pt-10 pb-24">
      <p className="text-sm font-semibold text-accent uppercase tracking-wider">
        Ahorro
      </p>
      <h1 className="mt-1 font-heading font-bold text-3xl text-primary tracking-tight">
        Tu dinero, trabajando.
      </h1>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mt-6 rounded-3xl bg-primary text-white p-5"
      >
        <p className="text-xs text-white/60 uppercase tracking-wider">
          Total en CETES
        </p>
        <p className="mt-1 font-heading font-bold text-3xl tabular">
          {formatMXN(totalPrincipal)}
        </p>
        <p className="mt-1 text-xs text-accent tabular">
          + {formatMXN(totalYield)} rendimiento estimado
        </p>
      </motion.div>

      <Link
        href="/app/ahorro/comprar"
        className="mt-6 block w-full text-center rounded-2xl bg-accent text-primary font-semibold py-4 hover:bg-accent/90 transition"
      >
        Comprar CETES
      </Link>

      {positions.length > 0 && (
        <div className="mt-8">
          <p className="text-xs text-ink-muted uppercase tracking-wider font-semibold">
            Tus posiciones
          </p>
          <ul className="mt-3 space-y-2">
            {positions.map((p) => (
              <li
                key={p.id}
                className="rounded-2xl bg-surface border border-hairline p-4"
              >
                <div className="flex items-baseline justify-between">
                  <p className="font-medium text-primary">CETES {p.tenor} días</p>
                  <p className="tabular font-semibold text-primary">
                    {formatMXN(p.principal)}
                  </p>
                </div>
                <div className="flex items-baseline justify-between mt-1">
                  <p className="text-xs text-ink-muted">
                    Vence:{" "}
                    {new Date(p.maturityAt).toLocaleDateString("es-MX", {
                      day: "numeric",
                      month: "short",
                    })}
                  </p>
                  <p className="text-xs text-success tabular">
                    + {formatMXN(p.estimatedYield)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-8 text-[10px] text-ink-muted">
        Invertir conlleva riesgos, incluyendo la posible pérdida del capital.
        Rendimientos pasados no garantizan resultados futuros. Tasa referencial
        10.4% anual.
      </p>
    </div>
  );
}
