# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository status

Two artifacts live in this repo:

- [WHITEPAPER.md](WHITEPAPER.md) — single source of truth for product scope, brand, and screen-by-screen behavior. Read this before any product-level change.
- [web/](web/) — Next.js 16 (App Router) + Tailwind v4 marketing site. Deployed to Vercel.

The **mobile app** (React Native / Expo per the whitepaper) has not been scaffolded yet. When it is added, place it in `mobile/` and update this file.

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

## When extending

- Mock data must be realistic: MXN in the hundreds–thousands, USD in the tens–hundreds, plausible Mexican names, real ETF tickers (VOO, SPY, IVV), real CETES tenors (28, 91, 182, 364 días).
- Any new investment/crypto surface must carry the risk disclaimer (already present in [web/src/components/footer.tsx](web/src/components/footer.tsx) globally; add locally to new dedicated screens).
- The "Recibir remesa" screen (when the mobile app is built) must include the **"Aparta el 10% en CETES"** upsell — this is the product's signature cross-sell.
