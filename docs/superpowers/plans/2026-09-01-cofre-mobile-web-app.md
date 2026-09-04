# Cofre Mobile Web App v1 — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a mobile-web version of the Cofre app as `/app/*` routes inside the existing Next.js project, deployed to the same Vercel URL, delivering the signature loop *receive remittance → apart 10% in CETES → confirmation*.

**Architecture:** Route-based (one Next.js page per screen) under `src/app/app/*`. Client-side Zustand store persisted to `localStorage`. Server Component layout wraps a client `<AppShell>` that provides the hydration gate, `<PhoneFrame>` (bezel on desktop, passthrough on mobile), and `<TabBar>`. Landing and app share design tokens, motion utils, format helpers, and the CETES simulator component (with a `variant` prop).

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript, Tailwind v4, `motion` (Framer Motion), Zustand + persist middleware, Vitest for unit tests.

**Spec:** [docs/superpowers/specs/2026-09-01-cofre-mobile-web-app-design.md](../specs/2026-09-01-cofre-mobile-web-app-design.md)

## Global Constraints

- **Framework:** Next.js 16.3.4 App Router (already installed).
- **Styling:** Tailwind v4; brand tokens live in [web/src/app/globals.css](../../../web/src/app/globals.css) `@theme` block. Consume tokens (`bg-primary`, `text-accent`, `text-ink-muted`, `border-hairline`) — never raw hex.
- **Language:** All user-facing copy in Spanish (`es-MX`), always tuteo (`tú`), never `usted`.
- **Forbidden word:** never use `banco` in user-facing copy. Use `cuenta digital` or `institución financiera`.
- **Mandatory disclaimer** on any investment/crypto surface: *"Invertir conlleva riesgos, incluyendo la posible pérdida del capital. Rendimientos pasados no garantizan resultados futuros."*
- **Signature moment (non-negotiable):** `/app/recibir` MUST include a prominent card titled `🌱 Aparta el 10% en CETES` with two buttons — primary "Sí, apartar $X" and ghost "Ahora no".
- **CETES tenors** in the app view use real tenors in days: `28 | 91 | 182 | 364`.
- **Landing** view of the CETES simulator keeps months (`3 | 6 | 12 | 24`) for user simplicity — this is a `variant` distinction, not a duplicated component.
- **Palette semantics:** `accent` (#D9A441) for savings/investment surfaces, `action` (#FF6B4A) for remittances/urgent CTAs, `primary` (#1B2A4A) for brand chrome. Do not use them interchangeably.
- **DNERO isolation:** no copying of DNERO's logo, exact type, or brand assets.
- **Fonts:** Poppins (headings) via `font-heading`; Inter (body/numerals) via default sans; use `.tabular` class for money columns.
- **Mock data realism:** MXN in hundreds–thousands, USD in tens–hundreds, plausible Mexican names, no real personal data.
- **No backend, no API routes, no real auth** — all data is in the Zustand store.
- **Deploy:** existing Vercel project `contactomexchange680-3758s-projects/web`. Commands run from `web/`.

---

## File Structure

**New files:**
- `web/vitest.config.ts` — Vitest config
- `web/src/lib/format.ts` — currency/FX formatters
- `web/src/lib/cetes.ts` — pure CETES yield calculation
- `web/src/lib/cetes.test.ts` — unit tests
- `web/src/lib/seed.ts` — initial store state
- `web/src/lib/store.ts` — Zustand store with persist
- `web/src/lib/store.test.ts` — unit tests
- `web/src/components/cetes/simulator.tsx` — shared CETES simulator with `variant` prop
- `web/src/components/app/app-shell.tsx` — client shell (provider + hydration gate + frame + tabs)
- `web/src/components/app/phone-frame.tsx` — responsive phone bezel
- `web/src/components/app/tab-bar.tsx` — 5-tab bottom nav
- `web/src/components/app/app-header.tsx` — per-screen header
- `web/src/components/app/placeholder-screen.tsx` — for Invertir and Tú
- `web/src/components/app/animated-check.tsx` — SVG check for confirmations
- `web/src/components/app/slide-to-confirm.tsx` — slide-to-confirm gesture
- `web/src/app/app/layout.tsx` — Server Component layout with robots meta
- `web/src/app/app/page.tsx` — Login-lite (/app)
- `web/src/app/app/inicio/page.tsx` — Dashboard
- `web/src/app/app/enviar/page.tsx` — Enviar wizard
- `web/src/app/app/recibir/page.tsx` — Signature moment
- `web/src/app/app/remesas/page.tsx` — Historial + quick access
- `web/src/app/app/ahorro/page.tsx` — Ahorro overview
- `web/src/app/app/ahorro/comprar/page.tsx` — Compra CETES (variant="app")
- `web/src/app/app/ahorro/confirmacion/page.tsx` — Post-compra
- `web/src/app/app/invertir/page.tsx` — Placeholder
- `web/src/app/app/tu/page.tsx` — Placeholder + reset

**Modified files:**
- `web/package.json` — new devDeps (`vitest`, `jsdom`, `@vitejs/plugin-react`), new dep (`zustand`)
- `web/src/app/page.tsx` — landing (path update for CETES simulator import)
- `web/src/components/cetes-simulator.tsx` — delete (superseded by `components/cetes/simulator.tsx`)
- `web/src/components/nav.tsx` — add "Prueba la app" CTA
- `web/src/components/hero.tsx` — add "prueba la demo interactiva" secondary link
- `web/src/components/cta-download.tsx` — add "probar demo en el navegador" secondary link

---

## Task 1: Foundation — deps, format & cetes libs with tests

**Files:**
- Modify: `web/package.json` (add `zustand`, `vitest`, `jsdom`, `@vitejs/plugin-react`)
- Create: `web/vitest.config.ts`
- Create: `web/src/lib/format.ts`
- Create: `web/src/lib/cetes.ts`
- Test: `web/src/lib/cetes.test.ts`

**Interfaces:**
- Consumes: (nothing — foundation)
- Produces:
  - `formatMXN(n: number): string` → "$1,234"
  - `formatUSD(n: number): string` → "$1,234.50"
  - `formatFX(rate: number): string` → "17.85 MXN/USD"
  - `estimateCetesGrowth(principal: number, days: number, annualRate: number): { future: number; gain: number }`
  - `CETES_ANNUAL_RATE: number` constant = `0.104`

- [ ] **Step 1: Install dependencies**

Run from `web/`:
```powershell
npm install zustand
npm install -D vitest jsdom @vitejs/plugin-react
```

Expected: no errors, `package.json` updated.

- [ ] **Step 2: Create Vitest config**

Create `web/vitest.config.ts`:
```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: false,
    include: ["src/**/*.test.{ts,tsx}"],
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
});
```

- [ ] **Step 3: Add test script to package.json**

In `web/package.json`, add to `"scripts"`:
```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 4: Create format helpers**

Create `web/src/lib/format.ts`:
```ts
export function formatMXN(n: number): string {
  return n.toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  });
}

export function formatMXNCents(n: number): string {
  return n.toLocaleString("es-MX", {
    style: "currency",
    currency: "MXN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatUSD(n: number): string {
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

export function formatFX(rate: number): string {
  return `${rate.toFixed(2)} MXN/USD`;
}
```

- [ ] **Step 5: Write the failing CETES test**

Create `web/src/lib/cetes.test.ts`:
```ts
import { describe, it, expect } from "vitest";
import { estimateCetesGrowth, CETES_ANNUAL_RATE } from "./cetes";

describe("estimateCetesGrowth", () => {
  it("returns principal unchanged for 0 days", () => {
    const { future, gain } = estimateCetesGrowth(1000, 0, CETES_ANNUAL_RATE);
    expect(future).toBeCloseTo(1000, 2);
    expect(gain).toBeCloseTo(0, 2);
  });

  it("grows by ~10.4% over 365 days at CETES_ANNUAL_RATE", () => {
    const { future, gain } = estimateCetesGrowth(1000, 365, CETES_ANNUAL_RATE);
    expect(future).toBeCloseTo(1104, 0);
    expect(gain).toBeCloseTo(104, 0);
  });

  it("returns 0 future for 0 principal", () => {
    const { future, gain } = estimateCetesGrowth(0, 91, CETES_ANNUAL_RATE);
    expect(future).toBe(0);
    expect(gain).toBe(0);
  });

  it("handles 91-day CETES tenor at 10.4%", () => {
    const { future } = estimateCetesGrowth(10000, 91, CETES_ANNUAL_RATE);
    // (1 + 0.104)^(91/365) ≈ 1.02516 → future ≈ 10251.6
    expect(future).toBeGreaterThan(10240);
    expect(future).toBeLessThan(10265);
  });

  it("scales gain with principal (linear at fixed time)", () => {
    const a = estimateCetesGrowth(1000, 91, CETES_ANNUAL_RATE).gain;
    const b = estimateCetesGrowth(2000, 91, CETES_ANNUAL_RATE).gain;
    expect(b / a).toBeCloseTo(2, 5);
  });
});
```

- [ ] **Step 6: Run tests, verify they fail**

Run: `npm test`
Expected: FAIL with "Cannot find module './cetes'".

- [ ] **Step 7: Implement cetes.ts**

Create `web/src/lib/cetes.ts`:
```ts
export const CETES_ANNUAL_RATE = 0.104;

export type CetesTenor = 28 | 91 | 182 | 364;

export function estimateCetesGrowth(
  principal: number,
  days: number,
  annualRate: number,
): { future: number; gain: number } {
  if (principal === 0) return { future: 0, gain: 0 };
  const years = days / 365;
  const future = principal * Math.pow(1 + annualRate, years);
  return { future, gain: future - principal };
}
```

- [ ] **Step 8: Run tests, verify all pass**

Run: `npm test`
Expected: PASS, 5/5 tests green.

- [ ] **Step 9: Run production build**

Run: `npm run build`
Expected: `✓ Compiled successfully`. New files are lib-only and should not affect build output.

- [ ] **Step 10: Commit**

```powershell
git init  # if not already a git repo — inspect first with: git status
git add web/package.json web/package-lock.json web/vitest.config.ts web/src/lib/
git commit -m "feat(lib): add format helpers and CETES yield calc with tests"
```

If the repo is not under git yet, initialize with `git init` first, then stage and commit. If the user has not asked for git initialization, skip the commit step and note it in the handoff.

---

## Task 2: Extract CETES simulator to shared component

**Files:**
- Create: `web/src/components/cetes/simulator.tsx`
- Modify: `web/src/app/page.tsx` (update import path)
- Delete: `web/src/components/cetes-simulator.tsx`

**Interfaces:**
- Consumes:
  - `estimateCetesGrowth`, `CETES_ANNUAL_RATE`, `CetesTenor` from `@/lib/cetes`
  - `formatMXN` from `@/lib/format`
- Produces:
  - `<CetesSimulator variant="landing" | "app" initialAmount?: number onBuy?: (amount: number, tenor: CetesTenor) => void />`
  - `landing` variant: months selector (3/6/12/24), CTA "Empezar a ahorrar" linking to `#descarga`
  - `app` variant: tenor selector (28/91/182/364 días), CTA "Comprar CETES" invoking `onBuy`

- [ ] **Step 1: Create the shared simulator component**

Create `web/src/components/cetes/simulator.tsx`:
```tsx
"use client";

import { useMemo, useState, useEffect } from "react";
import {
  CETES_ANNUAL_RATE,
  estimateCetesGrowth,
  type CetesTenor,
} from "@/lib/cetes";
import { formatMXN } from "@/lib/format";

type Props = {
  variant?: "landing" | "app";
  initialAmount?: number;
  onBuy?: (amount: number, tenorDays: number) => void;
};

const MONTH_OPTIONS = [3, 6, 12, 24] as const;
const TENOR_OPTIONS: readonly CetesTenor[] = [28, 91, 182, 364] as const;

export function CetesSimulator({
  variant = "landing",
  initialAmount = 5000,
  onBuy,
}: Props) {
  const [amount, setAmount] = useState(initialAmount);
  const [days, setDays] = useState<number>(
    variant === "app" ? 91 : 12 * 30, // 91d for app, 12 months for landing
  );

  useEffect(() => {
    setAmount(initialAmount);
  }, [initialAmount]);

  const { future, gain } = useMemo(
    () => estimateCetesGrowth(amount, days, CETES_ANNUAL_RATE),
    [amount, days],
  );

  const sectionClass =
    variant === "landing"
      ? "py-20 md:py-28 bg-accent-soft/40"
      : "py-6";
  const wrapperClass =
    variant === "landing"
      ? "mx-auto max-w-6xl px-4 sm:px-6 grid md:grid-cols-2 gap-12 items-center"
      : "px-4";

  return (
    <section id={variant === "landing" ? "ahorro" : undefined} className={sectionClass}>
      <div className={wrapperClass}>
        {variant === "landing" && (
          <div>
            <p className="text-sm font-semibold text-accent uppercase tracking-wider">
              Ahorro en CETES
            </p>
            <h2 className="mt-2 font-heading font-bold text-3xl md:text-4xl text-primary tracking-tight">
              ¿Cuánto podrías ahorrar en 12 meses?
            </h2>
            <p className="mt-4 text-lg text-ink-muted">
              Los CETES son bonos del gobierno mexicano. Guarda desde $100 pesos,
              gana intereses todos los días y sácalo cuando quieras.
            </p>
            <p className="mt-6 text-xs text-ink-muted">
              *Tasa referencial estimada del {(CETES_ANNUAL_RATE * 100).toFixed(1)}% anual.
              Invertir conlleva riesgos, incluyendo la posible pérdida del capital.
              Rendimientos pasados no garantizan resultados futuros.
            </p>
          </div>
        )}

        <div className="rounded-3xl bg-surface border border-hairline p-6 md:p-8 shadow-sm">
          <label className="block">
            <span className="text-sm font-medium text-ink">
              {variant === "app" ? "Monto a apartar" : "¿Cuánto quieres apartar?"}
            </span>
            <div className="mt-2 flex items-baseline gap-2">
              <span className="font-heading font-bold text-3xl text-primary tabular">
                {formatMXN(amount)}
              </span>
            </div>
            <input
              type="range"
              min={100}
              max={100000}
              step={100}
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value))}
              className="mt-3 w-full accent-accent"
            />
            <div className="flex justify-between text-xs text-ink-muted mt-1 tabular">
              <span>$100</span>
              <span>$100,000</span>
            </div>
          </label>

          <label className="block mt-6">
            <span className="text-sm font-medium text-ink">Plazo</span>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {variant === "landing"
                ? MONTH_OPTIONS.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setDays(m * 30)}
                      className={`rounded-xl border px-3 py-2 text-sm font-medium transition ${
                        days === m * 30
                          ? "bg-primary text-white border-primary"
                          : "bg-white text-ink border-hairline hover:border-primary"
                      }`}
                    >
                      {m} meses
                    </button>
                  ))
                : TENOR_OPTIONS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setDays(t)}
                      className={`rounded-xl border px-3 py-2 text-sm font-medium transition ${
                        days === t
                          ? "bg-primary text-white border-primary"
                          : "bg-white text-ink border-hairline hover:border-primary"
                      }`}
                    >
                      {t}d
                    </button>
                  ))}
            </div>
          </label>

          <div className="mt-6 rounded-2xl bg-accent-soft p-5">
            <p className="text-xs uppercase tracking-wider text-primary font-semibold">
              Al terminar el plazo tendrías
            </p>
            <p className="mt-1 font-heading font-bold text-4xl text-primary tabular">
              {formatMXN(future)}
            </p>
            <p className="mt-1 text-sm text-success font-medium tabular">
              +{formatMXN(gain)} de rendimiento
            </p>
          </div>

          {variant === "landing" ? (
            <a
              href="#descarga"
              className="mt-6 block w-full text-center rounded-2xl bg-primary text-white font-semibold py-3 hover:bg-primary-light transition"
            >
              Empezar a ahorrar
            </a>
          ) : (
            <button
              type="button"
              onClick={() => onBuy?.(amount, days)}
              className="mt-6 block w-full text-center rounded-2xl bg-primary text-white font-semibold py-3 hover:bg-primary-light transition"
            >
              Comprar CETES
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Update landing page to use the new component path**

Modify `web/src/app/page.tsx`. Change:
```tsx
import { CetesSimulator } from "@/components/cetes-simulator";
```
to:
```tsx
import { CetesSimulator } from "@/components/cetes/simulator";
```

- [ ] **Step 3: Delete the old simulator file**

Delete `web/src/components/cetes-simulator.tsx`.

- [ ] **Step 4: Run build to verify landing still compiles**

Run: `npm run build`
Expected: `✓ Compiled successfully`, no import errors.

- [ ] **Step 5: Manually verify landing in dev**

Run: `npm run dev`, open http://localhost:3000, scroll to CETES section.
Expected: simulator renders identically to before (months selector, "Empezar a ahorrar" button).

- [ ] **Step 6: Commit**

```powershell
git add web/src/components/cetes/ web/src/app/page.tsx
git rm web/src/components/cetes-simulator.tsx
git commit -m "refactor(cetes): extract simulator to shared component with variant prop"
```

---

## Task 3: Zustand store with tests

**Files:**
- Create: `web/src/lib/seed.ts`
- Create: `web/src/lib/store.ts`
- Test: `web/src/lib/store.test.ts`

**Interfaces:**
- Consumes: `CetesTenor` from `@/lib/cetes`
- Produces:
  - `type Contact`, `type Movement`, `type CetesPosition`, `type AppState`
  - `useAppStore` — Zustand hook returning `AppState`
  - Store actions: `sendRemittance`, `receiveRemittance`, `buyCetes`, `addToWaitlist`, `reset`
  - `SEED_STATE: Omit<AppState, "sendRemittance" | ...actions>` from `seed.ts`

- [ ] **Step 1: Create seed.ts**

Create `web/src/lib/seed.ts`:
```ts
import type { CetesTenor } from "./cetes";

export type Contact = {
  id: string;
  name: string;
  city: string;
  initials: string;
  tint: "action" | "accent" | "primary";
};

export type Movement = {
  id: string;
  type: "remittance_sent" | "remittance_received" | "cetes_buy" | "cetes_interest";
  amount: number; // signed: negative = outflow
  currency: "MXN" | "USD";
  counterparty: string;
  timestamp: number;
};

export type CetesPosition = {
  id: string;
  principal: number;
  tenor: CetesTenor;
  purchasedAt: number;
  maturityAt: number;
  estimatedYield: number;
};

const now = () => Date.now();
const daysAgo = (n: number) => now() - n * 24 * 60 * 60 * 1000;

export const SEED = {
  user: {
    name: "Ana Martínez",
    initials: "AM",
    city: "Guadalajara, JAL",
  },
  balance: { mxn: 12480.5, usd: 0 },
  contacts: [
    { id: "c1", name: "Mamá",    city: "Guadalajara, JAL", initials: "MG", tint: "action"  },
    { id: "c2", name: "Hermana", city: "Ciudad de México", initials: "HG", tint: "accent"  },
    { id: "c3", name: "Primo",   city: "Monterrey, NL",    initials: "PG", tint: "primary" },
  ] satisfies Contact[],
  movements: [
    { id: "m1", type: "remittance_received", amount:  4200, currency: "MXN", counterparty: "Carlos",    timestamp: daysAgo(1) },
    { id: "m2", type: "cetes_buy",           amount: -1000, currency: "MXN", counterparty: "CETES 91d", timestamp: daysAgo(3) },
    { id: "m3", type: "cetes_interest",      amount:    12, currency: "MXN", counterparty: "CETES 91d", timestamp: daysAgo(1) },
  ] satisfies Movement[],
  cetesPositions: [] as CetesPosition[],
  fxRate: 17.85,
  lastReceivedAt: undefined as number | undefined,
  waitlist: {} as { invertir?: string; tu?: string },
};
```

- [ ] **Step 2: Write the failing store test**

Create `web/src/lib/store.test.ts`:
```ts
import { beforeEach, describe, it, expect } from "vitest";
import { useAppStore } from "./store";

const getState = () => useAppStore.getState();
const resetStore = () => getState().reset();

describe("useAppStore", () => {
  beforeEach(() => {
    resetStore();
  });

  it("seeds with Ana Martínez and $12,480.50 MXN", () => {
    const s = getState();
    expect(s.user.name).toBe("Ana Martínez");
    expect(s.balance.mxn).toBeCloseTo(12480.5, 2);
  });

  it("sendRemittance subtracts total from balance and prepends a movement", () => {
    const before = getState();
    const beforeBalance = before.balance.mxn;
    const beforeCount = before.movements.length;

    const mv = getState().sendRemittance({
      contactId: "c1",
      amountMXN: 500,
      feeMXN: 0.99 * 17.85, // fee in MXN
    });

    const after = getState();
    expect(after.balance.mxn).toBeCloseTo(beforeBalance - 500 - 0.99 * 17.85, 2);
    expect(after.movements.length).toBe(beforeCount + 1);
    expect(after.movements[0].id).toBe(mv.id);
    expect(after.movements[0].type).toBe("remittance_sent");
    expect(after.movements[0].amount).toBeLessThan(0);
  });

  it("receiveRemittance adds default 4200 MXN and sets lastReceivedAt", () => {
    const before = getState();
    const mv = getState().receiveRemittance();
    const after = getState();
    expect(after.balance.mxn).toBeCloseTo(before.balance.mxn + 4200, 2);
    expect(after.movements[0].id).toBe(mv.id);
    expect(after.movements[0].type).toBe("remittance_received");
    expect(after.lastReceivedAt).toBeTypeOf("number");
  });

  it("buyCetes creates a position, subtracts principal, records movement", () => {
    const before = getState();
    const pos = getState().buyCetes(420, 91);
    const after = getState();
    expect(after.balance.mxn).toBeCloseTo(before.balance.mxn - 420, 2);
    expect(after.cetesPositions).toHaveLength(1);
    expect(after.cetesPositions[0].id).toBe(pos.id);
    expect(after.cetesPositions[0].tenor).toBe(91);
    expect(after.movements[0].type).toBe("cetes_buy");
    expect(after.movements[0].counterparty).toBe("CETES 91d");
  });

  it("reset returns state to seed", () => {
    getState().sendRemittance({ contactId: "c1", amountMXN: 100, feeMXN: 0 });
    getState().buyCetes(200, 91);
    getState().reset();
    const s = getState();
    expect(s.balance.mxn).toBeCloseTo(12480.5, 2);
    expect(s.cetesPositions).toHaveLength(0);
    expect(s.movements.length).toBe(3); // seed length
  });
});
```

- [ ] **Step 3: Run test, verify it fails**

Run: `npm test -- store`
Expected: FAIL with "Cannot find module './store'".

- [ ] **Step 4: Implement store.ts**

Create `web/src/lib/store.ts`:
```ts
import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  SEED,
  type Contact,
  type Movement,
  type CetesPosition,
} from "./seed";
import { estimateCetesGrowth, CETES_ANNUAL_RATE, type CetesTenor } from "./cetes";

type SendInput = { contactId: string; amountMXN: number; feeMXN: number };

type AppState = {
  user: typeof SEED.user;
  balance: { mxn: number; usd: number };
  contacts: Contact[];
  movements: Movement[];
  cetesPositions: CetesPosition[];
  fxRate: number;
  lastReceivedAt?: number;
  waitlist: { invertir?: string; tu?: string };

  sendRemittance: (input: SendInput) => Movement;
  receiveRemittance: (amount?: number) => Movement;
  buyCetes: (amount: number, tenor: CetesTenor) => CetesPosition;
  addToWaitlist: (surface: "invertir" | "tu", email: string) => void;
  reset: () => void;
};

const uid = () => Math.random().toString(36).slice(2, 10);

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...SEED,

      sendRemittance: ({ contactId, amountMXN, feeMXN }) => {
        const contact = get().contacts.find((c) => c.id === contactId);
        const mv: Movement = {
          id: uid(),
          type: "remittance_sent",
          amount: -(amountMXN + feeMXN),
          currency: "MXN",
          counterparty: contact?.name ?? "Destinatario",
          timestamp: Date.now(),
        };
        set((s) => ({
          balance: { ...s.balance, mxn: s.balance.mxn - amountMXN - feeMXN },
          movements: [mv, ...s.movements],
        }));
        return mv;
      },

      receiveRemittance: (amount = 4200) => {
        const mv: Movement = {
          id: uid(),
          type: "remittance_received",
          amount,
          currency: "MXN",
          counterparty: "Carlos",
          timestamp: Date.now(),
        };
        set((s) => ({
          balance: { ...s.balance, mxn: s.balance.mxn + amount },
          movements: [mv, ...s.movements],
          lastReceivedAt: Date.now(),
        }));
        return mv;
      },

      buyCetes: (amount, tenor) => {
        const purchasedAt = Date.now();
        const maturityAt = purchasedAt + tenor * 24 * 60 * 60 * 1000;
        const { gain } = estimateCetesGrowth(amount, tenor, CETES_ANNUAL_RATE);
        const pos: CetesPosition = {
          id: uid(),
          principal: amount,
          tenor,
          purchasedAt,
          maturityAt,
          estimatedYield: gain,
        };
        const mv: Movement = {
          id: uid(),
          type: "cetes_buy",
          amount: -amount,
          currency: "MXN",
          counterparty: `CETES ${tenor}d`,
          timestamp: purchasedAt,
        };
        set((s) => ({
          balance: { ...s.balance, mxn: s.balance.mxn - amount },
          cetesPositions: [pos, ...s.cetesPositions],
          movements: [mv, ...s.movements],
        }));
        return pos;
      },

      addToWaitlist: (surface, email) => {
        set((s) => ({ waitlist: { ...s.waitlist, [surface]: email } }));
      },

      reset: () => {
        set(() => ({ ...SEED }));
      },
    }),
    {
      name: "cofre:app:v1",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
```

- [ ] **Step 5: Run tests, verify all pass**

Run: `npm test`
Expected: all tests pass (cetes + store).

- [ ] **Step 6: Commit**

```powershell
git add web/src/lib/seed.ts web/src/lib/store.ts web/src/lib/store.test.ts
git commit -m "feat(store): Zustand store with persist middleware and action tests"
```

---

## Task 4: AppShell + PhoneFrame + login-lite `/app` page

**Files:**
- Create: `web/src/components/app/phone-frame.tsx`
- Create: `web/src/components/app/app-shell.tsx`
- Create: `web/src/app/app/layout.tsx`
- Create: `web/src/app/app/page.tsx`

**Interfaces:**
- Consumes: `useAppStore` from `@/lib/store`
- Produces:
  - `<PhoneFrame>{children}</PhoneFrame>` — renders bezel + notch on `≥md`, passthrough on `<md`
  - `<AppShell>{children}</AppShell>` — client wrapper: hydration gate + PhoneFrame + (later) TabBar
  - Route `/app` renders login-lite "Continuar como Ana Martínez"

- [ ] **Step 1: Create PhoneFrame**

Create `web/src/components/app/phone-frame.tsx`:
```tsx
"use client";

import type { ReactNode } from "react";

export function PhoneFrame({ children }: { children: ReactNode }) {
  return (
    <>
      {/* Mobile (<md): passthrough, no chrome */}
      <div className="md:hidden min-h-screen flex flex-col">{children}</div>

      {/* Desktop (≥md): centered phone bezel */}
      <div className="hidden md:flex min-h-screen items-center justify-center py-10 relative overflow-hidden">
        {/* Ambient background matches hero */}
        <div
          aria-hidden
          className="absolute -top-32 -left-32 w-[420px] h-[420px] rounded-full bg-accent/20 blur-3xl -z-10"
        />
        <div
          aria-hidden
          className="absolute -bottom-40 right-0 w-[500px] h-[500px] rounded-full bg-action/10 blur-3xl -z-10"
        />

        <div className="relative w-[390px] h-[844px] rounded-[44px] bg-primary p-3 shadow-2xl shadow-primary/25">
          <div className="absolute top-3 left-1/2 -translate-x-1/2 w-28 h-6 bg-primary rounded-b-2xl z-10" />
          <div className="w-full h-full rounded-[36px] bg-bg overflow-y-auto relative">
            {children}
          </div>
        </div>
      </div>
    </>
  );
}
```

- [ ] **Step 2: Create AppShell**

Create `web/src/components/app/app-shell.tsx`:
```tsx
"use client";

import { useEffect, useState, type ReactNode } from "react";
import { PhoneFrame } from "./phone-frame";
import { useAppStore } from "@/lib/store";

export function AppShell({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Wait for zustand persist rehydration
    const unsub = useAppStore.persist.onFinishHydration(() => setHydrated(true));
    if (useAppStore.persist.hasHydrated()) setHydrated(true);
    return unsub;
  }, []);

  return (
    <PhoneFrame>
      {hydrated ? (
        children
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <div className="w-10 h-10 rounded-full border-2 border-accent border-t-transparent animate-spin" />
        </div>
      )}
    </PhoneFrame>
  );
}
```

- [ ] **Step 3: Create /app layout (Server Component)**

Create `web/src/app/app/layout.tsx`:
```tsx
import type { Metadata } from "next";
import { AppShell } from "@/components/app/app-shell";

export const metadata: Metadata = {
  title: "Cofre · App",
  robots: { index: false, follow: false },
};

export default function AppLayout({ children }: LayoutProps<"/app">) {
  return <AppShell>{children}</AppShell>;
}
```

- [ ] **Step 4: Create /app login-lite page**

Create `web/src/app/app/page.tsx`:
```tsx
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
```

- [ ] **Step 5: Manual verification**

Run: `npm run dev`, open http://localhost:3000/app.
Expected on desktop: phone bezel with notch, dashboard-sized "Hola de nuevo" screen inside, "Continuar como Ana" button.
Expected on narrow viewport (<768px): full-screen, no bezel.
Clicking "Continuar" → navigates to `/app/inicio` (will 404 — that's fine, next task).

- [ ] **Step 6: Run build**

Run: `npm run build`
Expected: build passes, `/app` shows in the routes list as `○ /app`.

- [ ] **Step 7: Commit**

```powershell
git add web/src/components/app/ web/src/app/app/
git commit -m "feat(app): AppShell + PhoneFrame + login-lite screen"
```

---

## Task 5: Dashboard `/app/inicio`

**Files:**
- Create: `web/src/app/app/inicio/page.tsx`

**Interfaces:**
- Consumes: `useAppStore`, `formatMXN`, `formatMXNCents`
- Produces: Dashboard route `/app/inicio` with saldo, 4 quick actions, movements list, "Simular remesa recibida" button

- [ ] **Step 1: Create dashboard page**

Create `web/src/app/app/inicio/page.tsx`:
```tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { useAppStore } from "@/lib/store";
import { formatMXN, formatMXNCents } from "@/lib/format";

const QUICK_ACTIONS = [
  { label: "Enviar",   icon: "↗", href: "/app/enviar",           tint: "bg-action-soft text-action" },
  { label: "Recibir",  icon: "↙", href: "/app/inicio?simular=1", tint: "bg-action-soft text-action" },
  { label: "Ahorrar",  icon: "◈", href: "/app/ahorro",           tint: "bg-accent-soft text-accent" },
  { label: "Invertir", icon: "▲", href: "/app/invertir",         tint: "bg-accent-soft text-accent" },
];

function movementIcon(type: string) {
  if (type === "remittance_received") return "↙";
  if (type === "remittance_sent")     return "↗";
  if (type === "cetes_buy")           return "◈";
  return "＋";
}

export default function Inicio() {
  const router = useRouter();
  const user           = useAppStore((s) => s.user);
  const balance        = useAppStore((s) => s.balance);
  const movements      = useAppStore((s) => s.movements.slice(0, 5));
  const lastReceivedAt = useAppStore((s) => s.lastReceivedAt);
  const receive        = useAppStore((s) => s.receiveRemittance);

  const canSimulate =
    !lastReceivedAt || Date.now() - lastReceivedAt > 30 * 60 * 1000;

  function handleSimulate() {
    if (!canSimulate) return;
    receive();
    setTimeout(() => router.push("/app/recibir"), 400);
  }

  return (
    <div className="px-5 pt-10 pb-24">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-ink-muted">Hola, {user.name.split(" ")[0]} 👋</p>
          <p className="text-xs text-ink-muted mt-0.5">{user.city}</p>
        </div>
        <Link
          href="/app/tu"
          className="w-10 h-10 rounded-full bg-primary/10 text-primary font-heading font-semibold flex items-center justify-center"
        >
          {user.initials}
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mt-6 rounded-3xl bg-primary text-white p-5 shadow-lg shadow-primary/20"
      >
        <p className="text-xs text-white/60 uppercase tracking-wider">Saldo total</p>
        <p className="mt-1 font-heading font-bold text-3xl tabular">
          {formatMXNCents(balance.mxn)}
        </p>
        <p className="text-xs text-white/50 mt-1">MXN</p>
      </motion.div>

      <div className="mt-6 grid grid-cols-4 gap-2">
        {QUICK_ACTIONS.map((a) => (
          <Link
            key={a.label}
            href={a.href}
            onClick={a.label === "Recibir" ? (e) => { e.preventDefault(); handleSimulate(); } : undefined}
            className="flex flex-col items-center gap-2"
          >
            <div className={`w-14 h-14 rounded-2xl ${a.tint} flex items-center justify-center text-xl font-bold`}>
              {a.icon}
            </div>
            <span className="text-xs text-ink">{a.label}</span>
          </Link>
        ))}
      </div>

      {canSimulate && (
        <button
          type="button"
          onClick={handleSimulate}
          className="mt-6 w-full rounded-2xl bg-accent-soft border border-accent/30 text-primary text-sm font-medium py-3 hover:bg-accent-soft/70 transition"
        >
          🎬 Simular remesa recibida (demo)
        </button>
      )}

      <div className="mt-8">
        <p className="text-xs text-ink-muted uppercase tracking-wider font-semibold">
          Movimientos recientes
        </p>
        <ul className="mt-3 space-y-2">
          {movements.map((mv) => (
            <li key={mv.id} className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${
                  mv.amount >= 0 ? "bg-success/10 text-success" : "bg-primary/10 text-primary"
                }`}>
                  {movementIcon(mv.type)}
                </div>
                <div>
                  <p className="text-sm font-medium text-ink">{mv.counterparty}</p>
                  <p className="text-xs text-ink-muted">
                    {new Date(mv.timestamp).toLocaleDateString("es-MX", {
                      day: "numeric", month: "short",
                    })}
                  </p>
                </div>
              </div>
              <p className={`text-sm tabular font-semibold ${
                mv.amount >= 0 ? "text-success" : "text-ink"
              }`}>
                {mv.amount >= 0 ? "+" : ""}
                {formatMXN(mv.amount)}
              </p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Manual verification**

Run: `npm run dev`, navigate `/app` → tap "Continuar" → `/app/inicio`.
Expected:
- Saldo `$12,480.50`
- 4 quick actions
- 3 movements from seed
- "Simular remesa recibida" button visible
- Tap simular → balance jumps to `$16,680.50`, movement added, redirect to `/app/recibir` (404 for now — next tasks)
- Refresh browser → state persists

- [ ] **Step 3: Commit**

```powershell
git add web/src/app/app/inicio/
git commit -m "feat(app): dashboard screen with balance, actions, movements"
```

---

## Task 6: TabBar, placeholders, and route completion

**Files:**
- Create: `web/src/components/app/tab-bar.tsx`
- Create: `web/src/components/app/placeholder-screen.tsx`
- Create: `web/src/app/app/invertir/page.tsx`
- Create: `web/src/app/app/tu/page.tsx`
- Modify: `web/src/components/app/app-shell.tsx` (integrate TabBar)

**Interfaces:**
- Consumes: `useAppStore`, `usePathname`
- Produces:
  - `<TabBar />` — 5 tabs, hides on `/app` and on non-first steps of `/app/enviar` (detected via search params `?step`)
  - `<PlaceholderScreen title icon bullets waitlistKey />`

- [ ] **Step 1: Create TabBar**

Create `web/src/components/app/tab-bar.tsx`:
```tsx
"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const TABS = [
  { key: "inicio",   label: "Inicio",   icon: "◉", href: "/app/inicio"   },
  { key: "remesas",  label: "Remesas",  icon: "↔", href: "/app/remesas"  },
  { key: "ahorro",   label: "Ahorro",   icon: "◈", href: "/app/ahorro"   },
  { key: "invertir", label: "Invertir", icon: "▲", href: "/app/invertir" },
  { key: "tu",       label: "Tú",       icon: "☺", href: "/app/tu"       },
];

export function TabBar() {
  const pathname = usePathname();
  const params = useSearchParams();

  // Hide on login and on advanced enviar steps
  if (pathname === "/app") return null;
  if (pathname === "/app/enviar" && (params.get("step") === "2" || params.get("step") === "3")) return null;

  return (
    <nav className="absolute bottom-0 inset-x-0 bg-surface/95 backdrop-blur border-t border-hairline">
      <ul className="grid grid-cols-5">
        {TABS.map((t) => {
          const active = pathname.startsWith(t.href);
          return (
            <li key={t.key}>
              <Link
                href={t.href}
                className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium ${
                  active ? "text-primary" : "text-ink-muted"
                }`}
              >
                <span className={`text-lg ${active ? "text-primary" : "text-ink-muted"}`}>
                  {t.icon}
                </span>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
```

- [ ] **Step 2: Wire TabBar into AppShell**

Modify `web/src/components/app/app-shell.tsx`. Add import and integrate:
```tsx
"use client";

import { useEffect, useState, type ReactNode } from "react";
import { PhoneFrame } from "./phone-frame";
import { TabBar } from "./tab-bar";
import { useAppStore } from "@/lib/store";

export function AppShell({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const unsub = useAppStore.persist.onFinishHydration(() => setHydrated(true));
    if (useAppStore.persist.hasHydrated()) setHydrated(true);
    return unsub;
  }, []);

  return (
    <PhoneFrame>
      {hydrated ? (
        <>
          {children}
          <TabBar />
        </>
      ) : (
        <div className="w-full h-full flex items-center justify-center">
          <div className="w-10 h-10 rounded-full border-2 border-accent border-t-transparent animate-spin" />
        </div>
      )}
    </PhoneFrame>
  );
}
```

- [ ] **Step 3: Create PlaceholderScreen**

Create `web/src/components/app/placeholder-screen.tsx`:
```tsx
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
            <label className="text-sm font-medium text-ink">
              Avísame cuando esté listo
            </label>
            <div className="mt-2 flex gap-2">
              <input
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
```

- [ ] **Step 4: Create Invertir placeholder**

Create `web/src/app/app/invertir/page.tsx`:
```tsx
import { PlaceholderScreen } from "@/components/app/placeholder-screen";

export default function Invertir() {
  return (
    <>
      <PlaceholderScreen
        title="Invertir · próximamente"
        icon="▲"
        description="Compra fracciones del S&P 500 y Bitcoin desde tu celular, sin comisiones ocultas."
        bullets={[
          "S&P 500 y ETFs en dólares desde $100",
          "Bitcoin al momento con precios claros",
          "Portafolio consolidado en un vistazo",
        ]}
        waitlistKey="invertir"
      />
      <p className="px-5 pb-24 text-[10px] text-ink-muted">
        Invertir conlleva riesgos, incluyendo la posible pérdida del capital.
        Rendimientos pasados no garantizan resultados futuros.
      </p>
    </>
  );
}
```

- [ ] **Step 5: Create Tú placeholder with reset**

Create `web/src/app/app/tu/page.tsx`:
```tsx
"use client";

import { PlaceholderScreen } from "@/components/app/placeholder-screen";
import { useAppStore } from "@/lib/store";
import { useRouter } from "next/navigation";

export default function Tu() {
  const reset = useAppStore((s) => s.reset);
  const router = useRouter();

  return (
    <>
      <PlaceholderScreen
        title="Tu perfil · próximamente"
        icon="☺"
        description="Tarjeta, referidos, educación financiera y ajustes. En construcción."
        bullets={[
          "Tarjeta física y virtual",
          "Programa de referidos",
          "Micro-lecciones financieras",
          "Seguridad y notificaciones",
        ]}
        waitlistKey="tu"
      />
      <div className="px-5 pb-24">
        <button
          type="button"
          onClick={() => {
            reset();
            router.push("/app");
          }}
          className="w-full rounded-2xl border border-danger/40 text-danger font-medium py-3 hover:bg-danger/5 transition"
        >
          Reiniciar demo
        </button>
        <p className="mt-2 text-[10px] text-ink-muted text-center">
          Borra saldo, movimientos y posiciones. Vuelve al estado inicial.
        </p>
      </div>
    </>
  );
}
```

- [ ] **Step 6: Manual verification**

Run: `npm run dev`, visit `/app/inicio`.
Expected:
- Tab bar visible at bottom with 5 tabs
- Tap `Invertir` → placeholder with 3 bullets + waitlist input
- Enter email, tap Avísame → confirmation shown
- Tap `Tú` → placeholder + Reiniciar demo button
- Tap Reiniciar → returns to `/app` and store is reset (verify by returning to `/app/inicio` — saldo back to $12,480.50)
- Tab bar hidden on `/app` login page

- [ ] **Step 7: Commit**

```powershell
git add web/src/components/app/tab-bar.tsx web/src/components/app/placeholder-screen.tsx web/src/components/app/app-shell.tsx web/src/app/app/invertir/ web/src/app/app/tu/
git commit -m "feat(app): tab bar + placeholder screens for Invertir and Tú"
```

---

## Task 7: Enviar wizard `/app/enviar` (3 steps + success)

**Files:**
- Create: `web/src/components/app/slide-to-confirm.tsx`
- Create: `web/src/components/app/animated-check.tsx`
- Create: `web/src/app/app/enviar/page.tsx`

**Interfaces:**
- Consumes: `useAppStore`, `formatMXN`, `formatMXNCents`, `formatUSD`, `formatFX`
- Produces:
  - `<SlideToConfirm onConfirm />` — draggable knob, fires `onConfirm` when dragged >80% of width
  - `<AnimatedCheck />` — SVG check that draws itself on mount
  - Route `/app/enviar?step=1|2|3|done` with wizard flow

- [ ] **Step 1: Create SlideToConfirm**

Create `web/src/components/app/slide-to-confirm.tsx`:
```tsx
"use client";

import { motion, useMotionValue, useTransform } from "motion/react";
import { useRef, useState } from "react";

type Props = {
  onConfirm: () => void;
  label?: string;
  confirmedLabel?: string;
};

export function SlideToConfirm({
  onConfirm,
  label = "Desliza para confirmar",
  confirmedLabel = "¡Enviado!",
}: Props) {
  const trackRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [confirmed, setConfirmed] = useState(false);
  const [maxX, setMaxX] = useState(0);
  const bgOpacity = useTransform(x, [0, Math.max(maxX, 1)], [0, 1]);

  function onDragEnd() {
    if (x.get() > maxX * 0.8) {
      setConfirmed(true);
      if (navigator.vibrate) navigator.vibrate(15);
      onConfirm();
    } else {
      x.set(0);
    }
  }

  return (
    <div
      ref={(el) => {
        trackRef.current = el;
        if (el) setMaxX(el.clientWidth - 64);
      }}
      className="relative h-16 rounded-full bg-primary/10 overflow-hidden"
    >
      <motion.div
        aria-hidden
        style={{ opacity: bgOpacity }}
        className="absolute inset-0 bg-accent"
      />
      <span className="absolute inset-0 flex items-center justify-center text-sm font-semibold text-primary select-none pointer-events-none">
        {confirmed ? confirmedLabel : label}
      </span>
      <motion.div
        drag={confirmed ? false : "x"}
        dragConstraints={{ left: 0, right: maxX }}
        dragElastic={0}
        dragMomentum={false}
        style={{ x }}
        onDragEnd={onDragEnd}
        className="absolute top-1 left-1 w-14 h-14 rounded-full bg-primary text-white flex items-center justify-center text-xl cursor-grab active:cursor-grabbing"
      >
        →
      </motion.div>
    </div>
  );
}
```

- [ ] **Step 2: Create AnimatedCheck**

Create `web/src/components/app/animated-check.tsx`:
```tsx
"use client";

import { motion } from "motion/react";

export function AnimatedCheck({ size = 88 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 88 88" fill="none" aria-hidden>
      <motion.circle
        cx="44"
        cy="44"
        r="40"
        stroke="#1E9E6B"
        strokeWidth="4"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.path
        d="M28 46 L40 58 L62 34"
        stroke="#1E9E6B"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.5, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
      />
    </svg>
  );
}
```

- [ ] **Step 3: Create Enviar wizard page**

Create `web/src/app/app/enviar/page.tsx`:
```tsx
"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useAppStore } from "@/lib/store";
import { formatMXN, formatMXNCents, formatUSD, formatFX } from "@/lib/format";
import { SlideToConfirm } from "@/components/app/slide-to-confirm";
import { AnimatedCheck } from "@/components/app/animated-check";

const FEE_USD = 0.99;

export default function Enviar() {
  const router = useRouter();
  const params = useSearchParams();
  const step = params.get("step") ?? "1";

  const contacts = useAppStore((s) => s.contacts);
  const balance  = useAppStore((s) => s.balance);
  const fxRate   = useAppStore((s) => s.fxRate);
  const send     = useAppStore((s) => s.sendRemittance);

  const [contactId, setContactId] = useState<string | null>(null);
  const [amount, setAmount]       = useState<number>(0);
  const [currency, setCurrency]   = useState<"MXN" | "USD">("MXN");
  const [sending, setSending]     = useState(false);
  const [done, setDone]           = useState(false);

  const amountMXN = currency === "MXN" ? amount : amount * fxRate;
  const feeMXN    = FEE_USD * fxRate;
  const totalMXN  = amountMXN + feeMXN;
  const canContinue = amountMXN > 0 && totalMXN <= balance.mxn;

  const contact = useMemo(
    () => contacts.find((c) => c.id === contactId) ?? null,
    [contactId, contacts],
  );

  function goStep(n: 1 | 2 | 3) {
    router.push(`/app/enviar?step=${n}`);
  }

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
        <Link href="/app/inicio" className="text-sm text-ink-muted">← Volver</Link>
        <h1 className="mt-4 font-heading font-bold text-2xl text-primary">
          ¿A quién le envías?
        </h1>
        <ul className="mt-6 space-y-3">
          {contacts.map((c) => (
            <li key={c.id}>
              <button
                type="button"
                onClick={() => { setContactId(c.id); goStep(2); }}
                className="w-full flex items-center gap-3 rounded-2xl bg-surface border border-hairline p-3 hover:border-primary/30"
              >
                <div className={`w-11 h-11 rounded-full flex items-center justify-center font-heading font-semibold ${
                  c.tint === "action" ? "bg-action-soft text-action" :
                  c.tint === "accent" ? "bg-accent-soft text-accent" :
                                        "bg-primary/10 text-primary"
                }`}>{c.initials}</div>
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
          <button onClick={() => goStep(1)} className="text-sm text-ink-muted">← Atrás</button>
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
              >{c}</button>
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
          {["1","2","3","4","5","6","7","8","9",".","0","⌫"].map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                if (k === "⌫") setAmount((v) => Math.floor(v / 10));
                else if (k === ".") return; // ignore decimals for demo simplicity
                else setAmount((v) => v * 10 + Number(k));
              }}
              className="rounded-2xl bg-surface border border-hairline py-3 text-lg font-semibold text-primary hover:bg-primary/5"
            >{k}</button>
          ))}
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
        <button onClick={() => goStep(2)} className="text-sm text-ink-muted">← Atrás</button>
        <h1 className="mt-4 font-heading font-bold text-2xl text-primary">Confirma el envío</h1>

        <div className="mt-6 rounded-2xl bg-surface border border-hairline p-5 space-y-3">
          <Row label="A"        value={`${contact.name} · ${contact.city}`} />
          <Row label="Envías"   value={formatMXNCents(amountMXN)} />
          <Row label="FX"       value={formatFX(fxRate)} />
          <Row label="Comisión" value={formatMXNCents(feeMXN)} />
          <div className="border-t border-hairline pt-3">
            <Row label="Total"   value={formatMXNCents(totalMXN)} bold />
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
              <div className="w-10 h-10 rounded-full border-2 border-accent border-t-transparent animate-spin" />
              <span className="ml-3 text-sm text-ink-muted">Enviando...</span>
            </motion.div>
          ) : (
            <SlideToConfirm onConfirm={handleConfirm} />
          )}
        </AnimatePresence>
      </div>
    );
  }

  // Fallback: reset to step 1
  goStep(1);
  return null;
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex justify-between items-baseline">
      <span className="text-sm text-ink-muted">{label}</span>
      <span className={`text-sm tabular ${bold ? "font-heading font-bold text-primary text-lg" : "text-ink"}`}>
        {value}
      </span>
    </div>
  );
}
```

- [ ] **Step 4: Manual verification**

Run: `npm run dev`, `/app/inicio` → tap Enviar.
Expected:
- Step 1: 3 contacts shown, tap one → step 2
- Step 2: keypad works, MXN/USD toggle converts, Continuar disabled if 0 or > balance
- Step 3: summary, drag slide-to-confirm → "Enviando..." 800ms → success screen with animated check
- Balance in `/app/inicio` reduced by (amount + fee)
- Tab bar hidden in steps 2 and 3

- [ ] **Step 5: Commit**

```powershell
git add web/src/components/app/slide-to-confirm.tsx web/src/components/app/animated-check.tsx web/src/app/app/enviar/
git commit -m "feat(app): Enviar wizard with slide-to-confirm and animated success"
```

---

## Task 8: Recibir screen (signature moment) `/app/recibir`

**Files:**
- Create: `web/src/app/app/recibir/page.tsx`

**Interfaces:**
- Consumes: `useAppStore`, `formatMXN`, `estimateCetesGrowth`, `CETES_ANNUAL_RATE`
- Produces: `/app/recibir` with received card + mandatory CETES upsell

- [ ] **Step 1: Create recibir page**

Create `web/src/app/app/recibir/page.tsx`:
```tsx
"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "motion/react";
import { useAppStore } from "@/lib/store";
import { formatMXN } from "@/lib/format";
import { estimateCetesGrowth, CETES_ANNUAL_RATE } from "@/lib/cetes";

export default function Recibir() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const lastReceived = useAppStore((s) =>
    s.movements.find((m) => m.type === "remittance_received"),
  );

  const received = lastReceived?.amount ?? 4200;
  const tenPct = Math.round(received * 0.1);
  const { future } = estimateCetesGrowth(tenPct, 365, CETES_ANNUAL_RATE);

  return (
    <div className="px-5 pt-10 pb-24 relative overflow-hidden">
      {!reduce && (
        <motion.div
          aria-hidden
          className="absolute -top-8 left-1/2 -translate-x-1/2 text-3xl select-none"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: [0, 1, 0], y: [-20, 40, 80] }}
          transition={{ duration: 1.4, ease: "easeOut" }}
        >
          🎉
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="rounded-3xl bg-action text-white p-6 text-center"
      >
        <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center mx-auto text-2xl">
          ↙
        </div>
        <p className="mt-4 text-sm text-white/70 uppercase tracking-wider font-semibold">
          Dinero recibido
        </p>
        <p className="mt-1 font-heading font-bold text-4xl tabular">
          {formatMXN(received)}
        </p>
        <p className="mt-1 text-sm text-white/80">
          De: {lastReceived?.counterparty ?? "Carlos"}
        </p>
      </motion.div>

      {/* Mandatory CETES upsell */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        className="mt-6 rounded-3xl bg-accent-soft border border-accent/30 p-5"
      >
        <p className="font-heading font-bold text-lg text-primary">
          🌱 Aparta el 10% en CETES
        </p>
        <p className="mt-2 text-sm text-primary/80">
          Con {formatMXN(tenPct)} podrías tener {formatMXN(future)} en 12 meses.
        </p>
        <div className="mt-5 space-y-2">
          <button
            type="button"
            onClick={() =>
              router.push(`/app/ahorro/comprar?monto=${tenPct}&origen=remesa`)
            }
            className="w-full rounded-2xl bg-primary text-white font-semibold py-3 hover:bg-primary-light transition"
          >
            Sí, apartar {formatMXN(tenPct)}
          </button>
          <Link
            href="/app/inicio"
            className="block w-full text-center rounded-2xl border border-primary/20 text-primary font-medium py-3 hover:bg-primary/5 transition"
          >
            Ahora no
          </Link>
        </div>
      </motion.div>

      <p className="mt-6 text-[10px] text-ink-muted text-center">
        Invertir conlleva riesgos, incluyendo la posible pérdida del capital.
        Rendimientos pasados no garantizan resultados futuros.
      </p>
    </div>
  );
}
```

- [ ] **Step 2: Manual verification**

`/app/inicio` → tap "Simular remesa recibida" → navigates to `/app/recibir` after 400ms.
Expected:
- Confetti emoji falls briefly
- Big coral card "Dinero recibido $4,200 De: Carlos"
- Below: accent-soft card with title "🌱 Aparta el 10% en CETES" and the two buttons
- Tap "Sí, apartar $420" → navigates to `/app/ahorro/comprar?monto=420&origen=remesa` (404 for now)
- Tap "Ahora no" → returns to inicio
- Disclaimer visible at the bottom

- [ ] **Step 3: Commit**

```powershell
git add web/src/app/app/recibir/
git commit -m "feat(app): recibir screen with signature CETES upsell"
```

---

## Task 9: Ahorro screen + Comprar + Confirmación

**Files:**
- Create: `web/src/app/app/ahorro/page.tsx`
- Create: `web/src/app/app/ahorro/comprar/page.tsx`
- Create: `web/src/app/app/ahorro/confirmacion/page.tsx`

**Interfaces:**
- Consumes: `useAppStore`, `CetesSimulator`, `estimateCetesGrowth`, `formatMXN`
- Produces: 3 routes composing the CETES buy loop, with disclaimer on each

- [ ] **Step 1: Create Ahorro overview page**

Create `web/src/app/app/ahorro/page.tsx`:
```tsx
"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useAppStore } from "@/lib/store";
import { formatMXN } from "@/lib/format";

export default function Ahorro() {
  const positions = useAppStore((s) => s.cetesPositions);
  const totalPrincipal = positions.reduce((a, p) => a + p.principal, 0);
  const totalYield     = positions.reduce((a, p) => a + p.estimatedYield, 0);

  return (
    <div className="px-5 pt-10 pb-24">
      <p className="text-sm font-semibold text-accent uppercase tracking-wider">
        Ahorro
      </p>
      <h1 className="mt-1 font-heading font-bold text-3xl text-primary tracking-tight">
        Tu dinero, trabajando.
      </h1>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="mt-6 rounded-3xl bg-primary text-white p-5"
      >
        <p className="text-xs text-white/60 uppercase tracking-wider">
          Total en CETES
        </p>
        <p className="mt-1 font-heading font-bold text-3xl tabular">
          {formatMXN(totalPrincipal)}
        </p>
        <p className="mt-1 text-xs text-accent tabular">
          + {formatMXN(totalYield)} rendimiento estimado
        </p>
      </motion.div>

      <Link
        href="/app/ahorro/comprar"
        className="mt-6 block w-full text-center rounded-2xl bg-accent text-primary font-semibold py-4 hover:bg-accent/90 transition"
      >
        Comprar CETES
      </Link>

      {positions.length > 0 && (
        <div className="mt-8">
          <p className="text-xs text-ink-muted uppercase tracking-wider font-semibold">
            Tus posiciones
          </p>
          <ul className="mt-3 space-y-2">
            {positions.map((p) => (
              <li key={p.id} className="rounded-2xl bg-surface border border-hairline p-4">
                <div className="flex items-baseline justify-between">
                  <p className="font-medium text-primary">CETES {p.tenor} días</p>
                  <p className="tabular font-semibold text-primary">{formatMXN(p.principal)}</p>
                </div>
                <div className="flex items-baseline justify-between mt-1">
                  <p className="text-xs text-ink-muted">
                    Vence: {new Date(p.maturityAt).toLocaleDateString("es-MX", { day: "numeric", month: "short" })}
                  </p>
                  <p className="text-xs text-success tabular">
                    + {formatMXN(p.estimatedYield)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-8 text-[10px] text-ink-muted">
        Invertir conlleva riesgos, incluyendo la posible pérdida del capital.
        Rendimientos pasados no garantizan resultados futuros. Tasa referencial 10.4% anual.
      </p>
    </div>
  );
}
```

- [ ] **Step 2: Create Comprar page**

Create `web/src/app/app/ahorro/comprar/page.tsx`:
```tsx
"use client";

import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAppStore } from "@/lib/store";
import { CetesSimulator } from "@/components/cetes/simulator";
import type { CetesTenor } from "@/lib/cetes";

export default function Comprar() {
  const router = useRouter();
  const params = useSearchParams();
  const buy    = useAppStore((s) => s.buyCetes);

  const initialAmount = Number(params.get("monto")) || 1000;

  function onBuy(amount: number, tenorDays: number) {
    const tenor = tenorDays as CetesTenor;
    const pos = buy(amount, tenor);
    router.push(`/app/ahorro/confirmacion?id=${pos.id}`);
  }

  return (
    <div className="px-5 pt-6 pb-24">
      <Link href="/app/ahorro" className="text-sm text-ink-muted">← Atrás</Link>
      <h1 className="mt-4 font-heading font-bold text-2xl text-primary">
        Comprar CETES
      </h1>
      <p className="mt-1 text-sm text-ink-muted">
        Elige monto y plazo. Puedes retirar tu dinero cuando lo necesites.
      </p>
      <div className="mt-6">
        <CetesSimulator variant="app" initialAmount={initialAmount} onBuy={onBuy} />
      </div>
      <p className="mt-6 text-[10px] text-ink-muted">
        Invertir conlleva riesgos, incluyendo la posible pérdida del capital.
        Rendimientos pasados no garantizan resultados futuros.
      </p>
    </div>
  );
}
```

- [ ] **Step 3: Create Confirmación page**

Create `web/src/app/app/ahorro/confirmacion/page.tsx`:
```tsx
"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion } from "motion/react";
import { useAppStore } from "@/lib/store";
import { formatMXN } from "@/lib/format";

export default function Confirmacion() {
  const params = useSearchParams();
  const id = params.get("id");
  const pos = useAppStore((s) => s.cetesPositions.find((p) => p.id === id));

  if (!pos) {
    return (
      <div className="px-5 pt-16 text-center">
        <p className="text-ink-muted">No encontramos la operación.</p>
        <Link href="/app/ahorro" className="mt-4 inline-block text-primary font-medium">
          Volver a Ahorro
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full items-center justify-center px-6 py-10">
      <motion.svg
        width="88" height="88" viewBox="0 0 32 32" fill="none" aria-hidden
        initial={{ scale: 0.85 }}
        animate={{ scale: 1 }}
        transition={{ duration: 0.5 }}
      >
        <rect x="2" y="8" width="28" height="20" rx="4" fill="#D9A441" />
        <motion.circle
          cx="16" cy="20" r="3" fill="#1B2A4A"
          initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.4, delay: 0.4 }}
        />
        <motion.path
          d="M10 8V6a6 6 0 0 1 12 0v2"
          stroke="#1B2A4A" strokeWidth="2.5" strokeLinecap="round"
          initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.6, delay: 0.15 }}
        />
      </motion.svg>

      <h1 className="mt-6 font-heading font-bold text-2xl text-primary text-center">
        ¡Listo! Apartaste {formatMXN(pos.principal)}
      </h1>
      <p className="mt-2 text-sm text-ink-muted text-center">
        CETES a {pos.tenor} días
      </p>

      <div className="mt-6 w-full rounded-2xl bg-surface border border-hairline p-5 space-y-2">
        <Row label="Vencimiento"
             value={new Date(pos.maturityAt).toLocaleDateString("es-MX", { day: "numeric", month: "long", year: "numeric" })} />
        <Row label="Rendimiento estimado" value={`+${formatMXN(pos.estimatedYield)}`} />
        <Row label="Tasa referencial"     value="10.4% anual" />
      </div>

      <p className="mt-4 text-xs text-ink-muted text-center">
        Verás intereses acumulados cada día.
      </p>

      <Link
        href="/app/inicio"
        className="mt-6 w-full text-center rounded-2xl bg-primary text-white font-semibold py-3 hover:bg-primary-light transition"
      >
        Volver al inicio
      </Link>

      <p className="mt-4 text-[10px] text-ink-muted text-center">
        Invertir conlleva riesgos, incluyendo la posible pérdida del capital.
      </p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-baseline">
      <span className="text-sm text-ink-muted">{label}</span>
      <span className="text-sm text-primary font-medium tabular">{value}</span>
    </div>
  );
}
```

- [ ] **Step 4: Manual verification — full signature loop**

Reset demo via `/app/tu` if needed. Then:
1. `/app/inicio` → Simular remesa recibida → `/app/recibir`
2. Tap "Sí, apartar $420" → `/app/ahorro/comprar?monto=420&origen=remesa`
3. Verify amount pre-loaded at 420, tenor selector shows 28/91/182/364 días
4. Tap "Comprar CETES" → `/app/ahorro/confirmacion?id=<id>`
5. Verify confirmation shows correct amount, tenor, maturity date, estimated yield
6. Tap "Volver al inicio" → `/app/inicio`
7. Verify: balance reduced by 420, movement "CETES 91d -$420" added, "Simular remesa" button hidden (30-min gate)
8. Navigate to `/app/ahorro` → verify position card shown with the new purchase

- [ ] **Step 5: Commit**

```powershell
git add web/src/app/app/ahorro/
git commit -m "feat(app): CETES loop — ahorro overview, comprar, confirmación"
```

---

## Task 10: Remesas historial `/app/remesas`

**Files:**
- Create: `web/src/app/app/remesas/page.tsx`

**Interfaces:**
- Consumes: `useAppStore`, `formatMXN`
- Produces: History screen with all remittance movements + quick access buttons

- [ ] **Step 1: Create remesas page**

Create `web/src/app/app/remesas/page.tsx`:
```tsx
"use client";

import Link from "next/link";
import { useAppStore } from "@/lib/store";
import { formatMXN } from "@/lib/format";

export default function Remesas() {
  const movements = useAppStore((s) =>
    s.movements.filter((m) =>
      m.type === "remittance_sent" || m.type === "remittance_received",
    ),
  );

  return (
    <div className="px-5 pt-10 pb-24">
      <p className="text-sm font-semibold text-action uppercase tracking-wider">
        Remesas
      </p>
      <h1 className="mt-1 font-heading font-bold text-3xl text-primary tracking-tight">
        Historial de envíos
      </h1>

      <div className="mt-6 grid grid-cols-2 gap-3">
        <Link
          href="/app/enviar"
          className="rounded-2xl bg-primary text-white p-4 text-center font-semibold hover:bg-primary-light transition"
        >
          Enviar dinero
        </Link>
        <Link
          href="/app/inicio?simular=1"
          className="rounded-2xl border border-primary/20 text-primary p-4 text-center font-semibold hover:bg-primary/5 transition"
        >
          Simular recepción
        </Link>
      </div>

      {movements.length === 0 ? (
        <p className="mt-10 text-center text-sm text-ink-muted">
          Aún no tienes movimientos de remesas.
        </p>
      ) : (
        <ul className="mt-8 space-y-2">
          {movements.map((mv) => {
            const isReceived = mv.type === "remittance_received";
            return (
              <li key={mv.id} className="flex items-center justify-between py-3 border-b border-hairline">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg ${
                    isReceived ? "bg-success/10 text-success" : "bg-primary/10 text-primary"
                  }`}>
                    {isReceived ? "↙" : "↗"}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-ink">
                      {isReceived ? "Recibido de" : "Enviado a"} {mv.counterparty}
                    </p>
                    <p className="text-xs text-ink-muted">
                      {new Date(mv.timestamp).toLocaleString("es-MX", {
                        day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
                <p className={`text-sm tabular font-semibold ${
                  isReceived ? "text-success" : "text-ink"
                }`}>
                  {mv.amount >= 0 ? "+" : ""}
                  {formatMXN(mv.amount)}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
```

- [ ] **Step 2: Manual verification**

Navigate to `/app/remesas`.
Expected:
- Header "Historial de envíos"
- Two buttons: "Enviar dinero" and "Simular recepción"
- List of past remittance movements (from seed + any performed in demo)
- Empty state text if no movements

- [ ] **Step 3: Commit**

```powershell
git add web/src/app/app/remesas/
git commit -m "feat(app): remesas historial screen"
```

---

## Task 11: Landing entry points to `/app`

**Files:**
- Modify: `web/src/components/nav.tsx`
- Modify: `web/src/components/hero.tsx`
- Modify: `web/src/components/cta-download.tsx`

**Interfaces:**
- Consumes: existing components
- Produces: users can enter the app from nav, hero, and final CTA

- [ ] **Step 1: Update Nav**

Modify `web/src/components/nav.tsx`. Replace the "Descargar" CTA area with two buttons (primary "Prueba la app" + ghost "Descargar" on mobile, single "Prueba la app" on desktop):
```tsx
<div className="flex items-center gap-2">
  <a
    href="/app"
    className="rounded-full bg-primary text-white text-sm font-medium px-4 py-2 hover:bg-primary-light transition-colors shadow-sm shadow-primary/10"
  >
    Prueba la app
  </a>
  <a
    href="#descarga"
    className="hidden sm:inline-flex rounded-full border border-primary/20 text-primary text-sm font-medium px-4 py-2 hover:bg-primary/5 transition-colors"
  >
    Descargar
  </a>
</div>
```
Replace the existing single `<a href="#descarga">Descargar</a>` element with this block.

- [ ] **Step 2: Update Hero — add demo link below store buttons**

In `web/src/components/hero.tsx`, after the `motion.div` that contains `<StoreButton store="apple" />` and `<StoreButton store="google" />`, add a new link:
```tsx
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
```

- [ ] **Step 3: Update CTA Download — add demo link**

In `web/src/components/cta-download.tsx`, after the two store buttons, add:
```tsx
<div className="mt-4">
  <a
    href="/app"
    className="text-sm text-white/80 hover:text-white underline decoration-white/30 hover:decoration-white"
  >
    Probar demo en el navegador →
  </a>
</div>
```
Place inside the same left column that contains the store buttons, right after the closing tag of that flex container.

- [ ] **Step 4: Manual verification**

Reload landing (`/`) and confirm:
- Nav: "Prueba la app" primary + "Descargar" ghost (desktop) / "Prueba la app" only (mobile)
- Hero: below App Store / Google Play, small underlined link "O prueba la demo interactiva en tu navegador →"
- Final CTA section: below store buttons, white underlined link "Probar demo en el navegador →"
- Each link navigates to `/app`

- [ ] **Step 5: Commit**

```powershell
git add web/src/components/nav.tsx web/src/components/hero.tsx web/src/components/cta-download.tsx
git commit -m "feat(landing): entry points to interactive app demo"
```

---

## Task 12: Per-page metadata, final verification, and deploy

**Files:**
- Modify: `web/src/app/app/layout.tsx` (already sets robots — verify)
- Add `generateMetadata` per page for browser tab titles (only for pages where the title needs to be more specific than "Cofre · App")

**Interfaces:**
- Consumes: everything from prior tasks
- Produces: deployed production build on Vercel

- [ ] **Step 1: Add per-page titles**

For each page under `web/src/app/app/*/page.tsx`, add above the default export:

`inicio/page.tsx`:
```tsx
export const metadata = { title: "Cofre · Inicio" };
```

`enviar/page.tsx`, `recibir/page.tsx`, `remesas/page.tsx`, `ahorro/page.tsx`, `ahorro/comprar/page.tsx`, `ahorro/confirmacion/page.tsx`, `invertir/page.tsx`, `tu/page.tsx` — add a `metadata` export with the matching Spanish title (e.g. `"Cofre · Enviar remesa"`, `"Cofre · Recibiste dinero"`, `"Cofre · Remesas"`, `"Cofre · Ahorro"`, `"Cofre · Comprar CETES"`, `"Cofre · ¡Listo!"`, `"Cofre · Invertir"`, `"Cofre · Tu perfil"`).

**Note:** `enviar/page.tsx`, `recibir/page.tsx`, `tu/page.tsx`, `ahorro/comprar/page.tsx`, `ahorro/confirmacion/page.tsx`, `invertir/page.tsx`, `inicio/page.tsx` are Client Components (marked with `"use client"`). `metadata` exports must live in a Server Component. To keep metadata, move each page's export into two files:
- Turn `page.tsx` into a Server Component that only exports `metadata` and re-exports the client component as the default from a sibling `_client.tsx` file.

Example for `enviar/page.tsx`:

Create `web/src/app/app/enviar/_client.tsx` — move the current client implementation here (keep `"use client"` at top, rename export from `Enviar` to `EnviarClient`).

Rewrite `web/src/app/app/enviar/page.tsx`:
```tsx
import type { Metadata } from "next";
import EnviarClient from "./_client";

export const metadata: Metadata = { title: "Cofre · Enviar remesa" };

export default function EnviarPage() {
  return <EnviarClient />;
}
```

Apply this split pattern to every screen that had `"use client"` and needs a page-specific title. Screens that don't need a distinct title (or that are already Server Components) can be left alone.

- [ ] **Step 2: Run full verification checklist manually**

Run: `npm run dev`, then verify every item from spec §Testing manual checklist:
1. Landing still renders correctly (intro, all sections, no console errors)
2. `/app` → Continuar → `/app/inicio` shows correct saldo
3. Enviar loop: 3 steps → success, balance updated, movement added
4. Signature loop: Inicio → Simular → Recibir → Sí, apartar → Comprar (amount pre-loaded) → Confirmar → Confirmación → Volver → dashboard shows position
5. Refresh any page → state persists
6. `/app/tu` → Reiniciar demo → state resets to seed
7. Desktop: phone bezel; mobile viewport: full screen
8. Tabs: all 5 navigable, active tab highlighted, hidden on `/app` and on enviar steps 2/3
9. `/app/invertir` and `/app/tu` render with placeholder + waitlist works
10. Landing links to `/app` work from Nav, Hero, and CTA
11. Browser tab titles update per screen

- [ ] **Step 3: Build**

Run: `npm run build`
Expected: `✓ Compiled successfully`. All `/app/*` routes prerendered as static content or client-rendered as appropriate.

- [ ] **Step 4: Run unit tests one more time**

Run: `npm test`
Expected: all tests pass.

- [ ] **Step 5: Deploy to Vercel production**

Run from `web/`:
```powershell
vercel --prod --yes
```

- [ ] **Step 6: Smoke-test the production URL**

Open the deployed URL, go to `/app`, run the signature loop end-to-end.
Expected: works identically to local dev.

- [ ] **Step 7: Update root CLAUDE.md**

Modify `CLAUDE.md` (repo root) — update the "Web architecture" section to note the addition of `/app` routes, the Zustand store, and the CETES simulator refactor. Add a short new subsection "App demo (`/app/*`)" describing:
- Entry points, screen list, and how to reset state
- That the app is client-side only, no backend
- That the CETES simulator is shared between landing (`variant="landing"`) and app (`variant="app"`)

- [ ] **Step 8: Commit final changes**

```powershell
git add web/src/app/app/ CLAUDE.md
git commit -m "feat(app): per-page metadata + docs update"
```

---

## Post-Implementation Checklist

Before declaring done:

- [ ] `npm test` green (cetes + store)
- [ ] `npm run build` green
- [ ] Manual verification checklist (Task 12 Step 2) all 11 items pass
- [ ] Production URL loads `/app` correctly on desktop and mobile
- [ ] Signature loop works end-to-end on production
- [ ] Landing regression check: intro plays, all sections render, all Motion animations still work
- [ ] Root CLAUDE.md reflects the new `/app` subsystem

---

## Self-Review Notes

**Spec coverage:**
- §1 Alcance (loop principal + placeholders) → Tasks 4, 5, 6, 7, 8, 9, 10, 11 ✓
- §2 Arquitectura de rutas → Tasks 4, 6, 12 ✓
- §3 Estado y datos (Zustand + seed) → Tasks 1, 3 ✓
- §4 Interacciones clave (enviar, recibir, comprar, confirmación, placeholders) → Tasks 7, 8, 9, 6 ✓
- §5 Conexión con landing + reuse (nav/hero/CTA + simulator refactor) → Tasks 2, 11 ✓
- §6 Testing (cetes.test + store.test + manual checklist) → Tasks 1, 3, 12 ✓
- Global constraints (Spanish, tuteo, no "banco", disclaimer, palette) → enforced throughout each task's code samples ✓
- Signature moment (CETES upsell card) → explicitly required by Task 8 verification ✓

**Placeholder scan:** No "TBD", "TODO", or "add appropriate error handling" language. Every step contains executable code or explicit verification instructions.

**Type consistency:**
- `CetesTenor = 28 | 91 | 182 | 364` used consistently in `cetes.ts`, `seed.ts`, `store.ts`, `comprar/page.tsx`
- `Movement` type has `counterparty: string` (not optional) in `seed.ts`; store actions always populate it
- `estimateCetesGrowth(principal, days, annualRate)` signature is `days` throughout; landing simulator converts months to days by `* 30`
- Store action signatures match between `store.ts` implementation and `store.test.ts` calls
- `useAppStore` accessed only from `"use client"` components — Server Components (`layout.tsx`, page metadata splits) do not import the store
