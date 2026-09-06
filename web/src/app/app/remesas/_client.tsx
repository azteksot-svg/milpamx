"use client";

import Link from "next/link";
import { useAppStore } from "@/lib/store";
import { formatMXN } from "@/lib/format";

export default function RemesasClient() {
  const allMovements = useAppStore((s) => s.movements);
  const movements = allMovements.filter(
    (m) => m.type === "remittance_sent" || m.type === "remittance_received",
  );

  return (
    <div className="px-5 pt-10 pb-24">
      <p className="text-sm font-semibold text-action uppercase tracking-wider">
        Remesas
      </p>
      <h1 className="mt-1 font-heading font-bold text-3xl text-primary tracking-tight">
        Historial de envíos
      </h1>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Link
          href="/app/enviar"
          className="rounded-2xl bg-primary text-white p-4 text-center font-semibold hover:bg-primary-light transition"
        >
          Enviar dinero
        </Link>
        <Link
          href="/app/inicio?simular=1"
          className="rounded-2xl border border-primary/20 text-primary p-4 text-center font-semibold hover:bg-primary/5 transition"
        >
          Simular recepción
        </Link>
      </div>

      {movements.length === 0 ? (
        <p className="mt-10 text-center text-sm text-ink-muted">
          Aún no tienes movimientos de remesas.
        </p>
      ) : (
        <ul className="mt-8 space-y-2">
          {movements.map((mv) => {
            const isReceived = mv.type === "remittance_received";
            return (
              <li key={mv.id} className="flex items-center justify-between py-3 border-b border-hairline">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${
                    isReceived ? "bg-success/10 text-success" : "bg-primary/10 text-primary"
                  }`}>
                    {isReceived ? "↙" : "↗"}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink">
                      {isReceived ? "Recibido de" : "Enviado a"} {mv.counterparty}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {new Date(mv.timestamp).toLocaleString("es-MX", {
                        day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
                <p className={`text-sm tabular font-semibold ${
                  isReceived ? "text-success" : "text-ink"
                }`}>
                  {mv.amount >= 0 ? "+" : ""}
                  {formatMXN(mv.amount)}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
