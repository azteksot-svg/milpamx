"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useState } from "react";

const STORAGE_KEY = "cofre:intro:v3";
const TOTAL_MS = 2600;

export function Intro() {
  const [visible, setVisible] = useState<boolean | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const seen = sessionStorage.getItem(STORAGE_KEY);
    if (seen) {
      setVisible(false);
      return;
    }
    setVisible(true);
    sessionStorage.setItem(STORAGE_KEY, "1");
    document.body.style.overflow = "hidden";
    const t = setTimeout(() => {
      setVisible(false);
      document.body.style.overflow = "";
    }, reduce ? 900 : TOTAL_MS);
    return () => {
      clearTimeout(t);
      document.body.style.overflow = "";
    };
  }, [reduce]);

  if (visible === null || visible === false) return null;

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[100] pointer-events-none"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Top curtain */}
          <motion.div
            initial={{ y: 0 }}
            animate={{ y: 0 }}
            exit={{ y: "-100%" }}
            transition={{
              duration: 0.9,
              ease: [0.83, 0, 0.17, 1],
            }}
            className="absolute inset-x-0 top-0 h-1/2 bg-primary"
          />
          {/* Bottom curtain */}
          <motion.div
            initial={{ y: 0 }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{
              duration: 0.9,
              ease: [0.83, 0, 0.17, 1],
            }}
            className="absolute inset-x-0 bottom-0 h-1/2 bg-primary"
          />

          {/* Content layer */}
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center"
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Ambient glow */}
            <motion.div
              className="absolute w-[600px] h-[600px] rounded-full blur-3xl"
              style={{
                background:
                  "radial-gradient(closest-side, rgba(217,164,65,0.35), transparent)",
              }}
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            />

            {/* Logo mark */}
            <motion.div
              className="relative"
              initial={{ scale: 0.6, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{
                duration: 0.9,
                delay: 0.15,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <svg
                width="88"
                height="88"
                viewBox="0 0 32 32"
                fill="none"
                aria-hidden
              >
                <rect x="2" y="8" width="28" height="20" rx="4" fill="#FAF8F5" />
                <rect x="2" y="8" width="28" height="6" rx="4" fill="#D9A441" />
                <motion.circle
                  cx="16"
                  cy="20"
                  r="3"
                  fill="#D9A441"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{
                    duration: 0.5,
                    delay: 0.7,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
                <motion.path
                  d="M10 8V6a6 6 0 0 1 12 0v2"
                  stroke="#FAF8F5"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{
                    duration: 0.7,
                    delay: 0.3,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                />
              </svg>
            </motion.div>

            {/* Wordmark with letter stagger */}
            <div className="mt-5 flex overflow-hidden">
              {"Cofre".split("").map((ch, i) => (
                <motion.span
                  key={i}
                  initial={{ y: 40, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{
                    duration: 0.6,
                    delay: 0.55 + i * 0.05,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="font-heading font-bold text-4xl md:text-5xl text-bg tracking-tight"
                >
                  {ch}
                </motion.span>
              ))}
            </div>

            {/* Tagline */}
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.6,
                delay: 1.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-3 text-sm md:text-base text-bg/70 tracking-wide"
            >
              Tu dinero,{" "}
              <span className="text-accent">en un solo lugar.</span>
            </motion.p>

            {/* Progress hairline */}
            <motion.div
              className="mt-8 h-px w-32 bg-bg/20 overflow-hidden relative"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              <motion.div
                className="absolute inset-y-0 left-0 bg-accent"
                initial={{ width: 0 }}
                animate={{ width: "100%" }}
                transition={{
                  duration: (TOTAL_MS - 400) / 1000,
                  delay: 0.4,
                  ease: "linear",
                }}
              />
            </motion.div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
