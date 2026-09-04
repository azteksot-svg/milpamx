"use client";

import { motion } from "motion/react";

const partners = [
  "OXXO",
  "Walmart",
  "Amazon",
  "Uber",
  "Spotify",
  "Netflix",
  "Cinépolis",
  "Rappi",
  "Liverpool",
  "Starbucks",
  "H&M",
  "Nike",
];

export function RewardsMarquee() {
  const loop = [...partners, ...partners];
  return (
    <section className="py-16 border-y border-hairline bg-surface">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 text-center">
        <p className="text-sm font-semibold text-action uppercase tracking-wider">
          Recompensas
        </p>
        <h2 className="mt-2 font-heading font-bold text-2xl md:text-3xl text-primary tracking-tight">
          Gana <span className="text-accent">0.5% de cashback</span> en tus
          marcas favoritas
        </h2>
      </div>

      <div className="mt-10 relative overflow-hidden">
        <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-surface to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-surface to-transparent z-10 pointer-events-none" />

        <motion.div
          className="flex gap-4 w-max"
          animate={{ x: ["0%", "-50%"] }}
          transition={{
            duration: 40,
            ease: "linear",
            repeat: Infinity,
          }}
        >
          {loop.map((p, i) => (
            <div
              key={`${p}-${i}`}
              className="shrink-0 flex items-center justify-center w-40 h-16 rounded-2xl bg-bg border border-hairline"
            >
              <span className="font-heading font-semibold text-primary text-lg">
                {p}
              </span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
