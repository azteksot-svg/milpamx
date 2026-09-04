"use client";

import { motion } from "motion/react";
import { Reveal } from "./motion/reveal";

const features = [
  {
    tag: "Remesas",
    color: "action",
    title: "Envía y recibe en minutos",
    desc: "Del otro lado en minutos. Con el mejor tipo de cambio y sin comisiones sorpresa.",
    icon: "↔",
  },
  {
    tag: "CETES",
    color: "accent",
    title: "Ahorra desde $100",
    desc: "Aparta tu dinero en bonos del gobierno mexicano y ve cómo crece día a día.",
    icon: "◈",
  },
  {
    tag: "S&P 500",
    color: "accent",
    title: "Invierte en dólares",
    desc: "Compra fracciones del índice más importante del mundo desde tu celular.",
    icon: "▲",
  },
  {
    tag: "Bitcoin",
    color: "accent",
    title: "Cripto sin complicaciones",
    desc: "Compra y vende Bitcoin al momento, con precios claros y sin sorpresas.",
    icon: "₿",
  },
  {
    tag: "Tarjeta",
    color: "primary",
    title: "Tarjeta física y virtual",
    desc: "Paga en línea al instante o pide tu tarjeta física para usar donde sea.",
    icon: "▭",
  },
];

export function Features() {
  return (
    <section id="features" className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <Reveal className="max-w-2xl">
          <p className="text-sm font-semibold text-action uppercase tracking-wider">
            Todo en un solo lugar
          </p>
          <h2 className="mt-2 font-heading font-bold text-3xl md:text-4xl text-primary tracking-tight">
            Cinco productos, una sola app
          </h2>
          <p className="mt-4 text-lg text-ink-muted">
            Cofre reúne en un solo lugar todo lo que hoy resuelves con cuatro
            o cinco apps distintas.
          </p>
        </Reveal>

        <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {features.map((f, i) => {
            const chipBg =
              f.color === "action"
                ? "bg-action-soft text-action"
                : f.color === "accent"
                ? "bg-accent-soft text-accent"
                : "bg-primary/10 text-primary";
            const iconBg =
              f.color === "action"
                ? "bg-action text-white"
                : f.color === "accent"
                ? "bg-accent text-white"
                : "bg-primary text-white";
            return (
              <motion.article
                key={f.tag}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
                whileHover={{ y: -6 }}
                className="group rounded-3xl bg-surface border border-hairline p-6 hover:shadow-lg hover:shadow-primary/5 hover:border-primary/20 transition"
              >
                <motion.div
                  className={`w-12 h-12 rounded-2xl ${iconBg} flex items-center justify-center text-xl font-bold`}
                  whileHover={{ rotate: -8, scale: 1.05 }}
                  transition={{ type: "spring", stiffness: 300 }}
                >
                  {f.icon}
                </motion.div>
                <span
                  className={`inline-block mt-4 text-xs font-semibold px-2.5 py-1 rounded-full ${chipBg}`}
                >
                  {f.tag}
                </span>
                <h3 className="mt-3 font-heading font-semibold text-lg text-primary">
                  {f.title}
                </h3>
                <p className="mt-2 text-sm text-ink-muted leading-relaxed">
                  {f.desc}
                </p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
