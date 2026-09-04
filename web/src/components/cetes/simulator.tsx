"use client";

import { useMemo, useState, useEffect } from "react";
import {
  CETES_ANNUAL_RATE,
  estimateCetesGrowth,
  type CetesTenor,
} from "@/lib/cetes";
import { formatMXN } from "@/lib/format";

type Props = {
  variant?: "landing" | "app";
  initialAmount?: number;
  onBuy?: (amount: number, tenorDays: number) => void;
};

const MONTH_OPTIONS = [3, 6, 12, 24] as const;
const TENOR_OPTIONS: readonly CetesTenor[] = [28, 91, 182, 364] as const;

export function CetesSimulator({
  variant = "landing",
  initialAmount = 5000,
  onBuy,
}: Props) {
  const [amount, setAmount] = useState(initialAmount);
  const [days, setDays] = useState<number>(
    variant === "app" ? 91 : 12 * 30, // 91d for app, 12 months for landing
  );

  useEffect(() => {
    setAmount(initialAmount);
  }, [initialAmount]);

  const { future, gain } = useMemo(
    () => estimateCetesGrowth(amount, days, CETES_ANNUAL_RATE),
    [amount, days],
  );

  const sectionClass =
    variant === "landing"
      ? "py-20 md:py-28 bg-accent-soft/40"
      : "py-6";
  const wrapperClass =
    variant === "landing"
      ? "mx-auto max-w-6xl px-4 sm:px-6 grid md:grid-cols-2 gap-12 items-center"
      : "px-4";

  return (
    <section id={variant === "landing" ? "ahorro" : undefined} className={sectionClass}>
      <div className={wrapperClass}>
        {variant === "landing" && (
          <div>
            <p className="text-sm font-semibold text-accent uppercase tracking-wider">
              Ahorro en CETES
            </p>
            <h2 className="mt-2 font-heading font-bold text-3xl md:text-4xl text-primary tracking-tight">
              ¿Cuánto podrías ahorrar en 12 meses?
            </h2>
            <p className="mt-4 text-lg text-ink-muted">
              Los CETES son bonos del gobierno mexicano. Guarda desde $100 pesos,
              gana intereses todos los días y sácalo cuando quieras.
            </p>
            <p className="mt-6 text-xs text-ink-muted">
              *Tasa referencial estimada del {(CETES_ANNUAL_RATE * 100).toFixed(1)}% anual.
              Invertir conlleva riesgos, incluyendo la posible pérdida del capital.
              Rendimientos pasados no garantizan resultados futuros.
            </p>
          </div>
        )}

        <div className="rounded-3xl bg-surface border border-hairline p-6 md:p-8 shadow-sm">
          <label className="block">
            <span className="text-sm font-medium text-ink">
              {variant === "app" ? "Monto a apartar" : "¿Cuánto quieres apartar?"}
            </span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-heading font-bold text-3xl text-primary tabular">
                {formatMXN(amount)}
              </span>
            </div>
            <input
              type="range"
              min={100}
              max={100000}
              step={100}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="mt-3 w-full accent-accent"
            />
            <div className="flex justify-between text-xs text-ink-muted mt-1 tabular">
              <span>$100</span>
              <span>$100,000</span>
            </div>
          </label>

          <label className="block mt-6">
            <span className="text-sm font-medium text-ink">Plazo</span>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {variant === "landing"
                ? MONTH_OPTIONS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setDays(m * 30)}
                      className={`rounded-xl border px-3 py-2 text-sm font-medium transition ${
                        days === m * 30
                          ? "bg-primary text-white border-primary"
                          : "bg-white text-ink border-hairline hover:border-primary"
                      }`}
                    >
                      {m} meses
                    </button>
                  ))
                : TENOR_OPTIONS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setDays(t)}
                      className={`rounded-xl border px-3 py-2 text-sm font-medium transition ${
                        days === t
                          ? "bg-primary text-white border-primary"
                          : "bg-white text-ink border-hairline hover:border-primary"
                      }`}
                    >
                      {t}d
                    </button>
                  ))}
            </div>
          </label>

          <div className="mt-6 rounded-2xl bg-accent-soft p-5">
            <p className="text-xs uppercase tracking-wider text-primary font-semibold">
              Al terminar el plazo tendrías
            </p>
            <p className="mt-1 font-heading font-bold text-4xl text-primary tabular">
              {formatMXN(future)}
            </p>
            <p className="mt-1 text-sm text-success font-medium tabular">
              +{formatMXN(gain)} de rendimiento
            </p>
          </div>

          {variant === "landing" ? (
            <a
              href="#descarga"
              className="mt-6 block w-full text-center rounded-2xl bg-primary text-white font-semibold py-3 hover:bg-primary-light transition"
            >
              Empezar a ahorrar
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onBuy?.(amount, days)}
              className="mt-6 block w-full text-center rounded-2xl bg-primary text-white font-semibold py-3 hover:bg-primary-light transition"
            >
              Comprar CETES
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
