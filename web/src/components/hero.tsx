"use client";

import { motion } from "motion/react";
import { PhoneMockup } from "./phone-mockup";
import { CountUp } from "./motion/count-up";
import { RotatingWord } from "./motion/rotating-word";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-gradient-to-b from-accent-soft/50 via-bg to-bg" />
      <AnimatedBlobs />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 pt-16 pb-20 md:pt-24 md:pb-28 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <motion.span
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full bg-white border border-hairline text-xs font-medium text-primary px-3 py-1 shadow-sm"
          >
            <span className="relative flex w-2 h-2">
              <span className="absolute inline-flex h-full w-full rounded-full bg-success/60 animate-ping" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-success" />
            </span>
            Oferta de fundador · comisiones desde $0.99
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.1 }}
            className="mt-5 font-heading font-bold text-4xl sm:text-5xl md:text-6xl text-primary leading-[1.05] tracking-tight"
          >
            Tu dinero ya no
            <br />
            solo{" "}
            <RotatingWord
              words={["llega.", "espera.", "duerme."]}
              className="text-primary"
            />
            <br />
            <span className="text-accent">Ahora crece.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-5 text-lg text-ink-muted max-w-lg"
          >
            Recibe remesas, ahorra en CETES e invierte en el S&P 500 y Bitcoin,
            todo desde una sola app hecha para ti.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.45 }}
            className="mt-8 flex flex-wrap gap-3"
          >
            <StoreButton store="apple" />
            <StoreButton store="google" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.7 }}
            className="mt-4"
          >
            <a
              href="/app"
              className="text-sm text-primary font-medium hover:underline"
            >
              O prueba la demo interactiva en tu navegador →
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="mt-8 flex items-center gap-6 text-xs text-ink-muted"
          >
            <div>
              <p className="font-heading font-semibold text-primary text-2xl tabular">
                +<CountUp to={50000} />
              </p>
              <p>usuarios en lista de espera</p>
            </div>
            <div className="h-10 w-px bg-hairline" />
            <div>
              <p className="font-heading font-semibold text-primary text-2xl tabular">
                <CountUp to={10.4} format={(n) => n.toFixed(1) + "%"} />
              </p>
              <p>rendimiento CETES actual*</p>
            </div>
          </motion.div>
        </div>

        <div className="flex justify-center md:justify-end">
          <PhoneMockup />
        </div>
      </div>
    </section>
  );
}

function AnimatedBlobs() {
  return (
    <div className="absolute inset-0 -z-10 pointer-events-none overflow-hidden">
      <motion.div
        aria-hidden
        className="absolute -top-32 -left-32 w-[420px] h-[420px] rounded-full bg-accent/20 blur-3xl"
        animate={{ x: [0, 30, 0], y: [0, 20, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        aria-hidden
        className="absolute -bottom-40 right-0 w-[500px] h-[500px] rounded-full bg-action/10 blur-3xl"
        animate={{ x: [0, -40, 0], y: [0, -20, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

function StoreButton({ store }: { store: "apple" | "google" }) {
  const isApple = store === "apple";
  return (
    <motion.a
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.97 }}
      href="#descarga"
      className="inline-flex items-center gap-3 rounded-2xl bg-primary text-white px-5 py-3 hover:bg-primary-light transition-colors shadow-md shadow-primary/15"
    >
      <span className="text-2xl leading-none">{isApple ? "" : "▶"}</span>
      <span className="text-left">
        <span className="block text-[10px] uppercase tracking-wider opacity-70">
          {isApple ? "Descárgalo en" : "Consíguelo en"}
        </span>
        <span className="block font-semibold text-sm">
          {isApple ? "App Store" : "Google Play"}
        </span>
      </span>
    </motion.a>
  );
}
