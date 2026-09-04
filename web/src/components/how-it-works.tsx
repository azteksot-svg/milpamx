"use client";

import { motion } from "motion/react";
import { Reveal } from "./motion/reveal";

const steps = [
  {
    n: "01",
    title: "Abre tu cuenta en minutos",
    desc: "Con tu teléfono y tu INE. Sin filas, sin papeleo.",
  },
  {
    n: "02",
    title: "Recibe o deposita dinero",
    desc: "Tu remesa llega directo a tu cuenta digital. Tú decides qué hacer con ella.",
  },
  {
    n: "03",
    title: "Ahorra e invierte con un toque",
    desc: "Aparta en CETES o invierte en el S&P 500 desde $100. Sin comisiones ocultas.",
  },
];

export function HowItWorks() {
  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="max-w-2xl">
          <p className="text-sm font-semibold text-action uppercase tracking-wider">
            Cómo funciona
          </p>
          <h2 className="mt-2 font-heading font-bold text-3xl md:text-4xl text-primary tracking-tight">
            De la mano, paso a paso
          </h2>
        </Reveal>
        <div className="mt-12 grid md:grid-cols-3 gap-6 relative">
          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.55, delay: i * 0.12 }}
              whileHover={{ y: -4 }}
              className="relative rounded-3xl bg-surface border border-hairline p-6 hover:shadow-lg transition-shadow"
            >
              <div className="font-heading font-bold text-5xl text-accent leading-none">
                {s.n}
              </div>
              <h3 className="mt-4 font-heading font-semibold text-lg text-primary">
                {s.title}
              </h3>
              <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                {s.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
