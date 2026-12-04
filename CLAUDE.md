# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository status

Three artifacts live in this repo:

- [WHITEPAPER.md](WHITEPAPER.md) — single source of truth for product scope, brand, and screen-by-screen behavior. Read this before any product-level change.
- [shared/](shared/) — TypeScript library shared by web and mobile: Zustand store factory (`createAppStore(storage)`), CETES math, format helpers, seed data. Unit tests run via web's Vitest.
- [web/](web/) — Next.js 16 (App Router) + Tailwind v4 marketing site + interactive `/app/*` demo. Deployed to Vercel.
- [mobile/](mobile/) — Expo (React Native) + Expo Router + NativeWind app. Runs via Expo Go and buildable as APK via EAS. Not yet submitted to stores.

### Commands (from `web/`)

- `npm run dev` — local dev server (Turbopack)
- `npm run build` — production build
- `npm run start` — serve the production build locally

### Deploy

Vercel CLI is installed. From `web/`:

- `vercel login` — one-time auth (interactive, must be run by the user)
- `vercel` — deploy a preview
- `vercel --prod` — promote to production

Alternatively, push the repo to GitHub and connect it in the Vercel dashboard; auto-detection picks up Next.js in `web/` (set Root Directory = `web`).

## Product context (load-bearing — do not restate the whitepaper, but honor it)

The product is **Cofre**, a Spanish-language financial wallet for the Mexican / US-diaspora Hispanic market. It bundles remittances, CETES savings, S&P 500 / ETF investing, Bitcoin, and (future phase) long/short trading in one app. Positioning is inspired by DNERO but explicitly not a clone.

Two deliverables are in scope:
1. A **mobile app** with a 5-tab bottom nav: Inicio, Remesas, Ahorro, Invertir, Tú.
2. A **single-page marketing site** with a fixed section order (see whitepaper §10).

Build the **MVP (Phase 1)** first. Phase 2 (S&P 500, BTC, cashback) and Phase 3 (long/short, premium) can be stubbed as "próximamente" or omitted entirely on first pass.

## Mobile architecture ([mobile/](mobile/))

- Expo SDK 57, Expo Router (file-based), NativeWind 4 (Tailwind for RN), Reanimated 4.
- Shares `shared/lib/*` via Metro's `watchFolders` config — no monorepo tooling.
- Zustand store instantiated in `mobile/src/lib/store.ts` with `AsyncStorage` (web uses `localStorage`; both consume the same `createAppStore(storage)` factory from `shared/lib/store.ts`).
- Root `mobile/app/_layout.tsx` gates on font loading + store hydration + auth (`hasSession` from store). Redirects to `/(auth)` when no session, to `/(tabs)/inicio` when signed in.
- Tabs live under `app/(tabs)/*`. Wizards (enviar), signature moment (recibir), and comprar/confirmacion live outside the tabs group so the tab bar hides automatically.
- Native touches: `expo-haptics` on quick actions and CTAs (`tap`/`decide`/`success` wrappers in `src/lib/haptics.ts`); `@gorhom/bottom-sheet` for CETES tenor picker; `react-native-gesture-handler` + Reanimated for slide-to-confirm (40px absolute + 80% guard).
- Zustand selector rule (learned the hard way in web): never `.slice()`, `.filter()`, or `.map()` inside a selector — returns new arrays each call and loops. Select the whole array; derive in `useMemo` or JSX.
- `eas.json` has 4 profiles (development / preview / preview:ios / production). Store submission is intentionally out of scope for v1 — needs Apple Developer + Google Play accounts + legal entity + compliance work.

### Commands (from `mobile/`)

- `npx expo start` — dev server; scan QR with Expo Go
- `eas build --profile preview --platform android` — APK for Android sharing (requires free Expo account)
- `eas build --profile development` — dev client with HMR

## Non-negotiable constraints

These are easy to get wrong and expensive to fix later. Enforce them in any code you generate:

- **Brand isolation from DNERO.** Do not copy DNERO's logo, exact typography, or brand assets. Cofre is inspired by DNERO's *approach*, not its identity. Use the palette and type in whitepaper §3.
- **Color semantics are load-bearing.** `accent` (#D9A441 dorado) is reserved for savings/investment surfaces (CETES, S&P 500). `action` (#FF6B4A coral) is reserved for remittances and urgent CTAs. `primary` (#1B2A4A azul noche) anchors the brand chrome. Do not use these interchangeably — users navigate by color.
- **Language & tone.** Everything user-facing is in Spanish, always tuteo ("tú"), never "usted". Warm, plain-language, no financial jargon.
- **Never use the word "banco"** in user-facing copy unless a real banking license backs it. Use "cuenta digital" or "institución financiera".
- **Mandatory investment risk disclaimer** on any investment or crypto screen/section: *"Invertir conlleva riesgos, incluyendo la posible pérdida del capital. Rendimientos pasados no garantizan resultados futuros."*
- **All money flows are mocked.** No real payment rails, no real KYC, no real custody. Use realistic MXN and USD sample data. Real integrations (IFPE, CNBV, exchanges, remittance corridors) are out of scope for the prototype.
- **Typography:** Poppins (headings) + Inter (body/numerals). Use Inter tabular for aligned money columns.

## Web architecture ([web/](web/))

- Next.js 16 App Router with `src/` layout. Server Components by default; only the CETES simulator is `"use client"` because it needs local state.
- Tailwind v4 with tokens in [web/src/app/globals.css](web/src/app/globals.css) via `@theme` — no `tailwind.config.js`. Brand colors are named (`bg-primary`, `bg-accent`, `bg-action`, `text-ink`, `text-ink-muted`, `border-hairline`). Do not reintroduce raw hex values in JSX; extend `@theme` instead.
- Landing sections live in [web/src/components/](web/src/components/) and are composed in [web/src/app/page.tsx](web/src/app/page.tsx) in the order defined by whitepaper §10.
- Fonts loaded via `next/font/google` in [web/src/app/layout.tsx](web/src/app/layout.tsx): Poppins (`--font-poppins` / `font-heading`) and Inter (`--font-inter` / body default). `<html lang="es-MX">` is intentional.
- The CETES simulator uses a fixed reference rate constant (`CETES_ANNUAL_RATE`); if that becomes user-visible business logic it needs a data source and the "*tasa referencial*" disclaimer must stay attached.

## Web architecture — `/app/*` demo subsystem

The `/app` route group is an interactive prototype of the Cofre mobile experience, running entirely client-side (no backend, no auth, all data mocked).

### Entry points

- Landing Nav, Hero CTA, and the bottom CTA section all link to `/app`.
- `/app` renders a login-lite screen (bezel framed, `AppShell`). Pressing "Continuar" navigates to `/app/inicio`.

### Screen list

| Route | Title | Notes |
|---|---|---|
| `/app` | Cofre · App | Login-lite; inherits layout title |
| `/app/inicio` | Cofre · Inicio | Dashboard, quick-actions, movements |
| `/app/enviar` | Cofre · Enviar remesa | 3-step send flow (`?step=1/2/3`) |
| `/app/recibir` | Cofre · Recibiste dinero | CETES upsell (signature cross-sell) |
| `/app/remesas` | Cofre · Remesas | Remittance history |
| `/app/ahorro` | Cofre · Ahorro | CETES positions dashboard |
| `/app/ahorro/comprar` | Cofre · Comprar CETES | Shared CETES simulator (`variant="app"`) |
| `/app/ahorro/confirmacion` | Cofre · ¡Listo! | Purchase confirmation |
| `/app/invertir` | Cofre · Invertir | Placeholder + waitlist |
| `/app/tu` | Cofre · Tu perfil | Placeholder + reset-demo button |

### State management

Zustand store in `web/src/lib/store.ts`, persisted to `localStorage` via `zustand/middleware/persist`. Seed data lives in `web/src/lib/seed.ts`. To reset state go to `/app/tu` and press "Reiniciar demo".

### Page split pattern

Each `/app/*` page that needs a browser-tab title is split into two files:
- `page.tsx` — Server Component; exports `metadata` and renders the sibling `_client.tsx`.
- `_client.tsx` — holds the `"use client"` implementation.

This lets Next.js hoist `metadata` (which requires a Server Component) while keeping Zustand hooks in client components. The `/app/layout.tsx` sets `robots: { index: false, follow: false }` globally — do not duplicate per page.

### CETES simulator

`web/src/components/cetes/simulator.tsx` is shared between the landing (`variant="landing"`, no `onBuy`) and the app (`variant="app"`, receives `onBuy` callback that writes to the Zustand store). The fixed reference rate constant is `CETES_ANNUAL_RATE` in `web/src/lib/cetes.ts`; keep the "*tasa referencial*" disclaimer attached wherever it appears.

## When extending

- Mock data must be realistic: MXN in the hundreds–thousands, USD in the tens–hundreds, plausible Mexican names, real ETF tickers (VOO, SPY, IVV), real CETES tenors (28, 91, 182, 364 días).
- Any new investment/crypto surface must carry the risk disclaimer (already present in [web/src/components/footer.tsx](web/src/components/footer.tsx) globally; add locally to new dedicated screens).
- The "Recibir remesa" screen (when the mobile app is built) must include the **"Aparta el 10% en CETES"** upsell — this is the product's signature cross-sell.

## graphify

This project has a knowledge graph at graphify-out/ with god nodes, community structure, and cross-file relationships.

Rules:
- For codebase questions, first run `graphify query "<question>"` when graphify-out/graph.json exists. Use `graphify path "<A>" "<B>"` for relationships and `graphify explain "<concept>"` for focused concepts. These return a scoped subgraph, usually much smaller than GRAPH_REPORT.md or raw grep output.
- If graphify-out/wiki/index.md exists, use it for broad navigation instead of raw source browsing.
- Read graphify-out/GRAPH_REPORT.md only for broad architecture review or when query/path/explain do not surface enough context.
- After modifying code, run `graphify update .` to keep the graph current (AST-only, no API cost).
