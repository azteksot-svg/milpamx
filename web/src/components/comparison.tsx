"use client";

import { motion } from "motion/react";
import { Reveal } from "./motion/reveal";

export function Comparison() {
  const before = [
    "Una app para remesas",
    "Otra para tu cuenta",
    "Una casa de bolsa para CETES",
    "Un exchange para Bitcoin",
    "Y todas en inglés o con letra chiquita",
  ];
  const after = [
    "Recibe tu remesa",
    "Aparta lo que quieras en CETES",
    "Invierte en el S&P 500",
    "Compra Bitcoin cuando quieras",
    "Todo en español, todo en una",
  ];
  return (
    <section className="py-16 md:py-20 bg-primary text-white relative overflow-hidden">
      <motion.div
        aria-hidden
        className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-accent/10 blur-3xl"
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
      />
      <div className="mx-auto max-w-6xl px-4 sm:px-6 relative">
        <Reveal className="max-w-2xl">
          <h2 className="font-heading font-bold text-3xl md:text-4xl tracking-tight">
            Antes usabas 4 apps.
            <br />
            <span className="text-accent">Ahora solo necesitas Cofre.</span>
          </h2>
        </Reveal>
        <div className="mt-10 grid md:grid-cols-2 gap-6">
          <Reveal className="rounded-3xl bg-white/5 border border-white/10 p-6">
            <p className="text-xs uppercase tracking-wider text-white/50 font-semibold">
              Antes
            </p>
            <p className="mt-2 font-heading text-xl text-white/80">
              4 apps distintas
            </p>
            <ul className="mt-6 space-y-3">
              {before.map((b, i) => (
                <motion.li
                  key={b}
                  initial={{ opacity: 0, x: -8 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.15 + i * 0.06 }}
                  className="flex gap-3 text-sm text-white/70"
                >
                  <span className="text-danger">✕</span>
                  <span>{b}</span>
                </motion.li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={0.1} className="rounded-3xl bg-accent/95 text-primary p-6">
            <p className="text-xs uppercase tracking-wider font-semibold opacity-80">
              Con Cofre
            </p>
            <p className="mt-2 font-heading text-xl font-semibold">
              1 sola app
            </p>
            <ul className="mt-6 space-y-3">
              {after.map((a, i) => (
                <motion.li
                  key={a}
                  initial={{ opacity: 0, x: -8 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: 0.25 + i * 0.06 }}
                  className="flex gap-3 text-sm"
                >
                  <span className="text-primary font-bold">✓</span>
                  <span>{a}</span>
                </motion.li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
