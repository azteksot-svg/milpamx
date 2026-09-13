# Cofre Mobile Expo App v1 — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a native React Native / Expo mobile app for Cofre — same signature loop as the web `/app/*`, running on Expo Go and buildable as APK via EAS — with shared business logic living in a new `shared/` directory consumed by both web and mobile.

**Architecture:** Three sibling directories (`shared/`, `web/`, `mobile/`) without monorepo tooling. `shared/lib/*` holds Zustand store (via `createAppStore(storage)` factory), CETES math, format helpers, and seed data. Web reexports pure modules and instantiates the store with `localStorage`; Mobile does the same with `AsyncStorage` and consumes via Metro's `watchFolders` config. Mobile uses Expo Router (file-based), NativeWind (Tailwind for RN), and native primitives (`@gorhom/bottom-sheet`, `react-native-gesture-handler` + Reanimated, `expo-haptics`) where they add real value.

**Tech Stack:** Expo SDK 54+, React Native 0.76+, Expo Router (file-based), NativeWind 4, React Native Reanimated 3, react-native-gesture-handler 2, @gorhom/bottom-sheet 5, expo-haptics, @react-native-async-storage/async-storage, Zustand 5, TypeScript 5. Tests via existing Vitest in `web/`.

**Spec:** [docs/superpowers/specs/2026-09-11-cofre-mobile-expo-app-design.md](../specs/2026-09-11-cofre-mobile-expo-app-design.md)

## Global Constraints

- **Repo layout:** three sibling directories `shared/`, `web/`, `mobile/`. No root `package.json`. Each is standalone-installable.
- **Framework:** Expo SDK 54 or newer. React Native 0.76+. TypeScript 5+.
- **Language:** All user-facing copy in Spanish (`es-MX`), always tuteo (`tú`), never `usted`.
- **Forbidden word:** never use `banco` in user-facing copy. Use `cuenta digital` or `institución financiera`.
- **Mandatory disclaimer** on any investment/crypto surface (verbatim): *"Invertir conlleva riesgos, incluyendo la posible pérdida del capital. Rendimientos pasados no garantizan resultados futuros."*
- **Signature moment (non-negotiable):** `app/recibir.tsx` MUST include a prominent card with title `🌱 Aparta el 10% en CETES` and two buttons — primary "Sí, apartar $X" (fires `expo-haptics` medium impact) and ghost "Ahora no".
- **Palette semantics:** `accent` (#D9A441) for savings/investment surfaces (CETES, S&P 500). `action` (#FF6B4A) for remittances/urgent CTAs. `primary` (#1B2A4A) for brand chrome.
- **DNERO isolation:** no copying of DNERO's logo, exact typography, or brand assets.
- **Fonts:** Poppins (headings) via `@expo-google-fonts/poppins` (500/600/700). Inter (body/numerals) via `@expo-google-fonts/inter` (400/500/600). Splash gate until fonts load.
- **Mock data realism:** MXN in hundreds–thousands, USD in tens–hundreds, plausible Mexican names (Ana Martínez, Carlos, Mamá/Hermana/Primo), real CETES tenors (28/91/182/364 días).
- **No backend, no API routes, no real auth.** All data lives in the Zustand store, persisted to AsyncStorage on mobile.
- **Zustand selector rule:** NEVER `.slice()`, `.filter()`, or `.map()` inside a selector (React #185 loop). Select the full array; derive slices in JSX or `useMemo`.
- **Bundle IDs:** iOS `mx.cofre.app`, Android `mx.cofre.app`.
- **App display name:** "Cofre". Initial version `0.1.0`.
- **Store submission:** NOT part of this plan. `eas.json` prepares `production` profile but never runs it. Verification is Expo Go + APK preview install on Android physical device.
- **Deploy target for web:** existing Vercel project `contactomexchange680-3758s-projects/web`. Landing must not regress.

---

## File Structure

**New directory `shared/`:**
- `shared/package.json` — minimal `{"name": "@cofre/shared", "main": "./lib/index.ts", "types": "./lib/index.ts"}`
- `shared/lib/cetes.ts` — moved from `web/src/lib/cetes.ts`
- `shared/lib/cetes.test.ts` — moved
- `shared/lib/format.ts` — moved
- `shared/lib/seed.ts` — moved (adds `hasSession: false` to SEED)
- `shared/lib/store.ts` — REFACTORED: exports `createAppStore(storage)` factory instead of `useAppStore` directly; new action `setSession(v)`
- `shared/lib/store.test.ts` — moved and adapted for factory pattern

**Modified in `web/`:**
- `web/src/lib/cetes.ts` — one-line `export * from "../../../shared/lib/cetes"`
- `web/src/lib/format.ts` — one-line re-export
- `web/src/lib/seed.ts` — one-line re-export
- `web/src/lib/store.ts` — instantiates factory with `localStorage`
- `web/src/lib/cetes.test.ts` — DELETE (moved to shared/)
- `web/src/lib/store.test.ts` — DELETE (moved to shared/)
- `web/vitest.config.ts` — `test.include` adds `"../shared/lib/**/*.test.ts"`
- `web/src/app/app/(page/screen files that used `hasSession`)` — none currently (session is a new flag)

**New in `mobile/` (created by `npx create-expo-app`, then customized):**
- `mobile/package.json`
- `mobile/tsconfig.json`
- `mobile/babel.config.js`
- `mobile/metro.config.js`
- `mobile/tailwind.config.js`
- `mobile/global.css`
- `mobile/app.json`
- `mobile/eas.json`
- `mobile/PrivacyInfo.xcprivacy`
- `mobile/assets/icon.png`, `splash.png`, `adaptive-icon.png`
- `mobile/src/lib/store.ts` — instantiates `createAppStore(AsyncStorage)`
- `mobile/src/lib/haptics.ts` — thin wrapper on `expo-haptics`
- `mobile/src/theme/tokens.ts` — palette constants (mirrors `tailwind.config.js`)
- `mobile/src/components/typography.tsx` — `<Heading>`, `<Body>`, `<Money>` primitives
- `mobile/src/components/app/placeholder-screen.tsx`
- `mobile/src/components/app/animated-check.tsx` — Reanimated success check SVG
- `mobile/src/components/app/animated-lock.tsx` — Reanimated candado SVG for confirmacion
- `mobile/src/components/app/slide-to-confirm.tsx` — gesture-handler + Reanimated
- `mobile/src/components/app/tenor-sheet.tsx` — @gorhom/bottom-sheet
- `mobile/src/components/app/draft-remittance.tsx` — Context provider for enviar wizard state
- `mobile/app/_layout.tsx` — root: fonts, hydration gate, providers, auth gate
- `mobile/app/(auth)/_layout.tsx` — stack, no header
- `mobile/app/(auth)/index.tsx` — login-lite
- `mobile/app/(tabs)/_layout.tsx` — 5-tab bar
- `mobile/app/(tabs)/inicio.tsx` — dashboard
- `mobile/app/(tabs)/remesas.tsx` — historial
- `mobile/app/(tabs)/ahorro.tsx` — CETES overview
- `mobile/app/(tabs)/invertir.tsx` — placeholder
- `mobile/app/(tabs)/tu.tsx` — placeholder + reset
- `mobile/app/enviar/_layout.tsx` — stack with DraftRemittanceProvider
- `mobile/app/enviar/step1.tsx`
- `mobile/app/enviar/step2.tsx`
- `mobile/app/enviar/step3.tsx`
- `mobile/app/recibir.tsx` — signature moment
- `mobile/app/ahorro/comprar.tsx`
- `mobile/app/ahorro/confirmacion.tsx`

**Modified in root:**
- `CLAUDE.md` — new `mobile/` section describing the Expo app subsystem
- `.gitignore` — add `mobile/node_modules`, `mobile/.expo`, `mobile/dist`, `mobile/ios`, `mobile/android`

---

## Task 1: Extract `shared/` directory with pure re-exports

**Goal:** Move `cetes.ts`, `format.ts`, `seed.ts`, `store.ts` + their tests from `web/src/lib/` to `shared/lib/`. Web re-exports them. NO logic changes — this task is a pure directory reshuffling. Verify web still builds, tests still pass.

**Files:**
- Create: `shared/package.json`
- Create: `shared/lib/cetes.ts` (moved from `web/src/lib/cetes.ts`)
- Create: `shared/lib/cetes.test.ts` (moved)
- Create: `shared/lib/format.ts` (moved)
- Create: `shared/lib/seed.ts` (moved)
- Create: `shared/lib/store.ts` (moved)
- Create: `shared/lib/store.test.ts` (moved)
- Modify: `web/src/lib/cetes.ts` → one-line re-export
- Modify: `web/src/lib/format.ts` → one-line re-export
- Modify: `web/src/lib/seed.ts` → one-line re-export
- Modify: `web/src/lib/store.ts` → one-line re-export (temporary, refactored in Task 2)
- Delete: `web/src/lib/cetes.test.ts` (moved)
- Delete: `web/src/lib/store.test.ts` (moved)
- Modify: `web/vitest.config.ts` — include shared tests

**Interfaces:**
- Consumes: nothing (foundation)
- Produces: all existing shared exports at new paths — `estimateCetesGrowth`, `CETES_ANNUAL_RATE`, `CetesTenor` from `shared/lib/cetes`; `formatMXN`, `formatMXNCents`, `formatUSD`, `formatFX` from `shared/lib/format`; `Contact`, `Movement`, `CetesPosition`, `SEED` from `shared/lib/seed`; `useAppStore` from `shared/lib/store` (temporary — will be refactored in Task 2)

- [ ] **Step 1: Create `shared/package.json`**

Create `shared/package.json`:
```json
{
  "name": "@cofre/shared",
  "version": "0.1.0",
  "private": true,
  "main": "./lib/index.ts",
  "types": "./lib/index.ts"
}
```

- [ ] **Step 2: Move library files from web to shared**

Run from repo root:
```bash
mkdir -p shared/lib
mv web/src/lib/cetes.ts shared/lib/cetes.ts
mv web/src/lib/cetes.test.ts shared/lib/cetes.test.ts
mv web/src/lib/format.ts shared/lib/format.ts
mv web/src/lib/seed.ts shared/lib/seed.ts
mv web/src/lib/store.ts shared/lib/store.ts
mv web/src/lib/store.test.ts shared/lib/store.test.ts
```

On Windows PowerShell equivalent:
```powershell
New-Item -ItemType Directory -Force -Path shared/lib
Move-Item web/src/lib/cetes.ts shared/lib/cetes.ts
Move-Item web/src/lib/cetes.test.ts shared/lib/cetes.test.ts
Move-Item web/src/lib/format.ts shared/lib/format.ts
Move-Item web/src/lib/seed.ts shared/lib/seed.ts
Move-Item web/src/lib/store.ts shared/lib/store.ts
Move-Item web/src/lib/store.test.ts shared/lib/store.test.ts
```

- [ ] **Step 3: Create web re-export shims**

Create `web/src/lib/cetes.ts`:
```ts
export * from "../../../shared/lib/cetes";
```

Create `web/src/lib/format.ts`:
```ts
export * from "../../../shared/lib/format";
```

Create `web/src/lib/seed.ts`:
```ts
export * from "../../../shared/lib/seed";
```

Create `web/src/lib/store.ts`:
```ts
// Temporary re-export. Task 2 refactors shared/lib/store.ts to a factory,
// then this file becomes an instantiator with localStorage.
export * from "../../../shared/lib/store";
```

- [ ] **Step 4: Update Vitest config to include shared tests**

Modify `web/vitest.config.ts`. Its `test.include` currently reads only `web/src/**/*.test.{ts,tsx}`. Change it to also include shared tests. Full file:
```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    globals: false,
    include: [
      "src/**/*.test.{ts,tsx}",
      "../shared/lib/**/*.test.ts",
    ],
  },
  resolve: {
    alias: { "@": path.resolve(__dirname, "src") },
  },
});
```

- [ ] **Step 5: Run tests to verify green**

Run from `web/`:
```
npm test
```
Expected: 10 tests pass (5 cetes + 5 store). No file-not-found errors.

- [ ] **Step 6: Run build to verify web compiles**

Run from `web/`:
```
npm run build
```
Expected: `✓ Compiled successfully`. All routes present. No import errors.

- [ ] **Step 7: Commit**

Run from repo root:
```bash
git add shared/ web/src/lib/ web/vitest.config.ts
git commit -m "refactor: extract lib to shared/, web re-exports"
```

---

## Task 2: Refactor `store.ts` to `createAppStore(storage)` factory + add `hasSession`

**Goal:** Convert `shared/lib/store.ts` from a direct `useAppStore` export into a `createAppStore(storage)` factory. Each platform (web, mobile) instantiates its own store with its own storage engine. Add a new `hasSession: boolean` field to state and a `setSession(v)` action. Update tests to use in-memory storage. Verify web still works after the swap.

**Files:**
- Modify: `shared/lib/store.ts` — factory refactor
- Modify: `shared/lib/store.test.ts` — use in-memory storage + test session action
- Modify: `shared/lib/seed.ts` — add `hasSession: false` to SEED
- Modify: `web/src/lib/store.ts` — instantiate factory with localStorage

**Interfaces:**
- Consumes: `Contact`, `Movement`, `CetesPosition`, `SEED` from `@shared/lib/seed`; `estimateCetesGrowth`, `CETES_ANNUAL_RATE`, `CetesTenor` from `@shared/lib/cetes`
- Produces:
  - `createAppStore(storage: PersistStorage<unknown>): UseBoundStore<StoreApi<AppState>>` from `shared/lib/store`
  - `AppState` now includes: existing fields + `hasSession: boolean`; new action `setSession(v: boolean): void`
  - `useAppStore` from `web/src/lib/store` (created by instantiating the factory with `createJSONStorage(() => localStorage)`)

- [ ] **Step 1: Add `hasSession` to SEED**

Modify `shared/lib/seed.ts`. In the exported `SEED` object, add `hasSession: false as boolean` at the end:
```ts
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
  hasSession: false as boolean,
};
```

- [ ] **Step 2: Write failing tests for the factory + setSession**

Modify `shared/lib/store.test.ts`. Full new file:
```ts
import { beforeEach, describe, it, expect } from "vitest";
import type { PersistStorage } from "zustand/middleware";
import { createAppStore } from "./store";

// In-memory storage that satisfies zustand's PersistStorage interface.
function createMemoryStorage(): PersistStorage<unknown> {
  const map = new Map<string, string>();
  return {
    getItem: (name) => {
      const v = map.get(name);
      return v ? JSON.parse(v) : null;
    },
    setItem: (name, value) => {
      map.set(name, JSON.stringify(value));
    },
    removeItem: (name) => {
      map.delete(name);
    },
  };
}

function makeStore() {
  return createAppStore(createMemoryStorage());
}

describe("createAppStore", () => {
  let useAppStore: ReturnType<typeof makeStore>;
  beforeEach(() => {
    useAppStore = makeStore();
  });

  it("seeds with Ana Martínez, $12,480.50 MXN, hasSession false", () => {
    const s = useAppStore.getState();
    expect(s.user.name).toBe("Ana Martínez");
    expect(s.balance.mxn).toBeCloseTo(12480.5, 2);
    expect(s.hasSession).toBe(false);
  });

  it("sendRemittance subtracts amount+fee and prepends movement", () => {
    const before = useAppStore.getState();
    const startBalance = before.balance.mxn;
    const startCount = before.movements.length;

    const mv = useAppStore.getState().sendRemittance({
      contactId: "c1",
      amountMXN: 500,
      feeMXN: 17.67,
    });

    const after = useAppStore.getState();
    expect(after.balance.mxn).toBeCloseTo(startBalance - 500 - 17.67, 2);
    expect(after.movements.length).toBe(startCount + 1);
    expect(after.movements[0].id).toBe(mv.id);
    expect(after.movements[0].type).toBe("remittance_sent");
    expect(after.movements[0].amount).toBeLessThan(0);
  });

  it("receiveRemittance adds 4200 MXN by default and sets lastReceivedAt", () => {
    const before = useAppStore.getState();
    const mv = useAppStore.getState().receiveRemittance();
    const after = useAppStore.getState();
    expect(after.balance.mxn).toBeCloseTo(before.balance.mxn + 4200, 2);
    expect(after.movements[0].id).toBe(mv.id);
    expect(after.movements[0].type).toBe("remittance_received");
    expect(after.lastReceivedAt).toBeTypeOf("number");
  });

  it("buyCetes creates position, subtracts principal, records movement", () => {
    const before = useAppStore.getState();
    const pos = useAppStore.getState().buyCetes(420, 91);
    const after = useAppStore.getState();
    expect(after.balance.mxn).toBeCloseTo(before.balance.mxn - 420, 2);
    expect(after.cetesPositions).toHaveLength(1);
    expect(after.cetesPositions[0].id).toBe(pos.id);
    expect(after.cetesPositions[0].tenor).toBe(91);
    expect(after.movements[0].type).toBe("cetes_buy");
    expect(after.movements[0].counterparty).toBe("CETES 91d");
  });

  it("setSession toggles hasSession", () => {
    expect(useAppStore.getState().hasSession).toBe(false);
    useAppStore.getState().setSession(true);
    expect(useAppStore.getState().hasSession).toBe(true);
    useAppStore.getState().setSession(false);
    expect(useAppStore.getState().hasSession).toBe(false);
  });

  it("reset returns to seed including hasSession=false", () => {
    useAppStore.getState().setSession(true);
    useAppStore.getState().sendRemittance({ contactId: "c1", amountMXN: 100, feeMXN: 0 });
    useAppStore.getState().buyCetes(200, 91);
    useAppStore.getState().reset();

    const s = useAppStore.getState();
    expect(s.balance.mxn).toBeCloseTo(12480.5, 2);
    expect(s.cetesPositions).toHaveLength(0);
    expect(s.movements.length).toBe(3);
    expect(s.hasSession).toBe(false);
  });
});
```

- [ ] **Step 3: Run tests to verify they fail**

Run from `web/`:
```
npm test
```
Expected: FAIL. Errors like `createAppStore is not a function` or type errors because `shared/lib/store.ts` still exports `useAppStore` directly.

- [ ] **Step 4: Refactor `shared/lib/store.ts` to factory**

Replace the entire contents of `shared/lib/store.ts` with:
```ts
import { create, type StoreApi, type UseBoundStore } from "zustand";
import { persist, type PersistStorage } from "zustand/middleware";
import {
  SEED,
  type Contact,
  type Movement,
  type CetesPosition,
} from "./seed";
import { estimateCetesGrowth, CETES_ANNUAL_RATE, type CetesTenor } from "./cetes";

type SendInput = { contactId: string; amountMXN: number; feeMXN: number };

export type AppState = {
  user: typeof SEED.user;
  balance: { mxn: number; usd: number };
  contacts: Contact[];
  movements: Movement[];
  cetesPositions: CetesPosition[];
  fxRate: number;
  lastReceivedAt?: number;
  waitlist: { invertir?: string; tu?: string };
  hasSession: boolean;

  sendRemittance: (input: SendInput) => Movement;
  receiveRemittance: (amount?: number) => Movement;
  buyCetes: (amount: number, tenor: CetesTenor) => CetesPosition;
  addToWaitlist: (surface: "invertir" | "tu", email: string) => void;
  setSession: (v: boolean) => void;
  reset: () => void;
};

const uid = () => Math.random().toString(36).slice(2, 10);

export function createAppStore(
  storage: PersistStorage<unknown>,
): UseBoundStore<StoreApi<AppState>> {
  return create<AppState>()(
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
          const now = Date.now();
          const mv: Movement = {
            id: uid(),
            type: "remittance_received",
            amount,
            currency: "MXN",
            counterparty: "Carlos",
            timestamp: now,
          };
          set((s) => ({
            balance: { ...s.balance, mxn: s.balance.mxn + amount },
            movements: [mv, ...s.movements],
            lastReceivedAt: now,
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

        setSession: (v) => {
          set(() => ({ hasSession: v }));
        },

        reset: () => {
          set(() => ({ ...SEED }));
        },
      }),
      {
        name: "cofre:app:v1",
        storage: storage as PersistStorage<AppState>,
      },
    ),
  );
}
```

- [ ] **Step 5: Update web to instantiate the factory**

Replace the contents of `web/src/lib/store.ts` with:
```ts
import { createJSONStorage } from "zustand/middleware";
import { createAppStore } from "../../../shared/lib/store";

export type { AppState } from "../../../shared/lib/store";

// Guard for SSR — server has no localStorage. Zustand's createJSONStorage
// tolerates a null return by skipping persist until client hydrates.
const storage = createJSONStorage(() =>
  typeof window !== "undefined" ? window.localStorage : (null as unknown as Storage),
);

export const useAppStore = createAppStore(storage);
```

- [ ] **Step 6: Run tests to verify all green**

Run from `web/`:
```
npm test
```
Expected: 11 tests pass (5 cetes + 6 store — the new one being `setSession`).

- [ ] **Step 7: Run web build**

Run from `web/`:
```
npm run build
```
Expected: `✓ Compiled successfully`.

- [ ] **Step 8: Smoke-test web in dev**

Run from `web/`:
```
npm run dev
```
Open http://localhost:3000/app, tap Continuar → dashboard shows saldo $12,480.50. Tap "Simular remesa" → navigate to /recibir. Tap "Sí, apartar $420" → comprar. Tap Comprar CETES → confirmación. Stop dev server (Ctrl+C).

- [ ] **Step 9: Commit**

```bash
git add shared/lib/store.ts shared/lib/store.test.ts shared/lib/seed.ts web/src/lib/store.ts
git commit -m "refactor(store): createAppStore(storage) factory + hasSession"
```

---

## Task 3: Scaffold Expo mobile project with NativeWind, Metro shared config, and Cofre palette

**Goal:** Create `mobile/` directory with a working Expo Router blank template, NativeWind installed and configured with the Cofre palette (from `web/src/app/globals.css`), Metro configured to resolve `../shared/`, TypeScript configured with `@shared/*` path alias, and all needed runtime deps installed. Verify `npx expo start` boots without errors and the blank template loads in Expo Go.

**Files:**
- Create: `mobile/` — entire Expo project via CLI
- Modify: `mobile/metro.config.js` — add watchFolders
- Modify: `mobile/tsconfig.json` — add path aliases
- Modify: `mobile/babel.config.js` — nativewind + reanimated plugins
- Create: `mobile/global.css` — NativeWind entrypoint
- Create: `mobile/tailwind.config.js` — Cofre palette
- Modify: `mobile/app.json` — bundle IDs, name, splash, plugins
- Modify: `.gitignore` (root) — ignore mobile build artifacts

**Interfaces:**
- Consumes: `shared/lib/*` from Task 1
- Produces: a bootable Expo project ready for screen implementation

- [ ] **Step 1: Scaffold Expo project**

Run from repo root:
```
npx --yes create-expo-app@latest mobile --template blank-typescript --no-install
```

This creates `mobile/` with Expo Router already wired (blank-typescript template as of SDK 54+ includes Expo Router). Do NOT install deps yet; we edit `package.json` first.

- [ ] **Step 2: Install core runtime dependencies**

Run from `mobile/`:
```
npm install zustand @react-native-async-storage/async-storage @gorhom/bottom-sheet react-native-gesture-handler react-native-reanimated expo-haptics expo-clipboard expo-font @expo-google-fonts/poppins @expo-google-fonts/inter expo-splash-screen
```

Then run Expo's dep aligner to ensure versions match the installed SDK:
```
npx expo install --check
```
Approve any suggested version pins.

- [ ] **Step 3: Install NativeWind + Tailwind**

Run from `mobile/`:
```
npm install nativewind
npm install --save-dev tailwindcss@^3.4 prettier-plugin-tailwindcss
```

NativeWind v4 requires Tailwind 3.4+ (not 4). Install exactly that range.

- [ ] **Step 4: Create `mobile/tailwind.config.js` with Cofre palette**

Create `mobile/tailwind.config.js`:
```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: "#1B2A4A",
        "primary-light": "#3D5A88",
        accent: "#D9A441",
        "accent-soft": "#F4E7C7",
        action: "#FF6B4A",
        "action-soft": "#FFE1D8",
        success: "#1E9E6B",
        danger: "#D64545",
        bg: "#FAF8F5",
        surface: "#FFFFFF",
        ink: "#1A1A1A",
        "ink-muted": "#6B6F76",
        hairline: "#ECE7DE",
      },
      fontFamily: {
        heading: ["Poppins_600SemiBold"],
        "heading-bold": ["Poppins_700Bold"],
        body: ["Inter_400Regular"],
        "body-medium": ["Inter_500Medium"],
        "body-semi": ["Inter_600SemiBold"],
      },
      borderRadius: {
        card: "20px",
        pill: "999px",
      },
    },
  },
  plugins: [],
};
```

- [ ] **Step 5: Create `mobile/global.css`**

Create `mobile/global.css`:
```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

- [ ] **Step 6: Configure `mobile/babel.config.js`**

Replace the entire contents of `mobile/babel.config.js` with:
```js
module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
    plugins: [
      // Reanimated MUST be the last plugin.
      "react-native-reanimated/plugin",
    ],
  };
};
```

- [ ] **Step 7: Configure Metro with watchFolders for `shared/`**

Create `mobile/metro.config.js`:
```js
const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");
const path = require("path");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "..");

const config = getDefaultConfig(projectRoot);

// Watch the shared/ folder so Metro rebuilds when its files change.
config.watchFolders = [path.resolve(workspaceRoot, "shared")];

// Resolve modules from both mobile/node_modules and workspace root
// (node_modules may not exist at root but Metro tolerates missing paths).
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(workspaceRoot, "node_modules"),
];
config.resolver.disableHierarchicalLookup = true;

module.exports = withNativeWind(config, { input: "./global.css" });
```

- [ ] **Step 8: Configure `mobile/tsconfig.json` with `@shared/*` alias**

Replace the entire contents of `mobile/tsconfig.json` with:
```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"],
      "@shared/*": ["../shared/*"]
    }
  },
  "include": [
    "**/*.ts",
    "**/*.tsx",
    ".expo/types/**/*.ts",
    "expo-env.d.ts",
    "nativewind-env.d.ts"
  ]
}
```

- [ ] **Step 9: Create NativeWind type declarations**

Create `mobile/nativewind-env.d.ts`:
```ts
/// <reference types="nativewind/types" />
```

- [ ] **Step 10: Configure `mobile/app.json` with Cofre metadata**

Replace `mobile/app.json`. Full file:
```json
{
  "expo": {
    "name": "Cofre",
    "slug": "cofre",
    "scheme": "cofre",
    "version": "0.1.0",
    "orientation": "portrait",
    "userInterfaceStyle": "light",
    "icon": "./assets/icon.png",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#1B2A4A"
    },
    "assetBundlePatterns": ["**/*"],
    "ios": {
      "bundleIdentifier": "mx.cofre.app",
      "supportsTablet": false,
      "infoPlist": {
        "ITSAppUsesNonExemptEncryption": false
      }
    },
    "android": {
      "package": "mx.cofre.app",
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#1B2A4A"
      }
    },
    "plugins": [
      "expo-router",
      "expo-font",
      [
        "expo-splash-screen",
        {
          "backgroundColor": "#1B2A4A",
          "image": "./assets/splash.png",
          "resizeMode": "contain"
        }
      ]
    ],
    "experiments": {
      "typedRoutes": true
    }
  }
}
```

- [ ] **Step 11: Generate placeholder assets**

The scaffold provides default `icon.png`, `splash.png`, `adaptive-icon.png`. Leave them for now (they'll be replaced with Cofre-branded assets in Task 12). Just verify they exist:
```
ls mobile/assets/
```
Expected: at minimum `icon.png`, `splash.png`, `adaptive-icon.png`, `favicon.png`.

- [ ] **Step 12: Update root `.gitignore`**

Modify `.gitignore` at repo root. Add these lines at the end (grouped under a comment for clarity):
```
# Mobile / Expo
mobile/node_modules
mobile/.expo
mobile/dist
mobile/ios
mobile/android
mobile/web-build
```

- [ ] **Step 13: Import `global.css` in root layout so NativeWind styles apply**

The blank-typescript template usually creates `mobile/app/_layout.tsx` and `mobile/app/index.tsx`. Verify with `ls mobile/app/`. If those files don't exist, create a minimal `mobile/app/_layout.tsx`:
```tsx
import "../global.css";
import { Stack } from "expo-router";

export default function RootLayout() {
  return <Stack />;
}
```

And a minimal `mobile/app/index.tsx`:
```tsx
import { View, Text } from "react-native";

export default function Index() {
  return (
    <View className="flex-1 items-center justify-center bg-bg">
      <Text className="font-heading text-2xl text-primary">Cofre</Text>
    </View>
  );
}
```

If they already exist, ADD `import "../global.css";` as the first line of `_layout.tsx`.

- [ ] **Step 14: Boot Metro and verify no errors**

Run from `mobile/`:
```
npx expo start
```
Expected: Metro bundler starts, no red errors, QR code displayed. Kill with Ctrl+C after confirming.

If Metro fails with a "cannot find module" error for anything in `shared/`, verify Step 7's `metro.config.js` is correct. If it fails on NativeWind, verify Steps 4-6.

- [ ] **Step 15: Commit**

Run from repo root:
```bash
git add mobile/ .gitignore
git commit -m "feat(mobile): scaffold Expo project with NativeWind + shared metro config"
```

---

## Task 4: Root layout, auth gate, and login-lite screen

**Goal:** Wire the mobile store (backed by AsyncStorage), load Cofre fonts with a splash gate, gate the app on `hasSession`, and implement the login-lite `(auth)/index.tsx` screen. After this task, opening the app in Expo Go shows a splash, transitions to "Hola de nuevo" login-lite, and tapping "Continuar" navigates to a placeholder `(tabs)/inicio.tsx`.

**Files:**
- Create: `mobile/src/lib/store.ts` — instantiates `createAppStore` with AsyncStorage
- Create: `mobile/src/lib/haptics.ts` — thin wrapper on expo-haptics
- Modify: `mobile/app/_layout.tsx` — fonts, hydration, providers, auth gate, splash
- Delete or replace: `mobile/app/index.tsx` (if present from Task 3)
- Create: `mobile/app/(auth)/_layout.tsx` — Stack with `headerShown: false`
- Create: `mobile/app/(auth)/index.tsx` — login-lite screen
- Create: `mobile/app/(tabs)/_layout.tsx` — Placeholder Stack for now (real tabs in Task 5)
- Create: `mobile/app/(tabs)/inicio.tsx` — Placeholder text screen (real dashboard in Task 6)

**Interfaces:**
- Consumes: `createAppStore` from `@shared/lib/store` (Task 2); `AsyncStorage` from `@react-native-async-storage/async-storage`
- Produces:
  - `useAppStore` from `@/lib/store` — mobile-instantiated Zustand hook
  - `tap`, `decide`, `success` from `@/lib/haptics`
  - Auth gate that redirects to `/(auth)` when `hasSession === false` and to `/(tabs)/inicio` when true
  - `(auth)/index.tsx` login-lite screen

- [ ] **Step 1: Create `mobile/src/lib/store.ts` with AsyncStorage**

Create `mobile/src/lib/store.ts`:
```ts
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createJSONStorage } from "zustand/middleware";
import { createAppStore } from "@shared/lib/store";

export type { AppState } from "@shared/lib/store";

const storage = createJSONStorage(() => AsyncStorage);

export const useAppStore = createAppStore(storage);
```

- [ ] **Step 2: Create haptics wrapper**

Create `mobile/src/lib/haptics.ts`:
```ts
import * as Haptics from "expo-haptics";

export const tap = () => Haptics.selectionAsync();
export const decide = () =>
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
export const success = () =>
  Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
```

- [ ] **Step 3: Delete placeholder `mobile/app/index.tsx` if it exists**

Expo Router uses file-based routing. Having a top-level `app/index.tsx` conflicts with `(auth)/index.tsx` being the default when `hasSession === false`. Delete it:
```
rm mobile/app/index.tsx
```
(PowerShell: `Remove-Item mobile/app/index.tsx`.)

- [ ] **Step 4: Rewrite `mobile/app/_layout.tsx` with fonts + gate + providers**

Replace the entire contents of `mobile/app/_layout.tsx`:
```tsx
import "../global.css";
import { useEffect, useState } from "react";
import { Stack, useRouter, useSegments } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { BottomSheetModalProvider } from "@gorhom/bottom-sheet";
import {
  useFonts as usePoppins,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";
import {
  useFonts as useInter,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from "@expo-google-fonts/inter";
import { useAppStore } from "@/lib/store";

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [hydrated, setHydrated] = useState(false);
  const [poppinsLoaded] = usePoppins({
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });
  const [interLoaded] = useInter({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });
  const hasSession = useAppStore((s) => s.hasSession);
  const router = useRouter();
  const segments = useSegments();

  useEffect(() => {
    const unsub = useAppStore.persist.onFinishHydration(() =>
      setHydrated(true),
    );
    if (useAppStore.persist.hasHydrated()) setHydrated(true);
    return unsub;
  }, []);

  const ready = hydrated && poppinsLoaded && interLoaded;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync().catch(() => {});
  }, [ready]);

  useEffect(() => {
    if (!ready) return;
    const inAuthGroup = segments[0] === "(auth)";
    if (!hasSession && !inAuthGroup) {
      router.replace("/(auth)");
    } else if (hasSession && inAuthGroup) {
      router.replace("/(tabs)/inicio");
    }
  }, [ready, hasSession, segments, router]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <BottomSheetModalProvider>
          <Stack screenOptions={{ headerShown: false }} />
        </BottomSheetModalProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
```

- [ ] **Step 5: Create auth stack layout**

Create `mobile/app/(auth)/_layout.tsx`:
```tsx
import { Stack } from "expo-router";

export default function AuthLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
```

- [ ] **Step 6: Create login-lite screen**

Create `mobile/app/(auth)/index.tsx`:
```tsx
import { View, Text, Pressable } from "react-native";
import { useRouter } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import Svg, { Rect, Circle, Path } from "react-native-svg";
import { useAppStore } from "@/lib/store";

export default function AuthIndex() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const setSession = useAppStore((s) => s.setSession);

  const firstName = user.name.split(" ")[0];

  function handleContinue() {
    setSession(true);
    router.replace("/(tabs)/inicio");
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 px-6 pt-16 pb-8">
        <View className="flex-1 justify-center">
          <Svg width={56} height={56} viewBox="0 0 32 32">
            <Rect x="2" y="8" width="28" height="20" rx="4" fill="#1B2A4A" />
            <Rect x="2" y="8" width="28" height="6" rx="4" fill="#D9A441" />
            <Circle cx="16" cy="20" r="3" fill="#D9A441" />
            <Path
              d="M10 8V6a6 6 0 0 1 12 0v2"
              stroke="#1B2A4A"
              strokeWidth={2.5}
              strokeLinecap="round"
            />
          </Svg>
          <Text className="mt-6 font-heading-bold text-3xl text-primary">
            Hola de nuevo.
          </Text>
          <Text className="mt-2 font-body text-base text-ink-muted">
            Bienvenida a Cofre, {firstName}.
          </Text>
        </View>

        <Pressable
          onPress={handleContinue}
          className="rounded-2xl bg-primary active:bg-primary-light py-4"
        >
          <Text className="text-center font-body-semi text-white text-base">
            Continuar como {firstName}
          </Text>
        </Pressable>
        <Text className="mt-3 text-center text-xs text-ink-muted font-body">
          Demo interactiva · sin cuenta real
        </Text>
      </View>
    </SafeAreaView>
  );
}
```

- [ ] **Step 7: Install react-native-svg (needed for the login logo)**

Run from `mobile/`:
```
npx expo install react-native-svg
```

- [ ] **Step 8: Create placeholder tabs layout + inicio screen**

Create `mobile/app/(tabs)/_layout.tsx`:
```tsx
import { Stack } from "expo-router";

// Task 5 replaces this Stack with a real Tabs navigator.
export default function TabsLayout() {
  return <Stack screenOptions={{ headerShown: false }} />;
}
```

Create `mobile/app/(tabs)/inicio.tsx`:
```tsx
import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAppStore } from "@/lib/store";

// Task 6 replaces this placeholder with the real dashboard.
export default function InicioPlaceholder() {
  const reset = useAppStore((s) => s.reset);
  return (
    <SafeAreaView className="flex-1 bg-bg items-center justify-center">
      <Text className="font-heading-bold text-2xl text-primary">
        Dashboard (Task 6)
      </Text>
      <Pressable
        onPress={() => reset()}
        className="mt-6 rounded-full bg-primary px-4 py-2"
      >
        <Text className="text-white font-body-semi">Reset session (dev)</Text>
      </Pressable>
    </SafeAreaView>
  );
}
```

- [ ] **Step 9: Boot and verify in Expo Go**

Run from `mobile/`:
```
npx expo start
```

On your phone (Expo Go app installed): scan the QR.

Expected user experience:
1. Splash Cofre (blue background, whatever icon.png shows) appears
2. Transitions to login-lite: "Hola de nuevo." heading, "Bienvenida a Cofre, Ana." subtitle, "Continuar como Ana" primary button
3. Tap Continuar → placeholder dashboard "Dashboard (Task 6)"
4. Kill the app in Expo Go, reopen → goes straight to the placeholder dashboard (session persisted via AsyncStorage)
5. Tap "Reset session (dev)" → immediately redirects back to login-lite

If any step fails, check the terminal for Metro errors. Common issues:
- Metro can't resolve `@shared/*` → verify `mobile/tsconfig.json` paths + `metro.config.js` watchFolders
- Fonts don't load → verify Step 4's font imports match the `tailwind.config.js` font family names
- Redirect loop → verify Step 4's auth-gate effect only runs when `ready` is true

Kill Metro with Ctrl+C.

- [ ] **Step 10: Commit**

Run from repo root:
```bash
git add mobile/src/lib/ mobile/app/
git commit -m "feat(mobile): root layout, auth gate, login-lite screen"
```

---

## Task 5: Tab bar + placeholder tabs (Remesas, Ahorro, Invertir, Tú)

**Goal:** Replace the placeholder Stack in `(tabs)/_layout.tsx` with a real Tabs navigator (5 tabs). Create placeholder screens for Remesas, Ahorro, Invertir, Tú so navigation is complete. Wire "Reiniciar demo" in Tú tab. After this task, all 5 tabs are navigable, Tú has a working reset button, and Invertir/Tú carry the required disclaimer/waitlist.

**Files:**
- Modify: `mobile/app/(tabs)/_layout.tsx` — Tabs navigator with 5 tabs + icons
- Modify: `mobile/app/(tabs)/inicio.tsx` — keep placeholder text (real work in Task 6)
- Create: `mobile/app/(tabs)/remesas.tsx` — placeholder (real work in Task 11)
- Create: `mobile/app/(tabs)/ahorro.tsx` — placeholder (real work in Task 8)
- Create: `mobile/app/(tabs)/invertir.tsx` — placeholder screen with disclaimer
- Create: `mobile/app/(tabs)/tu.tsx` — placeholder + reset demo button
- Create: `mobile/src/components/app/placeholder-screen.tsx` — shared component

**Interfaces:**
- Consumes: `useAppStore` from `@/lib/store` (Task 4)
- Produces:
  - `<PlaceholderScreen title icon description bullets waitlistKey />` component
  - 5-tab bottom bar visible on all `(tabs)/*` screens
  - Working `/(tabs)/tu` reset flow: reset store → auth gate redirects to `(auth)`

- [ ] **Step 1: Create the shared PlaceholderScreen component**

Create `mobile/src/components/app/placeholder-screen.tsx`:
```tsx
import { useState } from "react";
import { View, Text, TextInput, Pressable } from "react-native";
import { useAppStore } from "@/lib/store";

type Props = {
  title: string;
  icon: string;
  description: string;
  bullets: string[];
  waitlistKey: "invertir" | "tu";
};

export function PlaceholderScreen({
  title,
  icon,
  description,
  bullets,
  waitlistKey,
}: Props) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const addToWaitlist = useAppStore((s) => s.addToWaitlist);
  const currentEmail = useAppStore((s) => s.waitlist[waitlistKey]);

  function submit() {
    if (!email.includes("@")) return;
    addToWaitlist(waitlistKey, email);
    setSubmitted(true);
  }

  return (
    <View className="px-5 pt-10 pb-6">
      <View className="w-16 h-16 rounded-2xl bg-accent-soft items-center justify-center">
        <Text className="text-3xl">{icon}</Text>
      </View>
      <Text className="mt-6 font-heading-bold text-3xl text-primary">
        {title}
      </Text>
      <Text className="mt-2 font-body text-base text-ink-muted">
        {description}
      </Text>

      <View className="mt-6">
        {bullets.map((b) => (
          <View key={b} className="flex-row gap-2 mb-2">
            <Text className="font-body-semi text-accent">✓</Text>
            <Text className="font-body text-sm text-ink flex-1">{b}</Text>
          </View>
        ))}
      </View>

      {currentEmail || submitted ? (
        <View className="mt-8 rounded-2xl bg-success/10 border border-success/30 p-4">
          <Text className="font-body-medium text-sm text-success">
            ¡Listo! Te avisamos en {currentEmail ?? email}
          </Text>
        </View>
      ) : (
        <View className="mt-8">
          <Text className="font-body-medium text-sm text-ink mb-2">
            Avísame cuando esté listo
          </Text>
          <View className="flex-row gap-2">
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="tu@correo.com"
              placeholderTextColor="#6B6F76"
              autoCapitalize="none"
              keyboardType="email-address"
              className="flex-1 rounded-xl border border-hairline bg-surface px-3 py-3 font-body text-sm text-ink"
            />
            <Pressable
              onPress={submit}
              className="rounded-xl bg-primary px-4 py-3"
            >
              <Text className="font-body-semi text-white text-sm">Avísame</Text>
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}
```

- [ ] **Step 2: Rewrite `mobile/app/(tabs)/_layout.tsx` as Tabs navigator**

Replace the entire contents:
```tsx
import { Tabs } from "expo-router";
import { View, Text } from "react-native";

function TabIcon({ symbol, active }: { symbol: string; active: boolean }) {
  return (
    <View className="items-center justify-center">
      <Text
        className={`text-lg ${active ? "text-primary" : "text-ink-muted"}`}
      >
        {symbol}
      </Text>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopColor: "#ECE7DE",
        },
        tabBarActiveTintColor: "#1B2A4A",
        tabBarInactiveTintColor: "#6B6F76",
        tabBarLabelStyle: { fontFamily: "Inter_500Medium", fontSize: 10 },
      }}
    >
      <Tabs.Screen
        name="inicio"
        options={{
          title: "Inicio",
          tabBarIcon: ({ focused }) => <TabIcon symbol="◉" active={focused} />,
        }}
      />
      <Tabs.Screen
        name="remesas"
        options={{
          title: "Remesas",
          tabBarIcon: ({ focused }) => <TabIcon symbol="↔" active={focused} />,
        }}
      />
      <Tabs.Screen
        name="ahorro"
        options={{
          title: "Ahorro",
          tabBarIcon: ({ focused }) => <TabIcon symbol="◈" active={focused} />,
        }}
      />
      <Tabs.Screen
        name="invertir"
        options={{
          title: "Invertir",
          tabBarIcon: ({ focused }) => <TabIcon symbol="▲" active={focused} />,
        }}
      />
      <Tabs.Screen
        name="tu"
        options={{
          title: "Tú",
          tabBarIcon: ({ focused }) => <TabIcon symbol="☺" active={focused} />,
        }}
      />
    </Tabs>
  );
}
```

- [ ] **Step 3: Placeholder for Remesas tab (real content in Task 11)**

Create `mobile/app/(tabs)/remesas.tsx`:
```tsx
import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Task 11 replaces this placeholder with the historial screen.
export default function RemesasPlaceholder() {
  return (
    <SafeAreaView className="flex-1 bg-bg items-center justify-center">
      <Text className="font-heading-bold text-2xl text-primary">
        Remesas (Task 11)
      </Text>
    </SafeAreaView>
  );
}
```

- [ ] **Step 4: Placeholder for Ahorro tab (real content in Task 8)**

Create `mobile/app/(tabs)/ahorro.tsx`:
```tsx
import { View, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Task 8 replaces this placeholder with the CETES overview.
export default function AhorroPlaceholder() {
  return (
    <SafeAreaView className="flex-1 bg-bg items-center justify-center">
      <Text className="font-heading-bold text-2xl text-primary">
        Ahorro (Task 8)
      </Text>
    </SafeAreaView>
  );
}
```

- [ ] **Step 5: Invertir placeholder screen with disclaimer**

Create `mobile/app/(tabs)/invertir.tsx`:
```tsx
import { ScrollView, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PlaceholderScreen } from "@/components/app/placeholder-screen";

export default function Invertir() {
  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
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
        <Text className="px-5 pt-4 font-body text-[10px] text-ink-muted">
          Invertir conlleva riesgos, incluyendo la posible pérdida del capital.
          Rendimientos pasados no garantizan resultados futuros.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
```

- [ ] **Step 6: Tú placeholder + Reiniciar demo button**

Create `mobile/app/(tabs)/tu.tsx`:
```tsx
import { ScrollView, View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PlaceholderScreen } from "@/components/app/placeholder-screen";
import { useAppStore } from "@/lib/store";

export default function Tu() {
  const reset = useAppStore((s) => s.reset);

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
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
        <View className="px-5 pt-6">
          <Pressable
            onPress={() => reset()}
            className="rounded-2xl border border-danger/40 py-3 active:bg-danger/5"
          >
            <Text className="text-center font-body-semi text-danger">
              Reiniciar demo
            </Text>
          </Pressable>
          <Text className="mt-2 text-center text-[10px] text-ink-muted font-body">
            Borra saldo, movimientos, posiciones y sesión. Vuelve al estado inicial.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
```

Note: `reset()` sets `hasSession: false`, and the root layout's auth-gate effect (Task 4 Step 4) then redirects to `(auth)`. Nothing else needed here.

- [ ] **Step 7: Boot and verify in Expo Go**

Run from `mobile/`:
```
npx expo start
```

Rescan QR in Expo Go. Expected:
1. Splash → login-lite (if no session persisted) OR straight to dashboard (if session persisted from Task 4 test)
2. Tab bar visible at bottom with 5 icons (◉ ↔ ◈ ▲ ☺)
3. Tap "Remesas" tab → placeholder text
4. Tap "Ahorro" → placeholder text
5. Tap "Invertir" → real placeholder screen with 3 bullets + email input + disclaimer at bottom
6. Enter email `test@test.com` in Invertir → tap Avísame → confirmation card shows
7. Tap "Tú" tab → placeholder + "Reiniciar demo" button
8. Tap Reiniciar demo → app redirects to login-lite (hasSession false)
9. Tap Continuar → back to inicio placeholder, tab bar visible

Kill Metro.

- [ ] **Step 8: Commit**

Run from repo root:
```bash
git add mobile/app/\(tabs\)/ mobile/src/components/
git commit -m "feat(mobile): tab bar + placeholders for Invertir and Tú (with reset)"
```

Windows note: if the backslash escaping of `(tabs)` in git add doesn't work in PowerShell, use `git add mobile/app/*/` and confirm the diff before commit.

---

## Task 6: Dashboard `/inicio` — balance, quick actions, movements, simular

**Goal:** Replace the placeholder inicio with the real dashboard: greeting, balance card (haptic-free), 4 quick actions with haptic tap, "Simular remesa recibida (demo)" button (30-min gate), movements list (last 5). Recibir quick action navigates to `/recibir` after firing `receiveRemittance()`. Uses store selectors correctly — no array-slicing in selectors.

**Files:**
- Modify: `mobile/app/(tabs)/inicio.tsx` — full dashboard implementation

**Interfaces:**
- Consumes: `useAppStore` (Task 4), `tap` from `@/lib/haptics` (Task 4), `formatMXN`, `formatMXNCents` from `@shared/lib/format` (Task 1)
- Produces: functioning dashboard that reads current store state

- [ ] **Step 1: Replace `mobile/app/(tabs)/inicio.tsx` with real dashboard**

Full replacement:
```tsx
import { useMemo } from "react";
import { ScrollView, View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, Link } from "expo-router";
import { useAppStore } from "@/lib/store";
import { tap } from "@/lib/haptics";
import { formatMXN, formatMXNCents } from "@shared/lib/format";

type QuickAction = {
  label: string;
  icon: string;
  href?: string;
  onPress?: () => void;
  tint: string;
  fg: string;
};

function movementIcon(type: string) {
  if (type === "remittance_received") return "↙";
  if (type === "remittance_sent") return "↗";
  if (type === "cetes_buy") return "◈";
  return "＋";
}

export default function Inicio() {
  const router = useRouter();
  const user = useAppStore((s) => s.user);
  const balance = useAppStore((s) => s.balance);
  const allMovements = useAppStore((s) => s.movements);
  const lastReceivedAt = useAppStore((s) => s.lastReceivedAt);
  const receive = useAppStore((s) => s.receiveRemittance);

  const movements = useMemo(() => allMovements.slice(0, 5), [allMovements]);

  const canSimulate =
    !lastReceivedAt || Date.now() - lastReceivedAt > 30 * 60 * 1000;

  function handleSimulate() {
    if (!canSimulate) return;
    tap();
    receive();
    setTimeout(() => router.push("/recibir"), 400);
  }

  const actions: QuickAction[] = [
    {
      label: "Enviar",
      icon: "↗",
      href: "/enviar/step1",
      tint: "bg-action-soft",
      fg: "text-action",
    },
    {
      label: "Recibir",
      icon: "↙",
      onPress: handleSimulate,
      tint: "bg-action-soft",
      fg: "text-action",
    },
    {
      label: "Ahorrar",
      icon: "◈",
      href: "/(tabs)/ahorro",
      tint: "bg-accent-soft",
      fg: "text-accent",
    },
    {
      label: "Invertir",
      icon: "▲",
      href: "/(tabs)/invertir",
      tint: "bg-accent-soft",
      fg: "text-accent",
    },
  ];

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View className="px-5 pt-6">
          {/* Greeting */}
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="font-body text-sm text-ink-muted">
                Hola, {user.name.split(" ")[0]} 👋
              </Text>
              <Text className="font-body text-xs text-ink-muted mt-0.5">
                {user.city}
              </Text>
            </View>
            <Link href="/(tabs)/tu" asChild>
              <Pressable className="w-10 h-10 rounded-full bg-primary/10 items-center justify-center">
                <Text className="font-heading-bold text-sm text-primary">
                  {user.initials}
                </Text>
              </Pressable>
            </Link>
          </View>

          {/* Balance card */}
          <View className="mt-6 rounded-3xl bg-primary p-5">
            <Text className="font-body text-xs text-white/60 uppercase tracking-wider">
              Saldo total
            </Text>
            <Text className="mt-1 font-heading-bold text-3xl text-white">
              {formatMXNCents(balance.mxn)}
            </Text>
            <Text className="text-xs text-white/50 mt-1 font-body">MXN</Text>
          </View>

          {/* Quick actions */}
          <View className="mt-6 flex-row justify-between">
            {actions.map((a) => {
              const content = (
                <>
                  <View
                    className={`w-14 h-14 rounded-2xl ${a.tint} items-center justify-center`}
                  >
                    <Text className={`font-heading-bold text-xl ${a.fg}`}>
                      {a.icon}
                    </Text>
                  </View>
                  <Text className="mt-2 text-xs text-ink font-body">
                    {a.label}
                  </Text>
                </>
              );
              if (a.href) {
                return (
                  <Link key={a.label} href={a.href as never} asChild>
                    <Pressable
                      className="items-center flex-1"
                      onPress={() => tap()}
                    >
                      {content}
                    </Pressable>
                  </Link>
                );
              }
              return (
                <Pressable
                  key={a.label}
                  onPress={a.onPress}
                  className="items-center flex-1"
                >
                  {content}
                </Pressable>
              );
            })}
          </View>

          {/* Simular remesa recibida */}
          {canSimulate && (
            <Pressable
              onPress={handleSimulate}
              className="mt-6 rounded-2xl bg-accent-soft border border-accent/30 py-3"
            >
              <Text className="text-center font-body-medium text-sm text-primary">
                🎬 Simular remesa recibida (demo)
              </Text>
            </Pressable>
          )}

          {/* Movements */}
          <View className="mt-8">
            <Text className="font-body-semi text-xs text-ink-muted uppercase tracking-wider">
              Movimientos recientes
            </Text>
            <View className="mt-3">
              {movements.map((mv) => (
                <View
                  key={mv.id}
                  className="flex-row items-center justify-between py-2"
                >
                  <View className="flex-row items-center gap-3">
                    <View
                      className={`w-10 h-10 rounded-xl items-center justify-center ${
                        mv.amount >= 0
                          ? "bg-success/10"
                          : "bg-primary/10"
                      }`}
                    >
                      <Text
                        className={`text-lg ${
                          mv.amount >= 0 ? "text-success" : "text-primary"
                        }`}
                      >
                        {movementIcon(mv.type)}
                      </Text>
                    </View>
                    <View>
                      <Text className="font-body-medium text-sm text-ink">
                        {mv.counterparty}
                      </Text>
                      <Text className="font-body text-xs text-ink-muted">
                        {new Date(mv.timestamp).toLocaleDateString("es-MX", {
                          day: "numeric",
                          month: "short",
                        })}
                      </Text>
                    </View>
                  </View>
                  <Text
                    className={`font-body-semi text-sm ${
                      mv.amount >= 0 ? "text-success" : "text-ink"
                    }`}
                  >
                    {mv.amount >= 0 ? "+" : ""}
                    {formatMXN(mv.amount)}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
```

**Zustand selector rule reminder:** the selector for `movements` returns the WHOLE array (`s.movements`). We derive `.slice(0, 5)` in a `useMemo`. Do NOT do `useAppStore((s) => s.movements.slice(0, 5))` — that returns a new array each call and triggers the React #185 loop we fixed in web.

- [ ] **Step 2: Boot and verify in Expo Go**

Run from `mobile/`:
```
npx expo start
```

Expected:
1. Dashboard renders: greeting "Hola, Ana 👋", city, initials avatar top right, primary saldo card `$12,480.50`, 4 quick actions (coral for Enviar/Recibir, dorado for Ahorrar/Invertir), simular button, 3 seed movements
2. Tap Enviar/Ahorrar/Invertir → navigates to placeholder screen (Enviar to enviar/step1 which 404s — Task 10 creates it — Ahorrar to placeholder from Task 5, Invertir to real placeholder)
3. Tap "Recibir" or "Simular remesa recibida (demo)" → feel a haptic tap → 400ms later navigates to `/recibir` (which 404s — Task 7 creates it)
4. Balance card is NOT haptic-triggered on tap (just visual)
5. Refresh app in Expo Go, state persists

Kill Metro.

- [ ] **Step 3: Commit**

```bash
git add mobile/app/\(tabs\)/inicio.tsx
git commit -m "feat(mobile): real dashboard with balance, quick actions, movements"
```

---

## Task 7: Recibir screen (signature moment)

**Goal:** Implement `/recibir` — the signature moment. Card with received amount (bg-action coral) + card with CETES upsell (bg-accent-soft) containing exact title `🌱 Aparta el 10% en CETES`, projection, and two buttons. "Sí, apartar $X" fires haptic-medium + navigates to `/ahorro/comprar?monto=X&origen=remesa`. Includes verbatim disclaimer at bottom.

**Files:**
- Create: `mobile/app/recibir.tsx`

**Interfaces:**
- Consumes: `useAppStore` (Task 4), `decide` from `@/lib/haptics` (Task 4), `formatMXN` from `@shared/lib/format` (Task 1), `estimateCetesGrowth`, `CETES_ANNUAL_RATE` from `@shared/lib/cetes` (Task 1)
- Produces: `/recibir` route reachable via router.push from inicio's Simular button (Task 6). Later, Task 10 (Enviar wizard) does not touch this; Task 11 (Remesas) has a "Simular recepción" link that also ends up here after `/(tabs)/inicio`.

- [ ] **Step 1: Create `mobile/app/recibir.tsx`**

Full file:
```tsx
import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { useAppStore } from "@/lib/store";
import { decide } from "@/lib/haptics";
import { formatMXN } from "@shared/lib/format";
import { estimateCetesGrowth, CETES_ANNUAL_RATE } from "@shared/lib/cetes";

export default function Recibir() {
  const router = useRouter();
  const movements = useAppStore((s) => s.movements);
  const lastReceived = movements.find(
    (m) => m.type === "remittance_received",
  );

  const received = lastReceived?.amount ?? 4200;
  const tenPct = Math.round(received * 0.1);
  const { future } = estimateCetesGrowth(tenPct, 365, CETES_ANNUAL_RATE);

  function handleApartar() {
    decide();
    router.push(`/ahorro/comprar?monto=${tenPct}&origen=remesa` as never);
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 px-5 pt-6">
        {/* Received card — coral (remittances) */}
        <View className="rounded-3xl bg-action p-6 items-center">
          <View className="w-14 h-14 rounded-2xl bg-white/20 items-center justify-center">
            <Text className="text-2xl text-white">↙</Text>
          </View>
          <Text className="mt-4 font-body-semi text-xs text-white/70 uppercase tracking-wider">
            Dinero recibido
          </Text>
          <Text className="mt-1 font-heading-bold text-4xl text-white">
            {formatMXN(received)}
          </Text>
          <Text className="mt-1 font-body text-sm text-white/80">
            De: {lastReceived?.counterparty ?? "Carlos"}
          </Text>
        </View>

        {/* CETES upsell — accent-soft (savings) — SIGNATURE MOMENT */}
        <View className="mt-6 rounded-3xl bg-accent-soft border border-accent/30 p-5">
          <Text className="font-heading-bold text-lg text-primary">
            🌱 Aparta el 10% en CETES
          </Text>
          <Text className="mt-2 font-body text-sm text-primary/80">
            Con {formatMXN(tenPct)} podrías tener {formatMXN(future)} en 12
            meses.
          </Text>
          <View className="mt-5 gap-2">
            <Pressable
              onPress={handleApartar}
              className="rounded-2xl bg-primary py-3 active:bg-primary-light"
            >
              <Text className="text-center font-body-semi text-white">
                Sí, apartar {formatMXN(tenPct)}
              </Text>
            </Pressable>
            <Link href="/(tabs)/inicio" asChild>
              <Pressable className="rounded-2xl border border-primary/20 py-3 active:bg-primary/5">
                <Text className="text-center font-body-medium text-primary">
                  Ahora no
                </Text>
              </Pressable>
            </Link>
          </View>
        </View>

        <Text className="mt-6 text-center font-body text-[10px] text-ink-muted">
          Invertir conlleva riesgos, incluyendo la posible pérdida del capital.
          Rendimientos pasados no garantizan resultados futuros.
        </Text>
      </View>
    </SafeAreaView>
  );
}
```

- [ ] **Step 2: Boot and verify signature loop in Expo Go**

Run `npx expo start` from `mobile/`.

Expected:
1. Dashboard → tap Simular remesa recibida → wait 400ms → recibir loads
2. Coral card "Dinero recibido $4,200 De: Carlos"
3. Accent-soft card "🌱 Aparta el 10% en CETES", subtitle "Con $420 podrías tener $464 en 12 meses"
4. "Sí, apartar $420" button (primary) — tap: feel a haptic medium impact
5. After tap, navigates to `/ahorro/comprar?monto=420&origen=remesa` (404s — Task 8 creates it)
6. Tap "Ahora no" → back to inicio
7. Verbatim disclaimer visible below

Verify on the dashboard afterwards that the balance jumped ($16,680.50) and a new remittance_received movement appears.

Kill Metro.

- [ ] **Step 3: Commit**

```bash
git add mobile/app/recibir.tsx
git commit -m "feat(mobile): recibir screen with signature CETES upsell"
```

---

## Task 8: Ahorro overview `/(tabs)/ahorro` + Comprar `/ahorro/comprar` with bottom sheet tenor picker

**Goal:** Implement real Ahorro overview (total apartado, positions list, disclaimer), and Comprar screen with native slider for monto and `@gorhom/bottom-sheet` for tenor selection (28/91/182/364 días). Includes projection preview inside the sheet per option. Comprar button calls `buyCetes()` and navigates to confirmacion. `initialAmount` supports the deep-link from Task 7 (`?monto=420&origen=remesa`).

**Files:**
- Modify: `mobile/app/(tabs)/ahorro.tsx` — real overview
- Create: `mobile/app/ahorro/comprar.tsx` — simulator + bottom sheet
- Create: `mobile/src/components/app/tenor-sheet.tsx` — bottom sheet component

**Interfaces:**
- Consumes: `useAppStore` (Task 4), `formatMXN` from `@shared/lib/format`, `estimateCetesGrowth`, `CETES_ANNUAL_RATE`, `CetesTenor` from `@shared/lib/cetes`, `BottomSheetModal` from `@gorhom/bottom-sheet`
- Produces:
  - `<TenorSheet ref amount onSelect />` — bottom sheet component with imperative ref API
  - `/(tabs)/ahorro` — overview screen
  - `/ahorro/comprar?monto=X&origen=remesa` — comprar screen; on buy navigates to `/ahorro/confirmacion?id=<id>`

- [ ] **Step 1: Install `@react-native-community/slider`**

Run from `mobile/`:
```
npx expo install @react-native-community/slider
```

- [ ] **Step 2: Create TenorSheet component**

Create `mobile/src/components/app/tenor-sheet.tsx`:
```tsx
import { forwardRef, useCallback, useMemo } from "react";
import { View, Text, Pressable } from "react-native";
import BottomSheet, {
  BottomSheetBackdrop,
  BottomSheetModal,
  type BottomSheetBackdropProps,
} from "@gorhom/bottom-sheet";
import { estimateCetesGrowth, CETES_ANNUAL_RATE, type CetesTenor } from "@shared/lib/cetes";
import { formatMXN } from "@shared/lib/format";

type Props = {
  amount: number;
  onSelect: (tenor: CetesTenor) => void;
  current: CetesTenor;
};

const OPTIONS: CetesTenor[] = [28, 91, 182, 364];

export const TenorSheet = forwardRef<BottomSheetModal, Props>(
  ({ amount, onSelect, current }, ref) => {
    const snapPoints = useMemo(() => ["40%"], []);

    const renderBackdrop = useCallback(
      (props: BottomSheetBackdropProps) => (
        <BottomSheetBackdrop
          {...props}
          appearsOnIndex={0}
          disappearsOnIndex={-1}
          opacity={0.5}
        />
      ),
      [],
    );

    return (
      <BottomSheetModal
        ref={ref}
        snapPoints={snapPoints}
        backdropComponent={renderBackdrop}
        backgroundStyle={{ backgroundColor: "#FFFFFF" }}
        handleIndicatorStyle={{ backgroundColor: "#ECE7DE" }}
      >
        <View className="px-5 pt-2 pb-6">
          <Text className="font-heading-bold text-xl text-primary">
            Elige el plazo
          </Text>
          <Text className="mt-1 font-body text-sm text-ink-muted">
            Puedes retirar antes; los intereses se calculan por día.
          </Text>
          <View className="mt-4 gap-2">
            {OPTIONS.map((t) => {
              const { gain } = estimateCetesGrowth(amount, t, CETES_ANNUAL_RATE);
              const active = t === current;
              return (
                <Pressable
                  key={t}
                  onPress={() => onSelect(t)}
                  className={`rounded-2xl border p-4 flex-row items-center justify-between ${
                    active
                      ? "border-primary bg-primary/5"
                      : "border-hairline bg-white"
                  }`}
                >
                  <View>
                    <Text className="font-heading-bold text-lg text-primary">
                      {t} días
                    </Text>
                    <Text className="font-body text-xs text-ink-muted">
                      Vencimiento en {t} días
                    </Text>
                  </View>
                  <Text className="font-body-semi text-sm text-success">
                    +{formatMXN(gain)}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </BottomSheetModal>
    );
  },
);
TenorSheet.displayName = "TenorSheet";
```

- [ ] **Step 3: Real ahorro overview**

Replace `mobile/app/(tabs)/ahorro.tsx`:
```tsx
import { ScrollView, View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link } from "expo-router";
import { useAppStore } from "@/lib/store";
import { formatMXN } from "@shared/lib/format";

export default function Ahorro() {
  const positions = useAppStore((s) => s.cetesPositions);
  const totalPrincipal = positions.reduce((a, p) => a + p.principal, 0);
  const totalYield = positions.reduce((a, p) => a + p.estimatedYield, 0);

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View className="px-5 pt-6">
          <Text className="font-body-semi text-sm text-accent uppercase tracking-wider">
            Ahorro
          </Text>
          <Text className="mt-1 font-heading-bold text-3xl text-primary">
            Tu dinero, trabajando.
          </Text>

          <View className="mt-6 rounded-3xl bg-primary p-5">
            <Text className="font-body text-xs text-white/60 uppercase tracking-wider">
              Total en CETES
            </Text>
            <Text className="mt-1 font-heading-bold text-3xl text-white">
              {formatMXN(totalPrincipal)}
            </Text>
            <Text className="mt-1 font-body text-xs text-accent">
              + {formatMXN(totalYield)} rendimiento estimado
            </Text>
          </View>

          <Link href="/ahorro/comprar" asChild>
            <Pressable className="mt-6 rounded-2xl bg-accent py-4 active:opacity-90">
              <Text className="text-center font-body-semi text-primary">
                Comprar CETES
              </Text>
            </Pressable>
          </Link>

          {positions.length > 0 && (
            <View className="mt-8">
              <Text className="font-body-semi text-xs text-ink-muted uppercase tracking-wider">
                Tus posiciones
              </Text>
              <View className="mt-3 gap-2">
                {positions.map((p) => (
                  <View
                    key={p.id}
                    className="rounded-2xl bg-surface border border-hairline p-4"
                  >
                    <View className="flex-row justify-between items-baseline">
                      <Text className="font-body-medium text-primary">
                        CETES {p.tenor} días
                      </Text>
                      <Text className="font-body-semi text-primary">
                        {formatMXN(p.principal)}
                      </Text>
                    </View>
                    <View className="flex-row justify-between items-baseline mt-1">
                      <Text className="font-body text-xs text-ink-muted">
                        Vence:{" "}
                        {new Date(p.maturityAt).toLocaleDateString("es-MX", {
                          day: "numeric",
                          month: "short",
                        })}
                      </Text>
                      <Text className="font-body text-xs text-success">
                        + {formatMXN(p.estimatedYield)}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}

          <Text className="mt-8 font-body text-[10px] text-ink-muted">
            Invertir conlleva riesgos, incluyendo la posible pérdida del capital.
            Rendimientos pasados no garantizan resultados futuros. Tasa
            referencial 10.4% anual.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
```

- [ ] **Step 4: Create Comprar screen with bottom sheet tenor picker**

Create `mobile/app/ahorro/comprar.tsx`:
```tsx
import { useMemo, useRef, useState, useEffect } from "react";
import { View, Text, Pressable } from "react-native";
import Slider from "@react-native-community/slider";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, useLocalSearchParams, useRouter } from "expo-router";
import type { BottomSheetModal } from "@gorhom/bottom-sheet";
import { useAppStore } from "@/lib/store";
import { formatMXN } from "@shared/lib/format";
import { estimateCetesGrowth, CETES_ANNUAL_RATE, type CetesTenor } from "@shared/lib/cetes";
import { TenorSheet } from "@/components/app/tenor-sheet";

export default function Comprar() {
  const router = useRouter();
  const params = useLocalSearchParams<{ monto?: string; origen?: string }>();
  const buy = useAppStore((s) => s.buyCetes);

  const initialAmount = Number(params.monto) || 1000;
  const [amount, setAmount] = useState(initialAmount);
  const [tenor, setTenor] = useState<CetesTenor>(91);
  const sheetRef = useRef<BottomSheetModal>(null);

  useEffect(() => {
    setAmount(Number(params.monto) || 1000);
  }, [params.monto]);

  const { future, gain } = useMemo(
    () => estimateCetesGrowth(amount, tenor, CETES_ANNUAL_RATE),
    [amount, tenor],
  );

  function handleBuy() {
    const pos = buy(amount, tenor);
    router.replace(`/ahorro/confirmacion?id=${pos.id}` as never);
  }

  function openSheet() {
    sheetRef.current?.present();
  }

  function handleTenorSelect(t: CetesTenor) {
    setTenor(t);
    sheetRef.current?.dismiss();
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 px-5 pt-6">
        <Link href="/(tabs)/ahorro" asChild>
          <Pressable>
            <Text className="font-body text-sm text-ink-muted">← Atrás</Text>
          </Pressable>
        </Link>
        <Text className="mt-4 font-heading-bold text-2xl text-primary">
          Comprar CETES
        </Text>
        <Text className="mt-1 font-body text-sm text-ink-muted">
          Elige monto y plazo. Puedes retirar tu dinero cuando lo necesites.
        </Text>

        <View className="mt-6 rounded-3xl bg-surface border border-hairline p-5">
          <Text className="font-body-medium text-sm text-ink">
            Monto a apartar
          </Text>
          <Text className="mt-2 font-heading-bold text-3xl text-primary">
            {formatMXN(amount)}
          </Text>
          <Slider
            style={{ marginTop: 12, width: "100%", height: 40 }}
            minimumValue={100}
            maximumValue={100000}
            step={100}
            value={amount}
            onValueChange={setAmount}
            minimumTrackTintColor="#D9A441"
            maximumTrackTintColor="#ECE7DE"
            thumbTintColor="#D9A441"
          />
          <View className="flex-row justify-between">
            <Text className="font-body text-xs text-ink-muted">$100</Text>
            <Text className="font-body text-xs text-ink-muted">$100,000</Text>
          </View>

          <Text className="mt-6 font-body-medium text-sm text-ink">Plazo</Text>
          <Pressable
            onPress={openSheet}
            className="mt-2 rounded-2xl border border-hairline bg-white py-3 px-4 flex-row justify-between items-center"
          >
            <Text className="font-body-semi text-primary">{tenor} días</Text>
            <Text className="font-body text-ink-muted">▾</Text>
          </Pressable>

          <View className="mt-6 rounded-2xl bg-accent-soft p-5">
            <Text className="font-body-semi text-xs text-primary uppercase tracking-wider">
              Al terminar el plazo tendrías
            </Text>
            <Text className="mt-1 font-heading-bold text-4xl text-primary">
              {formatMXN(future)}
            </Text>
            <Text className="mt-1 font-body-medium text-sm text-success">
              +{formatMXN(gain)} de rendimiento
            </Text>
          </View>

          <Pressable
            onPress={handleBuy}
            className="mt-6 rounded-2xl bg-primary py-3 active:bg-primary-light"
          >
            <Text className="text-center font-body-semi text-white">
              Comprar CETES
            </Text>
          </Pressable>
        </View>

        <Text className="mt-6 font-body text-[10px] text-ink-muted">
          Invertir conlleva riesgos, incluyendo la posible pérdida del capital.
          Rendimientos pasados no garantizan resultados futuros.
        </Text>
      </View>

      <TenorSheet
        ref={sheetRef}
        amount={amount}
        current={tenor}
        onSelect={handleTenorSelect}
      />
    </SafeAreaView>
  );
}
```

- [ ] **Step 5: Boot and verify**

Run `npx expo start` from `mobile/`.

Expected:
1. Tap Ahorro tab → real overview: "Tu dinero, trabajando", primary total card $0 initially (no positions yet), Comprar CETES CTA in accent
2. Tap Comprar CETES → comprar screen loads, monto pre-loaded (from Simular loop $420 if you followed Task 7's flow, else $1000 default)
3. Slider works — drag to change monto, projection updates live
4. Tap "91 días" chip → bottom sheet slides up from bottom, 4 options each showing projected +$X for the CURRENT monto
5. Tap 28d → sheet dismisses, chip shows "28 días", projection re-renders
6. Tap Comprar CETES → navigates to `/ahorro/confirmacion?id=<uid>` (404s — Task 9 creates it)

Kill Metro.

- [ ] **Step 6: Commit**

```bash
git add mobile/app/\(tabs\)/ahorro.tsx mobile/app/ahorro/comprar.tsx mobile/src/components/app/tenor-sheet.tsx
git commit -m "feat(mobile): ahorro overview + comprar with bottom sheet tenor picker"
```

---

## Task 9: Ahorro confirmación with Reanimated candado

**Goal:** Implement `/ahorro/confirmacion?id=X` with animated candado (SVG path draw via Reanimated), position detail, verbatim disclaimer, and "Volver al inicio" CTA. Falls back to error state if id not found.

**Files:**
- Create: `mobile/src/components/app/animated-lock.tsx` — Reanimated SVG candado
- Create: `mobile/app/ahorro/confirmacion.tsx`

**Interfaces:**
- Consumes: `useAppStore` (Task 4), `formatMXN` from `@shared/lib/format`, Reanimated primitives
- Produces:
  - `<AnimatedLock size? />` — SVG candado that animates on mount
  - `/ahorro/confirmacion?id=X` route reachable from comprar (Task 8)

- [ ] **Step 1: Create AnimatedLock component**

Create `mobile/src/components/app/animated-lock.tsx`:
```tsx
import { useEffect } from "react";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withDelay,
  Easing,
} from "react-native-reanimated";
import Svg, { Rect, Circle, Path } from "react-native-svg";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

export function AnimatedLock({ size = 88 }: { size?: number }) {
  const shackleProgress = useSharedValue(0);
  const circleScale = useSharedValue(0);

  useEffect(() => {
    shackleProgress.value = withTiming(1, {
      duration: 700,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    });
    circleScale.value = withDelay(
      500,
      withTiming(1, { duration: 400, easing: Easing.bezier(0.22, 1, 0.36, 1) }),
    );
  }, [shackleProgress, circleScale]);

  // Approximate arc length so we can animate strokeDashoffset from full-length to 0
  const shackleLength = 60;
  const shackleProps = useAnimatedProps(() => ({
    strokeDasharray: [shackleLength, shackleLength],
    strokeDashoffset: shackleLength * (1 - shackleProgress.value),
  }));

  const circleProps = useAnimatedProps(() => ({
    r: 3 * circleScale.value,
  }));

  return (
    <Svg width={size} height={size} viewBox="0 0 32 32">
      <Rect x={2} y={8} width={28} height={20} rx={4} fill="#D9A441" />
      <AnimatedCircle
        cx={16}
        cy={20}
        fill="#1B2A4A"
        animatedProps={circleProps}
      />
      <AnimatedPath
        d="M10 8V6a6 6 0 0 1 12 0v2"
        stroke="#1B2A4A"
        strokeWidth={2.5}
        strokeLinecap="round"
        fill="none"
        animatedProps={shackleProps}
      />
    </Svg>
  );
}
```

- [ ] **Step 2: Create confirmacion screen**

Create `mobile/app/ahorro/confirmacion.tsx`:
```tsx
import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, useLocalSearchParams } from "expo-router";
import { useAppStore } from "@/lib/store";
import { formatMXN } from "@shared/lib/format";
import { AnimatedLock } from "@/components/app/animated-lock";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row justify-between items-baseline py-1">
      <Text className="font-body text-sm text-ink-muted">{label}</Text>
      <Text className="font-body-medium text-sm text-primary">{value}</Text>
    </View>
  );
}

export default function Confirmacion() {
  const params = useLocalSearchParams<{ id?: string }>();
  const positions = useAppStore((s) => s.cetesPositions);
  const pos = positions.find((p) => p.id === params.id);

  if (!pos) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center px-6">
        <Text className="font-body text-base text-ink-muted">
          No encontramos la operación.
        </Text>
        <Link href="/(tabs)/ahorro" asChild>
          <Pressable className="mt-4">
            <Text className="font-body-medium text-primary">
              Volver a Ahorro
            </Text>
          </Pressable>
        </Link>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 items-center justify-center px-6 py-10">
        <AnimatedLock />
        <Text className="mt-6 font-heading-bold text-2xl text-primary text-center">
          ¡Listo! Apartaste {formatMXN(pos.principal)}
        </Text>
        <Text className="mt-2 font-body text-sm text-ink-muted text-center">
          CETES a {pos.tenor} días
        </Text>

        <View className="mt-6 w-full rounded-2xl bg-surface border border-hairline p-5">
          <Row
            label="Vencimiento"
            value={new Date(pos.maturityAt).toLocaleDateString("es-MX", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          />
          <Row
            label="Rendimiento estimado"
            value={`+${formatMXN(pos.estimatedYield)}`}
          />
          <Row label="Tasa referencial" value="10.4% anual" />
        </View>

        <Text className="mt-4 font-body text-xs text-ink-muted text-center">
          Verás intereses acumulados cada día.
        </Text>

        <Link href="/(tabs)/inicio" asChild>
          <Pressable className="mt-6 rounded-2xl bg-primary py-3 w-full active:bg-primary-light">
            <Text className="text-center font-body-semi text-white">
              Volver al inicio
            </Text>
          </Pressable>
        </Link>

        <Text className="mt-4 font-body text-[10px] text-ink-muted text-center">
          Invertir conlleva riesgos, incluyendo la posible pérdida del capital.
          Rendimientos pasados no garantizan resultados futuros.
        </Text>
      </View>
    </SafeAreaView>
  );
}
```

- [ ] **Step 3: Boot and verify signature loop end-to-end**

Run `npx expo start`.

Expected complete signature loop on device:
1. Dashboard → Simular remesa → Recibir screen loads
2. Tap "Sí, apartar $420" → haptic medium → Comprar screen with monto=420
3. Tap "91 días" → bottom sheet appears
4. Tap "91 días" option (already selected — try 182 to change) → sheet dismisses
5. Tap Comprar CETES → navigates to Confirmación
6. Candado icon appears, shackle draws, dot pops
7. "¡Listo! Apartaste $420", "CETES a 91 días"
8. Detail rows: Vencimiento (91 days from today), Rendimiento estimado +$10, Tasa referencial 10.4% anual
9. Tap Volver al inicio → back at dashboard
10. Balance updated (started at $12,480.50 → +4200 -420 = $16,260.50)
11. New movements: `-$420 CETES 91d` and `+$4,200 Carlos` at top
12. Tap Ahorro tab → position card shows "CETES 91 días $420" with vencimiento date

Kill Metro.

- [ ] **Step 4: Commit**

```bash
git add mobile/app/ahorro/confirmacion.tsx mobile/src/components/app/animated-lock.tsx
git commit -m "feat(mobile): ahorro confirmación with Reanimated candado"
```

---

## Task 10: Enviar wizard (3 steps + success) with DraftRemittanceProvider and native slide-to-confirm

**Goal:** Implement the 3-step enviar wizard: destinatario picker → monto with keypad + MXN/USD toggle → confirmación with native slide-to-confirm gesture. Wizard state shared via `DraftRemittanceProvider` context (mounted at `enviar/_layout.tsx`). Slide-to-confirm uses `react-native-gesture-handler` + Reanimated with a 40px minimum drag guard and haptic success on fire. Success screen shows animated check, share (clipboard), and volver al inicio.

**Files:**
- Create: `mobile/src/components/app/draft-remittance.tsx` — Context provider + hook
- Create: `mobile/src/components/app/slide-to-confirm.tsx` — gesture-handler + Reanimated
- Create: `mobile/src/components/app/animated-check.tsx` — Reanimated success check
- Create: `mobile/app/enviar/_layout.tsx` — Stack + DraftRemittanceProvider
- Create: `mobile/app/enviar/step1.tsx` — destinatario
- Create: `mobile/app/enviar/step2.tsx` — monto
- Create: `mobile/app/enviar/step3.tsx` — confirmación + success

**Interfaces:**
- Consumes: `useAppStore` (Task 4), `success` from `@/lib/haptics` (Task 4), `formatMXN`, `formatMXNCents`, `formatUSD`, `formatFX` from `@shared/lib/format`, `expo-clipboard`
- Produces:
  - `<DraftRemittanceProvider>{children}</DraftRemittanceProvider>` context
  - `useDraftRemittance()` hook returning `{contactId, setContactId, amount, setAmount, currency, setCurrency, reset}`
  - `<SlideToConfirm onConfirm />` gesture component
  - `<AnimatedCheck size? />` component
  - `/enviar/step1`, `/enviar/step2`, `/enviar/step3` routes; success state within step3

- [ ] **Step 1: Create DraftRemittanceProvider**

Create `mobile/src/components/app/draft-remittance.tsx`:
```tsx
import { createContext, useContext, useState, type ReactNode } from "react";

type Currency = "MXN" | "USD";

type DraftState = {
  contactId: string | null;
  setContactId: (id: string | null) => void;
  amount: number;
  setAmount: (n: number | ((prev: number) => number)) => void;
  currency: Currency;
  setCurrency: (c: Currency) => void;
  reset: () => void;
};

const Ctx = createContext<DraftState | null>(null);

export function DraftRemittanceProvider({ children }: { children: ReactNode }) {
  const [contactId, setContactId] = useState<string | null>(null);
  const [amount, setAmount] = useState(0);
  const [currency, setCurrency] = useState<Currency>("MXN");

  const reset = () => {
    setContactId(null);
    setAmount(0);
    setCurrency("MXN");
  };

  return (
    <Ctx.Provider
      value={{
        contactId,
        setContactId,
        amount,
        setAmount,
        currency,
        setCurrency,
        reset,
      }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useDraftRemittance() {
  const ctx = useContext(Ctx);
  if (!ctx) {
    throw new Error(
      "useDraftRemittance must be used within DraftRemittanceProvider",
    );
  }
  return ctx;
}
```

- [ ] **Step 2: Create AnimatedCheck**

Create `mobile/src/components/app/animated-check.tsx`:
```tsx
import { useEffect } from "react";
import Animated, {
  useSharedValue,
  useAnimatedProps,
  withTiming,
  withDelay,
  Easing,
} from "react-native-reanimated";
import Svg, { Circle, Path } from "react-native-svg";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);

export function AnimatedCheck({ size = 88 }: { size?: number }) {
  const circleProgress = useSharedValue(0);
  const checkProgress = useSharedValue(0);

  useEffect(() => {
    circleProgress.value = withTiming(1, {
      duration: 600,
      easing: Easing.bezier(0.22, 1, 0.36, 1),
    });
    checkProgress.value = withDelay(
      400,
      withTiming(1, { duration: 500, easing: Easing.bezier(0.22, 1, 0.36, 1) }),
    );
  }, [circleProgress, checkProgress]);

  // Circle circumference for r=40 is 2*pi*40 ≈ 251
  const circleLen = 251;
  const checkLen = 60;

  const circleProps = useAnimatedProps(() => ({
    strokeDasharray: [circleLen, circleLen],
    strokeDashoffset: circleLen * (1 - circleProgress.value),
  }));

  const checkProps = useAnimatedProps(() => ({
    strokeDasharray: [checkLen, checkLen],
    strokeDashoffset: checkLen * (1 - checkProgress.value),
  }));

  return (
    <Svg width={size} height={size} viewBox="0 0 88 88">
      <AnimatedCircle
        cx={44}
        cy={44}
        r={40}
        stroke="#1E9E6B"
        strokeWidth={4}
        fill="none"
        animatedProps={circleProps}
      />
      <AnimatedPath
        d="M28 46 L40 58 L62 34"
        stroke="#1E9E6B"
        strokeWidth={5}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        animatedProps={checkProps}
      />
    </Svg>
  );
}
```

- [ ] **Step 3: Create SlideToConfirm with gesture-handler + Reanimated**

Create `mobile/src/components/app/slide-to-confirm.tsx`:
```tsx
import { useState } from "react";
import { View, Text } from "react-native";
import { GestureDetector, Gesture } from "react-native-gesture-handler";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  runOnJS,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";
import { success } from "@/lib/haptics";

type Props = {
  onConfirm: () => void;
  label?: string;
  confirmedLabel?: string;
};

const KNOB_SIZE = 56;
const TRACK_PADDING = 4;

export function SlideToConfirm({
  onConfirm,
  label = "Desliza para confirmar",
  confirmedLabel = "¡Enviado!",
}: Props) {
  const [trackWidth, setTrackWidth] = useState(0);
  const [confirmed, setConfirmed] = useState(false);
  const translateX = useSharedValue(0);

  // maxX is how far the knob can travel: track width - knob - both paddings
  const maxX = Math.max(trackWidth - KNOB_SIZE - TRACK_PADDING * 2, 0);

  function handleConfirm() {
    setConfirmed(true);
    success();
    onConfirm();
  }

  const pan = Gesture.Pan()
    .enabled(!confirmed)
    .onUpdate((e) => {
      const next = Math.max(0, Math.min(maxX, e.translationX));
      translateX.value = next;
    })
    .onFinalize(() => {
      const cur = translateX.value;
      // Two guards: absolute 40px minimum and 80% of maxX
      if (cur >= 40 && maxX > 0 && cur > maxX * 0.8) {
        runOnJS(handleConfirm)();
      } else {
        translateX.value = withSpring(0, { damping: 20, stiffness: 200 });
      }
    });

  const knobStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const bgStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      translateX.value,
      [0, Math.max(maxX, 1)],
      [0, 1],
      Extrapolation.CLAMP,
    ),
  }));

  return (
    <View
      onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
      className="relative h-16 rounded-full bg-primary/10 overflow-hidden"
    >
      <Animated.View
        pointerEvents="none"
        style={[bgStyle]}
        className="absolute inset-0 bg-accent"
      />
      <View
        pointerEvents="none"
        className="absolute inset-0 items-center justify-center"
      >
        <Text className="font-body-semi text-sm text-primary">
          {confirmed ? confirmedLabel : label}
        </Text>
      </View>
      <GestureDetector gesture={pan}>
        <Animated.View
          style={[
            knobStyle,
            {
              width: KNOB_SIZE,
              height: KNOB_SIZE,
              top: TRACK_PADDING,
              left: TRACK_PADDING,
            },
          ]}
          className="absolute rounded-full bg-primary items-center justify-center"
        >
          <Text className="text-white text-xl">→</Text>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
```

- [ ] **Step 4: Create enviar layout with provider**

Create `mobile/app/enviar/_layout.tsx`:
```tsx
import { Stack } from "expo-router";
import { DraftRemittanceProvider } from "@/components/app/draft-remittance";

export default function EnviarLayout() {
  return (
    <DraftRemittanceProvider>
      <Stack screenOptions={{ headerShown: false }} />
    </DraftRemittanceProvider>
  );
}
```

- [ ] **Step 5: Create step1 destinatario**

Create `mobile/app/enviar/step1.tsx`:
```tsx
import { ScrollView, View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { useAppStore } from "@/lib/store";
import { useDraftRemittance } from "@/components/app/draft-remittance";
import type { Contact } from "@shared/lib/seed";

function ContactRow({
  contact,
  onPress,
}: {
  contact: Contact;
  onPress: () => void;
}) {
  const tintBg =
    contact.tint === "action"
      ? "bg-action-soft"
      : contact.tint === "accent"
      ? "bg-accent-soft"
      : "bg-primary/10";
  const tintFg =
    contact.tint === "action"
      ? "text-action"
      : contact.tint === "accent"
      ? "text-accent"
      : "text-primary";
  return (
    <Pressable
      onPress={onPress}
      className="w-full flex-row items-center gap-3 rounded-2xl bg-surface border border-hairline p-3 active:border-primary/30"
    >
      <View className={`w-11 h-11 rounded-full ${tintBg} items-center justify-center`}>
        <Text className={`font-heading-bold ${tintFg}`}>{contact.initials}</Text>
      </View>
      <View>
        <Text className="font-body-medium text-sm text-primary">
          {contact.name}
        </Text>
        <Text className="font-body text-xs text-ink-muted">{contact.city}</Text>
      </View>
    </Pressable>
  );
}

export default function EnviarStep1() {
  const router = useRouter();
  const contacts = useAppStore((s) => s.contacts);
  const { setContactId } = useDraftRemittance();

  function pick(id: string) {
    setContactId(id);
    router.push("/enviar/step2");
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Link href="/(tabs)/inicio" asChild>
          <Pressable>
            <Text className="font-body text-sm text-ink-muted">← Volver</Text>
          </Pressable>
        </Link>
        <Text className="mt-4 font-heading-bold text-2xl text-primary">
          ¿A quién le envías?
        </Text>
        <View className="mt-6 gap-3">
          {contacts.map((c) => (
            <ContactRow key={c.id} contact={c} onPress={() => pick(c.id)} />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
```

- [ ] **Step 6: Create step2 monto + keypad**

Create `mobile/app/enviar/step2.tsx`:
```tsx
import { View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useAppStore } from "@/lib/store";
import { useDraftRemittance } from "@/components/app/draft-remittance";
import { formatMXN, formatMXNCents, formatUSD, formatFX } from "@shared/lib/format";

const FEE_USD = 0.99;

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", ".", "0", "⌫"];

export default function EnviarStep2() {
  const router = useRouter();
  const contacts = useAppStore((s) => s.contacts);
  const balance = useAppStore((s) => s.balance);
  const fxRate = useAppStore((s) => s.fxRate);
  const { contactId, amount, setAmount, currency, setCurrency } =
    useDraftRemittance();

  const contact = contacts.find((c) => c.id === contactId);
  if (!contact) {
    router.replace("/enviar/step1");
    return null;
  }

  const amountMXN = currency === "MXN" ? amount : amount * fxRate;
  const feeMXN = FEE_USD * fxRate;
  const totalMXN = amountMXN + feeMXN;
  const canContinue = amountMXN > 0 && totalMXN <= balance.mxn;

  function onKey(k: string) {
    if (k === "⌫") setAmount((v) => Math.floor(v / 10));
    else if (k === ".") return; // decimals not supported in demo
    else setAmount((v) => v * 10 + Number(k));
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 px-5 pt-4 pb-4">
        <View className="flex-row items-center justify-between">
          <Pressable onPress={() => router.back()}>
            <Text className="font-body text-sm text-ink-muted">← Atrás</Text>
          </Pressable>
          <Text className="font-body text-xs text-ink-muted">
            Enviar a {contact.name}
          </Text>
        </View>

        <View className="flex-1 items-center justify-center">
          <View className="flex-row gap-1 rounded-full bg-primary/10 p-1">
            {(["MXN", "USD"] as const).map((c) => (
              <Pressable
                key={c}
                onPress={() => setCurrency(c)}
                className={`px-4 py-1.5 rounded-full ${
                  currency === c ? "bg-primary" : ""
                }`}
              >
                <Text
                  className={`font-body-semi text-xs ${
                    currency === c ? "text-white" : "text-primary"
                  }`}
                >
                  {c}
                </Text>
              </Pressable>
            ))}
          </View>
          <Text className="mt-6 font-heading-bold text-5xl text-primary">
            {currency === "MXN" ? formatMXN(amount) : formatUSD(amount)}
          </Text>
          <Text className="mt-1 font-body text-sm text-ink-muted">
            {currency === "MXN"
              ? `≈ ${formatUSD(amount / fxRate)}`
              : `≈ ${formatMXN(amount * fxRate)}`}
          </Text>
          <Text className="mt-1 font-body text-xs text-ink-muted">
            FX {formatFX(fxRate)}
          </Text>
        </View>

        <View className="flex-row flex-wrap justify-between mb-3">
          {KEYS.map((k) => (
            <Pressable
              key={k}
              onPress={() => onKey(k)}
              className="w-[32%] rounded-2xl bg-surface border border-hairline py-3 items-center mb-2 active:bg-primary/5"
            >
              <Text className="font-heading-bold text-lg text-primary">{k}</Text>
            </Pressable>
          ))}
        </View>

        <View className="flex-row justify-between mb-2">
          <Text className="font-body text-xs text-ink-muted">
            Comisión: {formatMXNCents(feeMXN)}
          </Text>
          <Text className="font-body text-xs text-ink-muted">
            Total: {formatMXNCents(totalMXN)}
          </Text>
        </View>
        <Pressable
          disabled={!canContinue}
          onPress={() => router.push("/enviar/step3")}
          className={`rounded-2xl py-4 ${
            canContinue ? "bg-primary active:bg-primary-light" : "bg-primary/30"
          }`}
        >
          <Text className="text-center font-body-semi text-white">Continuar</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}
```

- [ ] **Step 7: Create step3 confirmación + success**

Create `mobile/app/enviar/step3.tsx`:
```tsx
import { useState } from "react";
import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import * as Clipboard from "expo-clipboard";
import { useAppStore } from "@/lib/store";
import { useDraftRemittance } from "@/components/app/draft-remittance";
import { SlideToConfirm } from "@/components/app/slide-to-confirm";
import { AnimatedCheck } from "@/components/app/animated-check";
import { formatMXN, formatMXNCents, formatFX } from "@shared/lib/format";

const FEE_USD = 0.99;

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
    <View className="flex-row justify-between items-baseline py-1">
      <Text className="font-body text-sm text-ink-muted">{label}</Text>
      <Text
        className={
          bold
            ? "font-heading-bold text-lg text-primary"
            : "font-body text-sm text-ink"
        }
      >
        {value}
      </Text>
    </View>
  );
}

export default function EnviarStep3() {
  const router = useRouter();
  const contacts = useAppStore((s) => s.contacts);
  const fxRate = useAppStore((s) => s.fxRate);
  const send = useAppStore((s) => s.sendRemittance);
  const { contactId, amount, currency, reset: resetDraft } =
    useDraftRemittance();

  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const contact = contacts.find((c) => c.id === contactId);
  if (!contact) {
    router.replace("/enviar/step1");
    return null;
  }

  const amountMXN = currency === "MXN" ? amount : amount * fxRate;
  const feeMXN = FEE_USD * fxRate;
  const totalMXN = amountMXN + feeMXN;

  async function handleConfirm() {
    setSending(true);
    await new Promise((r) => setTimeout(r, 800));
    send({ contactId: contact!.id, amountMXN, feeMXN });
    setSending(false);
    setDone(true);
  }

  async function share() {
    await Clipboard.setStringAsync(
      `Envié ${formatMXNCents(amountMXN)} a ${contact!.name} con Cofre.`,
    );
  }

  function goHome() {
    resetDraft();
    router.replace("/(tabs)/inicio");
  }

  if (done) {
    return (
      <SafeAreaView className="flex-1 bg-bg items-center justify-center px-6">
        <AnimatedCheck />
        <Text className="mt-6 font-heading-bold text-2xl text-primary text-center">
          ¡Listo! Enviaste {formatMXNCents(amountMXN)}
        </Text>
        <Text className="mt-2 font-body text-sm text-ink-muted text-center">
          A {contact.name} en {contact.city}
        </Text>
        <View className="mt-8 w-full gap-2">
          <Pressable
            onPress={share}
            className="rounded-2xl border border-hairline py-3 active:bg-primary/5"
          >
            <Text className="text-center font-body-semi text-primary">
              Compartir comprobante
            </Text>
          </Pressable>
          <Pressable
            onPress={goHome}
            className="rounded-2xl bg-primary py-3 active:bg-primary-light"
          >
            <Text className="text-center font-body-semi text-white">
              Volver al inicio
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <View className="flex-1 px-5 pt-4 pb-6">
        <Pressable onPress={() => router.back()}>
          <Text className="font-body text-sm text-ink-muted">← Atrás</Text>
        </Pressable>
        <Text className="mt-4 font-heading-bold text-2xl text-primary">
          Confirma el envío
        </Text>

        <View className="mt-6 rounded-2xl bg-surface border border-hairline p-5">
          <Row label="A" value={`${contact.name} · ${contact.city}`} />
          <Row label="Envías" value={formatMXNCents(amountMXN)} />
          <Row label="FX" value={formatFX(fxRate)} />
          <Row label="Comisión" value={formatMXNCents(feeMXN)} />
          <View className="border-t border-hairline mt-2 pt-2">
            <Row label="Total" value={formatMXNCents(totalMXN)} bold />
          </View>
        </View>

        <View className="flex-1" />

        {sending ? (
          <View className="flex-row items-center justify-center py-6">
            <ActivityIndicator color="#D9A441" />
            <Text className="ml-3 font-body text-sm text-ink-muted">
              Enviando...
            </Text>
          </View>
        ) : (
          <SlideToConfirm onConfirm={handleConfirm} />
        )}
      </View>
    </SafeAreaView>
  );
}
```

- [ ] **Step 8: Boot and verify enviar wizard end-to-end**

Run `npx expo start`. Expected:
1. Dashboard → tap Enviar quick action → step1 shows 3 contacts
2. Tap "Mamá" → step2 loads, "Enviar a Mamá" in header
3. MXN/USD toggle works; keypad works; Continuar disabled until amount > 0 and total ≤ balance
4. Enter 5, 0, 0 → shows $500; total $517.67
5. Tap Continuar → step3 confirmation card with summary
6. Slide the knob → must drag > 40px AND past 80% of track to fire
7. Short drag (< 40px) → knob springs back
8. Full drag → "Enviando..." spinner for 800ms → success screen with animated check
9. Tap "Compartir comprobante" → text copied to clipboard (verify by pasting elsewhere or leaving it be)
10. Tap "Volver al inicio" → dashboard, balance updated (16680.50 - 517.67 = $16,162.83), new "-$517.67 Mamá" movement
11. Tab bar hidden throughout enviar/step1, step2, step3

Kill Metro.

- [ ] **Step 9: Commit**

```bash
git add mobile/app/enviar/ mobile/src/components/app/draft-remittance.tsx mobile/src/components/app/slide-to-confirm.tsx mobile/src/components/app/animated-check.tsx
git commit -m "feat(mobile): Enviar wizard with native slide-to-confirm + haptic success"
```

---

## Task 11: Remesas historial

**Goal:** Replace the Remesas placeholder with a real historial screen: header, two quick-access buttons (Enviar dinero → `/enviar/step1`; Simular recepción → fires `receiveRemittance()` + navigates to `/recibir`), and a list of remittance movements.

**Files:**
- Modify: `mobile/app/(tabs)/remesas.tsx`

**Interfaces:**
- Consumes: `useAppStore` (Task 4), `formatMXN` from `@shared/lib/format`
- Produces: `/(tabs)/remesas` — historial + accesos

- [ ] **Step 1: Replace `mobile/app/(tabs)/remesas.tsx`**

Full file:
```tsx
import { useMemo } from "react";
import { ScrollView, View, Text, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Link, useRouter } from "expo-router";
import { useAppStore } from "@/lib/store";
import { formatMXN } from "@shared/lib/format";

export default function Remesas() {
  const router = useRouter();
  const allMovements = useAppStore((s) => s.movements);
  const receive = useAppStore((s) => s.receiveRemittance);
  const lastReceivedAt = useAppStore((s) => s.lastReceivedAt);

  const movements = useMemo(
    () =>
      allMovements.filter(
        (m) => m.type === "remittance_sent" || m.type === "remittance_received",
      ),
    [allMovements],
  );

  const canSimulate =
    !lastReceivedAt || Date.now() - lastReceivedAt > 30 * 60 * 1000;

  function simulateReceive() {
    if (!canSimulate) return;
    receive();
    setTimeout(() => router.push("/recibir"), 400);
  }

  return (
    <SafeAreaView className="flex-1 bg-bg">
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View className="px-5 pt-6">
          <Text className="font-body-semi text-sm text-action uppercase tracking-wider">
            Remesas
          </Text>
          <Text className="mt-1 font-heading-bold text-3xl text-primary">
            Historial de envíos
          </Text>

          <View className="mt-6 flex-row gap-3">
            <Link href="/enviar/step1" asChild>
              <Pressable className="flex-1 rounded-2xl bg-primary py-4 active:bg-primary-light">
                <Text className="text-center font-body-semi text-white">
                  Enviar dinero
                </Text>
              </Pressable>
            </Link>
            <Pressable
              onPress={simulateReceive}
              className="flex-1 rounded-2xl border border-primary/20 py-4 active:bg-primary/5"
            >
              <Text className="text-center font-body-semi text-primary">
                Simular recepción
              </Text>
            </Pressable>
          </View>

          {movements.length === 0 ? (
            <Text className="mt-10 text-center font-body text-sm text-ink-muted">
              Aún no tienes movimientos de remesas.
            </Text>
          ) : (
            <View className="mt-8">
              {movements.map((mv) => {
                const isReceived = mv.type === "remittance_received";
                return (
                  <View
                    key={mv.id}
                    className="flex-row items-center justify-between py-3 border-b border-hairline"
                  >
                    <View className="flex-row items-center gap-3">
                      <View
                        className={`w-10 h-10 rounded-xl items-center justify-center ${
                          isReceived ? "bg-success/10" : "bg-primary/10"
                        }`}
                      >
                        <Text
                          className={`text-lg ${
                            isReceived ? "text-success" : "text-primary"
                          }`}
                        >
                          {isReceived ? "↙" : "↗"}
                        </Text>
                      </View>
                      <View>
                        <Text className="font-body-medium text-sm text-ink">
                          {isReceived ? "Recibido de" : "Enviado a"}{" "}
                          {mv.counterparty}
                        </Text>
                        <Text className="font-body text-xs text-ink-muted">
                          {new Date(mv.timestamp).toLocaleString("es-MX", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </Text>
                      </View>
                    </View>
                    <Text
                      className={`font-body-semi text-sm ${
                        isReceived ? "text-success" : "text-ink"
                      }`}
                    >
                      {mv.amount >= 0 ? "+" : ""}
                      {formatMXN(mv.amount)}
                    </Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
```

- [ ] **Step 2: Boot and verify**

Run `npx expo start`. Expected:
1. Tap Remesas tab → historial loads
2. Two buttons at top; list of prior movements below (from seed + any performed this session)
3. Tap Enviar dinero → step1 destinatario picker
4. Tap Simular recepción (if canSimulate) → fires receive + navigates to /recibir
5. If canSimulate is false (30-min gate), button still displays but no-ops when tapped

Kill Metro.

- [ ] **Step 3: Commit**

```bash
git add mobile/app/\(tabs\)/remesas.tsx
git commit -m "feat(mobile): remesas historial screen"
```

---

## Task 12: EAS config, branded assets, PrivacyInfo, root CLAUDE.md, full verification

**Goal:** Finalize the mobile subsystem for distribution readiness (without submitting): `eas.json` with 4 profiles, replace scaffolding placeholder assets with Cofre-branded ones, create `PrivacyInfo.xcprivacy` skeleton, update root `CLAUDE.md` to document the mobile subsystem, and run full verification checklist. Optionally trigger an EAS preview build for Android.

**Files:**
- Create: `mobile/eas.json`
- Replace: `mobile/assets/icon.png`, `mobile/assets/splash.png`, `mobile/assets/adaptive-icon.png`
- Create: `mobile/PrivacyInfo.xcprivacy`
- Modify: `CLAUDE.md` (repo root)

**Interfaces:**
- Consumes: everything from Tasks 1–11
- Produces: shippable Expo project with all deployment scaffolding present

- [ ] **Step 1: Create `mobile/eas.json`**

Full file:
```json
{
  "cli": { "version": ">= 5.0.0" },
  "build": {
    "development": {
      "developmentClient": true,
      "distribution": "internal",
      "channel": "development"
    },
    "preview": {
      "distribution": "internal",
      "android": { "buildType": "apk" },
      "channel": "preview"
    },
    "preview:ios": {
      "distribution": "internal",
      "ios": { "simulator": true },
      "channel": "preview"
    },
    "production": {
      "channel": "production",
      "autoIncrement": true
    }
  },
  "submit": {
    "production": {}
  }
}
```

- [ ] **Step 2: Generate Cofre-branded assets**

The scaffolding assets (from Task 3) are Expo's blue starter graphics — replace them with Cofre-branded PNGs. Use the same visual language as the landing intro's logo: navy background + gold + white candado + wordmark.

For a minimal path: create a small Node script that renders SVGs to PNGs via a lib like `sharp` or `resvg-js`. Or use an online SVG-to-PNG converter with these three input SVGs:

**icon.svg (1024×1024):**
```svg
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <rect width="1024" height="1024" fill="#1B2A4A" rx="180"/>
  <g transform="translate(320 320)">
    <rect x="0" y="192" width="384" height="256" rx="48" fill="#FAF8F5"/>
    <rect x="0" y="192" width="384" height="72" rx="48" fill="#D9A441"/>
    <circle cx="192" cy="336" r="36" fill="#D9A441"/>
    <path d="M96 192 V120 A96 96 0 0 1 288 120 V192" stroke="#FAF8F5" stroke-width="32" stroke-linecap="round" fill="none"/>
  </g>
</svg>
```

**adaptive-icon.svg (1024×1024, foreground only, transparent bg):**
```svg
<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <g transform="translate(320 320)">
    <rect x="0" y="192" width="384" height="256" rx="48" fill="#FAF8F5"/>
    <rect x="0" y="192" width="384" height="72" rx="48" fill="#D9A441"/>
    <circle cx="192" cy="336" r="36" fill="#D9A441"/>
    <path d="M96 192 V120 A96 96 0 0 1 288 120 V192" stroke="#FAF8F5" stroke-width="32" stroke-linecap="round" fill="none"/>
  </g>
</svg>
```

**splash.svg (1284×2778, iPhone 15 Pro Max reference):**
```svg
<svg xmlns="http://www.w3.org/2000/svg" width="1284" height="2778" viewBox="0 0 1284 2778">
  <rect width="1284" height="2778" fill="#1B2A4A"/>
  <g transform="translate(490 1200)">
    <rect x="0" y="192" width="304" height="200" rx="36" fill="#FAF8F5"/>
    <rect x="0" y="192" width="304" height="60" rx="36" fill="#D9A441"/>
    <circle cx="152" cy="292" r="30" fill="#D9A441"/>
    <path d="M76 192 V128 A76 76 0 0 1 228 128 V192" stroke="#FAF8F5" stroke-width="26" stroke-linecap="round" fill="none"/>
  </g>
  <text x="642" y="1620" text-anchor="middle" fill="#FAF8F5" font-family="Poppins, sans-serif" font-weight="700" font-size="120">Cofre</text>
  <text x="642" y="1720" text-anchor="middle" fill="#D9A441" font-family="Inter, sans-serif" font-weight="400" font-size="42">Tu dinero, en un solo lugar.</text>
</svg>
```

Convert each SVG to PNG at the exact pixel size and save to `mobile/assets/icon.png`, `mobile/assets/adaptive-icon.png`, `mobile/assets/splash.png`. Any convertor works — `npx @resvg/resvg-js-cli icon.svg icon.png -w 1024 -h 1024` is one option; the online converter at `svgtopng.com` also works.

If the implementer cannot render PNGs in the environment, note this as a follow-up manual step and leave the scaffolding placeholders — the app still works, only branding is placeholder.

- [ ] **Step 3: Create PrivacyInfo.xcprivacy skeleton**

Create `mobile/PrivacyInfo.xcprivacy`:
```xml
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>NSPrivacyTracking</key>
  <false/>
  <key>NSPrivacyCollectedDataTypes</key>
  <array/>
  <key>NSPrivacyAccessedAPITypes</key>
  <array>
    <dict>
      <key>NSPrivacyAccessedAPIType</key>
      <string>NSPrivacyAccessedAPICategoryUserDefaults</string>
      <key>NSPrivacyAccessedAPITypeReasons</key>
      <array>
        <string>CA92.1</string>
      </array>
    </dict>
  </array>
</dict>
</plist>
```

Note: this file is used when `expo prebuild` generates the iOS project. Since we're not running prebuild in this task, it just sits ready for future submission workflows.

- [ ] **Step 4: Update root CLAUDE.md with mobile subsystem**

Modify `CLAUDE.md` at repo root. Find the "Repository status" section that lists `web/` and update to include `mobile/`. Also add a new section "Mobile architecture (`mobile/`)" documenting the Expo app.

Read the current CLAUDE.md first, then make these targeted edits:

Change the "Two artifacts live in this repo" section to say:

```markdown
Three artifacts live in this repo:

- [WHITEPAPER.md](WHITEPAPER.md) — single source of truth for product scope, brand, and screen-by-screen behavior.
- [shared/](shared/) — TypeScript library shared by web and mobile: Zustand store factory, CETES math, format helpers, seed data. Unit tests run via web's Vitest.
- [web/](web/) — Next.js 16 (App Router) + Tailwind v4 marketing site + interactive `/app/*` demo. Deployed to Vercel.
- [mobile/](mobile/) — Expo (React Native) + Expo Router + NativeWind app. Runs via Expo Go and buildable as APK via EAS. Not yet submitted to stores.
```

Then add this new section right before "Non-negotiable constraints":

```markdown
## Mobile architecture ([mobile/](mobile/))

- Expo SDK 54+, Expo Router (file-based), NativeWind 4 (Tailwind for RN).
- Shares `shared/lib/*` via Metro's `watchFolders` config — no monorepo tooling.
- Zustand store instantiated in `mobile/src/lib/store.ts` with `AsyncStorage` (web uses `localStorage`; both consume the same `createAppStore(storage)` factory from `shared/lib/store.ts`).
- Root `mobile/app/_layout.tsx` gates on font loading + store hydration + auth (`hasSession` from store). Redirects to `/(auth)` when no session, to `/(tabs)/inicio` when signed in.
- Tabs live under `app/(tabs)/*`. Wizards (enviar), signature moment (recibir), and comprar/confirmacion live outside the tabs group so the tab bar hides automatically.
- Native touches: `expo-haptics` on quick actions and CTAs; `@gorhom/bottom-sheet` for CETES tenor picker; `react-native-gesture-handler` + Reanimated for slide-to-confirm.
- Zustand selector rule (learned the hard way in web): never `.slice()`, `.filter()`, or `.map()` inside a selector — returns new arrays each call and loops. Select the whole array; derive in `useMemo` or JSX.
- `eas.json` has 4 profiles (development / preview / preview:ios / production). Store submission is intentionally out of scope for v1 — needs Apple Developer + Google Play accounts + legal entity + compliance work.

### Commands (from `mobile/`)

- `npx expo start` — dev server; scan QR with Expo Go
- `eas build --profile preview --platform android` — APK for Android sharing (requires free Expo account)
- `eas build --profile development` — dev client with HMR
```

- [ ] **Step 5: Verify shared tests + web build one more time**

Run from `web/`:
```
npm test
npm run build
```
Expected: all tests green (11 tests: 5 cetes + 6 store), build passes.

- [ ] **Step 6: Full manual verification checklist on device**

Run `npx expo start` from `mobile/`. On your phone with Expo Go, scan QR, then walk through:

1. Splash Cofre (branded if Step 2 was done, else Expo default) → transitions to login-lite
2. Login-lite: "Hola de nuevo.", "Bienvenida a Cofre, Ana.", "Continuar como Ana"
3. Tap Continuar → dashboard with balance $12,480.50, 4 quick actions, simular button, 3 seed movements, tab bar at bottom
4. Tap Enviar quick action → step1 with 3 contacts. Feel haptic on the action tap
5. Tap Mamá → step2, tab bar hidden. Toggle MXN/USD works, keypad works
6. Enter 500, tap Continuar → step3 confirmation. Slide-to-confirm requires REAL drag > 40px past 80% of track
7. Full drag → feel success haptic → 800ms spinner → animated check screen
8. Tap "Compartir comprobante" → text copied to clipboard
9. Tap "Volver al inicio" → dashboard, balance updated, new -$517.67 movement top of list
10. Tap Recibir quick action → feel haptic → 400ms later /recibir screen
11. On recibir: coral card "Dinero recibido $4,200 De: Carlos", accent-soft card "🌱 Aparta el 10% en CETES" with two buttons
12. Tap "Sí, apartar $420" → feel decide haptic → /ahorro/comprar?monto=420&origen=remesa
13. Slider works; tap "91 días" chip → bottom sheet slides up from bottom, 4 tenor options with projected +$X for each
14. Select 91d → sheet dismisses; Comprar CETES button
15. Tap Comprar CETES → /ahorro/confirmacion?id=<uid>, candado shackle draws, dot pops, detail rows populate
16. Tap Volver al inicio → dashboard, position now visible in /ahorro tab
17. Navigate to /ahorro tab → shows total apartado, position card "CETES 91 días $420"
18. Navigate to /invertir tab → placeholder + waitlist input works; disclaimer visible
19. Navigate to /tu tab → placeholder + Reiniciar demo button
20. Tap Reiniciar demo → app immediately redirects to login-lite (session reset)
21. Kill app in Expo Go, reopen → straight to dashboard (session persisted, state persisted via AsyncStorage)

Report which items pass and which fail. Any failures are new bugs to open.

- [ ] **Step 7: (Optional) EAS preview APK build**

This step requires the user to have an Expo account. If they don't, skip to Step 8.

Run from `mobile/`:
```
eas login       # one-time; interactive
eas build --profile preview --platform android
```
Expected: build queued on Expo's servers, completes in ~10-15 minutes, provides an install link/QR for the APK. Install on Android device, verify the same E2E flow works.

If Steps 5–6 pass but Step 7 is deferred (no Expo account yet), note it in the report as a follow-up.

- [ ] **Step 8: Commit final changes**

```bash
git add mobile/eas.json mobile/assets/ mobile/PrivacyInfo.xcprivacy CLAUDE.md
git commit -m "feat(mobile): EAS config, branded assets, PrivacyInfo, root docs"
```

---

## Post-Implementation Checklist

Before declaring done:

- [ ] `npm test` in `web/` passes 11/11 (5 cetes + 6 store)
- [ ] `npm run build` in `web/` passes
- [ ] Landing (production Vercel URL) still renders identically — no regression from store refactor
- [ ] Web `/app/*` on production Vercel still runs signature loop correctly
- [ ] `npx expo start` in `mobile/` boots without Metro errors
- [ ] Full E2E manual checklist (Task 12 Step 6) all 21 items pass on a real device
- [ ] Root CLAUDE.md updated with mobile subsystem documentation
- [ ] All 12 tasks committed to `main`

---

## Self-Review Notes

**Spec coverage:**
- §Objetivo (loop principal en Expo Go + APK Android) → Tasks 3, 4, 5, 6, 7, 8, 9, 10, 11, 12
- §Éxito 1 (signature loop en dispositivo) → Tasks 7, 8, 9 + Task 12 verification
- §Éxito 2 (APK build) → Task 12 Step 7
- §Éxito 3 (visual coherente con web, feel nativo) → NativeWind (Task 3), haptics (Task 4+), bottom sheet (Task 8), slide-to-confirm (Task 10)
- §Éxito 4 (lógica en shared/) → Tasks 1, 2
- §Éxito 5 (tres directorios hermanos sin monorepo tooling) → Task 1
- §Éxito 6 (app.json, eas.json, IDs listos) → Task 3 (app.json), Task 12 (eas.json, PrivacyInfo, assets)
- §Éxito 7 (landing + web /app/* sin regresión) → Task 2 Step 8 (smoke test), Task 12 Step 5 (final verify)
- §Alcance funcional (12 rutas) → Tasks 4 (login), 5 (tabs + Invertir + Tu), 6 (inicio), 7 (recibir), 8 (ahorro overview + comprar), 9 (confirmacion), 10 (enviar 3 pasos), 11 (remesas)
- §Arquitectura → Tasks 1 (shared/), 3 (Metro config), 4 (root layout, providers, gate)
- §Estado y datos → Tasks 1, 2 (store refactor), 4 (mobile instantiation)
- §Toques nativos → Task 4 (haptics wrapper), Task 8 (bottom sheet), Task 10 (slide-to-confirm)
- §Deploy y builds → Task 3 (app.json), Task 12 (eas.json, assets, PrivacyInfo)
- §Testing → Task 2 (adapted store tests), verification via manual checklist Task 12 Step 6
- §Riesgos: refactor store (Task 2 Step 8 verifies web), Metro watchFolders (Task 3 Step 7 + 14), NativeWind rough edges (used conservatively — no arbitrary values), @gorhom/bottom-sheet v5 for RN v7 (Step in Task 8 mentions but doesn't pin — implementer should verify version at install)
- Signature moment non-negotiable → Task 7 (`🌱 Aparta el 10% en CETES` verbatim)

**Placeholder scan:** No "TBD", no "add validation later". Every step has runnable code, exact commands, and exact expected output.

**Type consistency:**
- `createAppStore(storage: PersistStorage<unknown>): UseBoundStore<StoreApi<AppState>>` — matches Task 2's signature; consumed in web store.ts and mobile store.ts identically
- `CetesTenor = 28 | 91 | 182 | 364` from `@shared/lib/cetes` — used in TenorSheet (Task 8), comprar (Task 8), store's buyCetes (Task 2)
- `hasSession: boolean` — added to SEED (Task 2 Step 1), used in root layout gate (Task 4 Step 4), toggled by `setSession` (Task 2 Step 4)
- `Movement` type has `counterparty: string` (not optional) — all store actions populate it (Task 2)
- Store selectors NEVER slice/filter (Task 6 uses `useMemo` for slice; Task 11 uses `useMemo` for filter; TenorSheet, Ahorro overview select whole arrays and derive in JSX)
- `DraftRemittanceProvider` context in `mobile/src/components/app/draft-remittance.tsx` (Task 10 Step 1) — consumed by step1 (Task 10 Step 5), step2 (Step 6), step3 (Step 7) via `useDraftRemittance()`
- Haptic wrapper functions `tap`, `decide`, `success` from `@/lib/haptics` (Task 4 Step 2) — consumed in inicio (Task 6), recibir (Task 7), slide-to-confirm (Task 10)
- Route params: `router.push('/ahorro/comprar?monto=${tenPct}&origen=remesa')` in Task 7; read via `useLocalSearchParams<{monto?: string}>` in Task 8 — types align
- Route params: `router.replace('/ahorro/confirmacion?id=${pos.id}')` in Task 8; read via `useLocalSearchParams<{id?: string}>` in Task 9 — types align
