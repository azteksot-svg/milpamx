"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { useAppStore } from "@/lib/store";
import { formatMXN, formatMXNCents } from "@/lib/format";

const QUICK_ACTIONS = [
  { label: "Enviar",   icon: "↗", href: "/app/enviar",           tint: "bg-action-soft text-action" },
  { label: "Recibir",  icon: "↙", href: "/app/inicio?simular=1", tint: "bg-action-soft text-action" },
  { label: "Ahorrar",  icon: "◈", href: "/app/ahorro",           tint: "bg-accent-soft text-accent" },
  { label: "Invertir", icon: "▲", href: "/app/invertir",         tint: "bg-accent-soft text-accent" },
];

function movementIcon(type: string) {
  if (type === "remittance_received") return "↙";
  if (type === "remittance_sent")     return "↗";
  if (type === "cetes_buy")           return "◈";
  return "＋";
}

export default function InicioClient() {
  const router = useRouter();
  const params = useSearchParams();
  const user           = useAppStore((s) => s.user);
  const balance        = useAppStore((s) => s.balance);
  const allMovements   = useAppStore((s) => s.movements);
  const movements      = allMovements.slice(0, 5);
  const lastReceivedAt = useAppStore((s) => s.lastReceivedAt);
  const receive        = useAppStore((s) => s.receiveRemittance);

  const canSimulate =
    !lastReceivedAt || Date.now() - lastReceivedAt > 30 * 60 * 1000;

  function handleSimulate() {
    if (!canSimulate) return;
    receive();
    setTimeout(() => router.push("/app/recibir"), 400);
  }

  useEffect(() => {
    if (params.get("simular") !== "1") return;
    // Read fresh store state — closure-captured `canSimulate` can be stale
    // when the effect double-invokes (React 19 / Next.js transitions), which
    // makes the outer `if (canSimulate)` gate racy. Zustand updates are
    // synchronous, so getState() after receiveRemittance() reflects the new
    // lastReceivedAt on any re-invocation.
    const s = useAppStore.getState();
    const stillCan =
      !s.lastReceivedAt || Date.now() - s.lastReceivedAt > 30 * 60 * 1000;
    router.replace("/app/inicio");
    if (!stillCan) return;
    s.receiveRemittance();
    setTimeout(() => router.push("/app/recibir"), 400);
  }, [params, router]);

  return (
    <div className="px-5 pt-10 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-ink-muted">Hola, {user.name.split(" ")[0]} 👋</p>
          <p className="text-xs text-ink-muted mt-0.5">{user.city}</p>
        </div>
        <Link
          href="/app/tu"
          className="w-10 h-10 rounded-full bg-primary/10 text-primary font-heading font-semibold flex items-center justify-center"
        >
          {user.initials}
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mt-6 rounded-3xl bg-primary text-white p-5 shadow-lg shadow-primary/20"
      >
        <p className="text-xs text-white/60 uppercase tracking-wider">Saldo total</p>
        <p className="mt-1 font-heading font-bold text-3xl tabular">
          {formatMXNCents(balance.mxn)}
        </p>
        <p className="text-xs text-white/50 mt-1">MXN</p>
      </motion.div>

      <div className="mt-6 grid grid-cols-4 gap-2">
        {QUICK_ACTIONS.map((a) => (
          <Link
            key={a.label}
            href={a.href}
            onClick={a.label === "Recibir" ? (e) => { e.preventDefault(); handleSimulate(); } : undefined}
            className="flex flex-col items-center gap-2"
          >
            <div className={`w-14 h-14 rounded-2xl ${a.tint} flex items-center justify-center text-xl font-bold`}>
              {a.icon}
            </div>
            <span className="text-xs text-ink">{a.label}</span>
          </Link>
        ))}
      </div>

      {canSimulate && (
        <button
          type="button"
          onClick={handleSimulate}
          className="mt-6 w-full rounded-2xl bg-accent-soft border border-accent/30 text-primary text-sm font-medium py-3 hover:bg-accent-soft/70 transition"
        >
          🎬 Simular remesa recibida (demo)
        </button>
      )}

      <div className="mt-8">
        <p className="text-xs text-ink-muted uppercase tracking-wider font-semibold">
          Movimientos recientes
        </p>
        <ul className="mt-3 space-y-2">
          {movements.map((mv) => (
            <li key={mv.id} className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${
                  mv.amount >= 0 ? "bg-success/10 text-success" : "bg-primary/10 text-primary"
                }`}>
                  {movementIcon(mv.type)}
                </div>
                <div>
                  <p className="text-sm font-medium text-ink">{mv.counterparty}</p>
                  <p className="text-xs text-ink-muted">
                    {new Date(mv.timestamp).toLocaleDateString("es-MX", {
                      day: "numeric", month: "short",
                    })}
                  </p>
                </div>
              </div>
              <p className={`text-sm tabular font-semibold ${
                mv.amount >= 0 ? "text-success" : "text-ink"
              }`}>
                {mv.amount >= 0 ? "+" : ""}
                {formatMXN(mv.amount)}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
