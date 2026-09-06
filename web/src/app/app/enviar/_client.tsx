"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useAppStore } from "@/lib/store";
import { formatMXN, formatMXNCents, formatUSD, formatFX } from "@/lib/format";
import { SlideToConfirm } from "@/components/app/slide-to-confirm";
import { AnimatedCheck } from "@/components/app/animated-check";

const FEE_USD = 0.99;

export default function EnviarClient() {
  const router = useRouter();
  const params = useSearchParams();
  const step = params.get("step") ?? "1";

  const contacts = useAppStore((s) => s.contacts);
  const balance = useAppStore((s) => s.balance);
  const fxRate = useAppStore((s) => s.fxRate);
  const send = useAppStore((s) => s.sendRemittance);

  const [contactId, setContactId] = useState<string | null>(null);
  const [amount, setAmount] = useState<number>(0);
  const [currency, setCurrency] = useState<"MXN" | "USD">("MXN");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const amountMXN = currency === "MXN" ? amount : amount * fxRate;
  const feeMXN = FEE_USD * fxRate;
  const totalMXN = amountMXN + feeMXN;
  const canContinue = amountMXN > 0 && totalMXN <= balance.mxn;

  const contact = useMemo(
    () => contacts.find((c) => c.id === contactId) ?? null,
    [contactId, contacts],
  );

  function goStep(n: 1 | 2 | 3) {
    router.push(`/app/enviar?step=${n}`);
  }

  // Validate step and redirect to step 1 if invalid (side effect must be in useEffect, not render)
  useEffect(() => {
    if (step !== "1" && step !== "2" && step !== "3") {
      router.replace(`/app/enviar?step=1`);
    }
  }, [step, router]);

  async function handleConfirm() {
    if (!contact) return;
    setSending(true);
    await new Promise((r) => setTimeout(r, 800));
    send({ contactId: contact.id, amountMXN, feeMXN });
    setSending(false);
    setDone(true);
  }

  // Step 1: destinatario
  if (step === "1") {
    return (
      <div className="px-5 pt-10 pb-24">
        <Link href="/app/inicio" className="text-sm text-ink-muted">
          ← Volver
        </Link>
        <h1 className="mt-4 font-heading font-bold text-2xl text-primary">
          ¿A quién le envías?
        </h1>
        <ul className="mt-6 space-y-3">
          {contacts.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => {
                  setContactId(c.id);
                  goStep(2);
                }}
                className="w-full flex items-center gap-3 rounded-2xl bg-surface border border-hairline p-3 hover:border-primary/30"
              >
                <div
                  className={`w-11 h-11 rounded-full flex items-center justify-center font-heading font-semibold ${
                    c.tint === "action"
                      ? "bg-action-soft text-action"
                      : c.tint === "accent"
                        ? "bg-accent-soft text-accent"
                        : "bg-primary/10 text-primary"
                  }`}
                >
                  {c.initials}
                </div>
                <div className="text-left">
                  <p className="font-medium text-primary text-sm">{c.name}</p>
                  <p className="text-xs text-ink-muted">{c.city}</p>
                </div>
              </button>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  // Step 2: monto
  if (step === "2" && contact) {
    return (
      <div className="flex flex-col h-full px-5 pt-6 pb-6">
        <div className="flex items-center justify-between">
          <button onClick={() => goStep(1)} className="text-sm text-ink-muted">
            ← Atrás
          </button>
          <p className="text-xs text-ink-muted">Enviar a {contact.name}</p>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center">
          <div className="flex gap-1 rounded-full bg-primary/10 p-1">
            {(["MXN", "USD"] as const).map((c) => (
              <button
                key={c}
                onClick={() => setCurrency(c)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold ${
                  currency === c ? "bg-primary text-white" : "text-primary"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <p className="mt-6 font-heading font-bold text-5xl text-primary tabular">
            {currency === "MXN" ? formatMXN(amount) : formatUSD(amount)}
          </p>
          <p className="mt-1 text-sm text-ink-muted tabular">
            {currency === "MXN"
              ? `≈ ${formatUSD(amount / fxRate)}`
              : `≈ ${formatMXN(amount * fxRate)}`}
          </p>
          <p className="mt-1 text-xs text-ink-muted">FX {formatFX(fxRate)}</p>
        </div>

        <div className="grid grid-cols-3 gap-2 mb-4">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "⌫"].map(
            (k) => (
              <button
                key={k}
                type="button"
                onClick={() => {
                  if (k === "⌫") setAmount((v) => Math.floor(v / 10));
                  else if (k === ".") return; // ignore decimals for demo simplicity
                  else setAmount((v) => v * 10 + Number(k));
                }}
                className="rounded-2xl bg-surface border border-hairline py-3 text-lg font-semibold text-primary hover:bg-primary/5"
              >
                {k}
              </button>
            ),
          )}
        </div>

        <div className="text-xs text-ink-muted mb-3 flex justify-between tabular">
          <span>Comisión: {formatMXNCents(feeMXN)}</span>
          <span>Total: {formatMXNCents(totalMXN)}</span>
        </div>
        <button
          type="button"
          disabled={!canContinue}
          onClick={() => goStep(3)}
          className="rounded-2xl bg-primary text-white font-semibold py-4 disabled:bg-primary/30 disabled:cursor-not-allowed transition"
        >
          Continuar
        </button>
      </div>
    );
  }

  // Step 3: confirmación
  if (step === "3" && contact) {
    if (done) {
      return (
        <div className="flex flex-col h-full items-center justify-center px-6 py-10">
          <AnimatedCheck />
          <h1 className="mt-6 font-heading font-bold text-2xl text-primary text-center">
            ¡Listo! Enviaste {formatMXNCents(amountMXN)}
          </h1>
          <p className="mt-2 text-sm text-ink-muted text-center">
            A {contact.name} en {contact.city}
          </p>
          <div className="mt-8 w-full space-y-2">
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(
                  `Envié ${formatMXNCents(amountMXN)} a ${contact.name} con Cofre.`,
                );
              }}
              className="w-full rounded-2xl border border-hairline text-primary font-semibold py-3"
            >
              Compartir comprobante
            </button>
            <Link
              href="/app/inicio"
              className="block w-full text-center rounded-2xl bg-primary text-white font-semibold py-3"
            >
              Volver al inicio
            </Link>
          </div>
        </div>
      );
    }

    return (
      <div className="flex flex-col h-full px-5 pt-6 pb-6">
        <button onClick={() => goStep(2)} className="text-sm text-ink-muted">
          ← Atrás
        </button>
        <h1 className="mt-4 font-heading font-bold text-2xl text-primary">
          Confirma el envío
        </h1>

        <div className="mt-6 rounded-2xl bg-surface border border-hairline p-5 space-y-3">
          <Row label="A" value={`${contact.name} · ${contact.city}`} />
          <Row label="Envías" value={formatMXNCents(amountMXN)} />
          <Row label="FX" value={formatFX(fxRate)} />
          <Row label="Comisión" value={formatMXNCents(feeMXN)} />
          <div className="border-t border-hairline pt-3">
            <Row label="Total" value={formatMXNCents(totalMXN)} bold />
          </div>
        </div>

        <div className="flex-1" />

        <AnimatePresence>
          {sending ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex items-center justify-center py-6"
            >
              <div className="w-10 h-10 rounded-full border-2 border-action border-t-transparent animate-spin" />
              <span className="ml-3 text-sm text-ink-muted">Enviando...</span>
            </motion.div>
          ) : (
            <SlideToConfirm onConfirm={handleConfirm} />
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Invalid step; effect handles redirect. Return null until redirect completes.
  return null;
}

function Row({
  label,
  value,
  bold,
}: {
  label: string;
  value: string;
  bold?: boolean;
}) {
  return (
    <div className="flex justify-between items-baseline">
      <span className="text-sm text-ink-muted">{label}</span>
      <span
        className={`text-sm tabular ${
          bold
            ? "font-heading font-bold text-primary text-lg"
            : "text-ink"
        }`}
      >
        {value}
      </span>
    </div>
  );
}
