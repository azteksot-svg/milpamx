"use client";

import { motion, useReducedMotion } from "motion/react";

export function PhoneMockup() {
  const reduce = useReducedMotion();

  const float = reduce
    ? {}
    : {
        animate: { y: [0, -8, 0] },
        transition: { duration: 6, repeat: Infinity, ease: "easeInOut" as const },
      };

  return (
    <div className="relative mx-auto w-[300px] sm:w-[340px]">
      {/* Glow */}
      <div
        aria-hidden
        className="absolute inset-0 -m-10 blur-3xl -z-10"
        style={{
          background:
            "radial-gradient(closest-side, rgba(217,164,65,0.28), transparent)",
        }}
      />

      {/* Floating notification card — remesa recibida */}
      <motion.div
        initial={{ opacity: 0, x: -30, y: -10 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ delay: 0.8, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="absolute -left-6 sm:-left-16 top-16 z-20 w-56 rounded-2xl bg-surface shadow-lg shadow-primary/10 border border-hairline p-3 flex items-center gap-3"
      >
        <div className="w-9 h-9 rounded-xl bg-action-soft text-action flex items-center justify-center text-lg font-bold">
          ↙
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] font-semibold text-primary">
            Recibiste $4,200
          </p>
          <p className="text-[10px] text-ink-muted truncate">
            De: Carlos · San Diego
          </p>
        </div>
      </motion.div>

      {/* Floating card — CETES */}
      <motion.div
        initial={{ opacity: 0, x: 30, y: 20 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={{ delay: 1.4, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="absolute -right-4 sm:-right-16 bottom-24 z-20 w-52 rounded-2xl bg-primary text-white shadow-lg shadow-primary/25 p-3"
      >
        <div className="flex items-center justify-between">
          <p className="text-[10px] uppercase tracking-wider text-accent font-semibold">
            CETES 91d
          </p>
          <span className="text-[10px] text-success">▲ 10.4%</span>
        </div>
        <p className="mt-1 font-heading font-bold text-lg tabular">
          $5,204<span className="text-xs text-white/60">.30</span>
        </p>
        <div className="mt-2 h-1 w-full bg-white/10 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "68%" }}
            transition={{ delay: 1.8, duration: 1.2, ease: "easeOut" }}
            className="h-full bg-accent rounded-full"
          />
        </div>
      </motion.div>

      {/* Device */}
      <motion.div
        {...float}
        className="relative aspect-[9/19] rounded-[44px] bg-primary p-3 shadow-2xl shadow-primary/25"
      >
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-28 h-6 bg-primary rounded-b-2xl z-10" />
        <div className="w-full h-full rounded-[36px] bg-bg overflow-hidden relative">
          <div className="px-5 pt-10 pb-3 flex items-center justify-between text-[10px] text-ink-muted">
            <span className="tabular font-medium">9:41</span>
            <div className="flex gap-1">
              <span>•••</span>
              <span>◐</span>
            </div>
          </div>

          <div className="px-4">
            <p className="text-[11px] text-ink-muted">Hola, Ana 👋</p>
            <p className="text-[10px] text-ink-muted mt-3">Saldo total</p>
            <p className="font-heading font-bold text-2xl text-primary tabular tracking-tight">
              $12,480<span className="text-sm text-ink-muted">.50 MXN</span>
            </p>

            <div className="mt-4 grid grid-cols-4 gap-2 text-center">
              {[
                { label: "Enviar", color: "bg-action-soft", icon: "↗" },
                { label: "Recibir", color: "bg-action-soft", icon: "↙" },
                { label: "Ahorrar", color: "bg-accent-soft", icon: "◈" },
                { label: "Invertir", color: "bg-accent-soft", icon: "▲" },
              ].map((a, i) => (
                <motion.div
                  key={a.label}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 + i * 0.08, duration: 0.4 }}
                  className="flex flex-col items-center gap-1"
                >
                  <div
                    className={`w-10 h-10 rounded-2xl ${a.color} flex items-center justify-center text-primary font-bold`}
                  >
                    {a.icon}
                  </div>
                  <span className="text-[9px] text-ink">{a.label}</span>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.0, duration: 0.5 }}
              className="mt-4 rounded-2xl bg-accent-soft p-3"
            >
              <p className="text-[10px] font-semibold text-primary">
                🌱 Aparta $1,200 en CETES
              </p>
              <p className="text-[9px] text-ink-muted mt-0.5">
                Rendimiento estimado: 10.4% anual
              </p>
            </motion.div>

            <p className="mt-4 text-[10px] text-ink-muted uppercase tracking-wide">
              Movimientos
            </p>
            <div className="mt-2 space-y-2">
              {[
                { name: "Remesa de Carlos", sub: "Ayer", amount: "+$4,200" },
                { name: "CETES 91 días", sub: "Compra", amount: "-$1,000" },
                { name: "VOO — S&P 500", sub: "Compra", amount: "-$500" },
              ].map((tx, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 1.2 + i * 0.1, duration: 0.4 }}
                  className="flex items-center justify-between"
                >
                  <div>
                    <p className="text-[10px] font-medium text-ink">{tx.name}</p>
                    <p className="text-[9px] text-ink-muted">{tx.sub}</p>
                  </div>
                  <p
                    className={`text-[10px] tabular font-semibold ${
                      tx.amount.startsWith("+") ? "text-success" : "text-ink"
                    }`}
                  >
                    {tx.amount}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
