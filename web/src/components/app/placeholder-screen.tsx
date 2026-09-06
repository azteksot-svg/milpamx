"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useAppStore } from "@/lib/store";

type Props = {
  title: string;
  icon: string;
  description: string;
  bullets: string[];
  waitlistKey: "invertir" | "tu";
};

export function PlaceholderScreen({ title, icon, description, bullets, waitlistKey }: Props) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const addToWaitlist = useAppStore((s) => s.addToWaitlist);
  const currentEmail  = useAppStore((s) => s.waitlist[waitlistKey]);

  function submit() {
    if (!email.includes("@")) return;
    addToWaitlist(waitlistKey, email);
    setSubmitted(true);
  }

  return (
    <div className="px-5 pt-10 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="w-16 h-16 rounded-2xl bg-accent-soft text-accent flex items-center justify-center text-3xl">
          {icon}
        </div>
        <h1 className="mt-6 font-heading font-bold text-3xl text-primary tracking-tight">
          {title}
        </h1>
        <p className="mt-2 text-ink-muted">{description}</p>

        <ul className="mt-6 space-y-2">
          {bullets.map((b) => (
            <li key={b} className="flex gap-2 text-sm text-ink">
              <span className="text-accent">✓</span>
              {b}
            </li>
          ))}
        </ul>

        {currentEmail || submitted ? (
          <div className="mt-8 rounded-2xl bg-success/10 border border-success/30 p-4">
            <p className="text-sm font-medium text-success">
              ¡Listo! Te avisamos en {currentEmail ?? email}
            </p>
          </div>
        ) : (
          <div className="mt-8">
            <label htmlFor={`waitlist-email-${waitlistKey}`} className="text-sm font-medium text-ink">
              Avísame cuando esté listo
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id={`waitlist-email-${waitlistKey}`}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="tu@correo.com"
                className="flex-1 rounded-xl border border-hairline bg-surface px-3 py-2 text-sm"
              />
              <button
                type="button"
                onClick={submit}
                className="rounded-xl bg-primary text-white font-semibold px-4 py-2 text-sm"
              >
                Avísame
              </button>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
