"use client";

import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useAppStore } from "@/lib/store";

export default function AppLogin() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);

  return (
    <div className="flex flex-col h-full px-6 pt-16 pb-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="flex-1 flex flex-col justify-center"
      >
        <svg width="56" height="56" viewBox="0 0 32 32" fill="none" aria-hidden>
          <rect x="2" y="8" width="28" height="20" rx="4" fill="#1B2A4A" />
          <rect x="2" y="8" width="28" height="6" rx="4" fill="#D9A441" />
          <circle cx="16" cy="20" r="3" fill="#D9A441" />
          <path d="M10 8V6a6 6 0 0 1 12 0v2" stroke="#1B2A4A" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
        <h1 className="mt-6 font-heading font-bold text-3xl text-primary">
          Hola de nuevo.
        </h1>
        <p className="mt-2 text-ink-muted">
          Bienvenida a Cofre, {user.name.split(" ")[0]}.
        </p>
      </motion.div>

      <motion.button
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        onClick={() => router.push("/app/inicio")}
        className="rounded-2xl bg-primary text-white font-semibold py-4 hover:bg-primary-light transition"
      >
        Continuar como {user.name.split(" ")[0]}
      </motion.button>
      <p className="mt-3 text-center text-xs text-ink-muted">
        Demo interactiva · sin cuenta real
      </p>
    </div>
  );
}
