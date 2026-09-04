"use client";

import { useMemo, useState } from "react";

const CETES_ANNUAL_RATE = 0.104;

const formatMXN = (n: number) =>
  n.toLocaleString("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });

export function CetesSimulator() {
  const [amount, setAmount] = useState(5000);
  const [months, setMonths] = useState(12);

  const { future, gain } = useMemo(() => {
    const years = months / 12;
    const future = amount * Math.pow(1 + CETES_ANNUAL_RATE, years);
    return { future, gain: future - amount };
  }, [amount, months]);

  return (
    <section id="ahorro" className="py-20 md:py-28 bg-accent-soft/40">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 grid md:grid-cols-2 gap-12 items-center">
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
            *Tasa de referencia estimada del {(CETES_ANNUAL_RATE * 100).toFixed(1)}% anual.
            Los rendimientos pasados no garantizan resultados futuros.
          </p>
        </div>

        <div className="rounded-3xl bg-surface border border-hairline p-6 md:p-8 shadow-sm">
          <label className="block">
            <span className="text-sm font-medium text-ink">
              ¿Cuánto quieres apartar?
            </span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-heading font-bold text-3xl text-primary tabular">
                {formatMXN(amount)}
              </span>
            </div>
            <input
              type="range"
              min={500}
              max={100000}
              step={500}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="mt-3 w-full accent-accent"
            />
            <div className="flex justify-between text-xs text-ink-muted mt-1 tabular">
              <span>$500</span>
              <span>$100,000</span>
            </div>
          </label>

          <label className="block mt-6">
            <span className="text-sm font-medium text-ink">Plazo</span>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {[3, 6, 12, 24].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMonths(m)}
                  className={`rounded-xl border px-3 py-2 text-sm font-medium transition ${
                    months === m
                      ? "bg-primary text-white border-primary"
                      : "bg-white text-ink border-hairline hover:border-primary"
                  }`}
                >
                  {m} meses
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

          <a
            href="#descarga"
            className="mt-6 block w-full text-center rounded-2xl bg-primary text-white font-semibold py-3 hover:bg-primary-light transition"
          >
            Empezar a ahorrar
          </a>
        </div>
      </div>
    </section>
  );
}
