"use client";

import { motion, useInView } from "motion/react";
import { useRef } from "react";
import { CountUp } from "./motion/count-up";

const OCCUPIED = 7420;
const TOTAL = 10000;
const PCT = (OCCUPIED / TOTAL) * 100;

export function FoundingProgress() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });

  return (
    <section className="py-14 md:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="rounded-3xl bg-primary text-white p-8 md:p-10 relative overflow-hidden shadow-xl shadow-primary/15">
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-accent/15 blur-3xl" />
          <div className="relative">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div>
                <p className="text-xs font-semibold text-accent uppercase tracking-wider">
                  Miembros fundadores
                </p>
                <p className="mt-1 font-heading font-bold text-2xl md:text-3xl">
                  Únete antes de que se acaben los lugares
                </p>
              </div>
              <div className="text-right">
                <p className="font-heading font-bold text-3xl md:text-4xl tabular">
                  <CountUp to={OCCUPIED} />
                  <span className="text-white/60">
                    /<CountUp to={TOTAL} />
                  </span>
                </p>
                <p className="text-xs text-white/60 mt-1">lugares ocupados</p>
              </div>
            </div>

            <div ref={ref} className="mt-6 h-3 w-full bg-white/10 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={inView ? { width: `${PCT}%` } : { width: 0 }}
                transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
                className="h-full bg-gradient-to-r from-accent to-action rounded-full"
              />
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
              <p className="text-sm text-white/70">
                Solo quedan <span className="text-accent font-semibold tabular">
                  <CountUp to={TOTAL - OCCUPIED} />
                </span>{" "}
                cupos de fundador con beneficios de por vida.
              </p>
              <a
                href="#descarga"
                className="rounded-2xl bg-accent text-primary font-semibold px-5 py-3 hover:bg-accent/90 transition"
              >
                Reservar mi lugar
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
