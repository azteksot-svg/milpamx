# Cofre — Mobile Web App v1 (Design Spec)

**Fecha:** 2026-09-01
**Autor:** brainstormeado con Claude Code
**Estado:** Aprobado por secciones en chat. Pendiente revisión escrita.

## Contexto

Cofre es una cartera financiera integral para la comunidad hispana (ver [WHITEPAPER.md](../../../WHITEPAPER.md)). Actualmente en el repo existe la landing en Next.js 16 + Tailwind v4 + Motion desplegada en Vercel ([web/](../../../web/)). La app móvil nativa (React Native / Expo per whitepaper) está pendiente.

Este spec cubre **Fase 1**: una app web móvil renderizada como rutas `/app/*` dentro del mismo proyecto Next.js, desplegada a la misma URL de Vercel. **Fase 2** (app nativa Expo) queda fuera de este documento y se brainstormeará por separado.

## Objetivo

Construir una experiencia interactiva de la app Cofre que se pueda compartir por link, corra en desktop y móvil, y demuestre el **signature moment del producto**: *recibir una remesa y apartar el 10% en CETES en un solo tap*. La app no es un producto de usuarios finales — es una demo funcional para pitches, investors, y usuarios curiosos que llegan desde la landing.

Non-goals:
- No es la app real (no hay backend, no hay auth real, no hay integraciones de dinero).
- No cubre las 14 pantallas del MVP del whitepaper — solo el loop principal (6 pantallas activas + 3 placeholders).
- No es una PWA instalable (v1 no incluye manifest ni service worker).

## Éxito

La v1 es exitosa si:

1. Un visitante puede completar el loop **Inicio → Simular remesa → Apartar en CETES → Confirmación** sin fricción, en <60 segundos.
2. La app se ve como una app real (no una página web) en desktop, con el phone-frame flotante.
3. El estado persiste entre refresh (compras hechas se ven al volver).
4. Un botón "Reiniciar demo" limpia todo para el siguiente pitch.
5. Landing sigue funcionando idéntico, sin regresiones.
6. Deploy a Vercel prod es un `vercel --prod` sin config extra.

## Alcance funcional (loop principal)

**6 pantallas activas:**

| Ruta | Función |
|---|---|
| `/app` | Login-lite: "Continuar como Ana Martínez", un solo botón, sin OTP/form |
| `/app/inicio` | Dashboard: saldo, 4 accesos rápidos, movimientos recientes, botón "Simular remesa recibida" |
| `/app/enviar` | Wizard 3 pasos: destinatario → monto (con FX en vivo mock) → confirmación con slide-to-confirm |
| `/app/recibir` | Pantalla de recepción + **card upsell obligatoria "Aparta el 10% en CETES"** |
| `/app/ahorro` | Vista CETES: simulador embebido, posiciones activas, botón "Comprar CETES" |
| `/app/ahorro/comprar` | Simulador con `initialAmount` pre-cargado si viene desde el upsell (`?monto=420&origen=remesa`) |
| `/app/ahorro/confirmacion` | Éxito post-compra: ícono animado, detalle, botón "Volver al inicio" |

**Pantallas adicionales (historial y placeholders):**

| Ruta | Función |
|---|---|
| `/app/remesas` | Historial de envíos/recepciones + accesos rápidos a Enviar/Recibir |
| `/app/invertir` | Placeholder "Próximamente" con lista de features + input "Avísame" |
| `/app/tu` | Placeholder "Próximamente" + botón "Reiniciar demo" |

**Tab bar inferior** (5 pestañas siempre visibles): Inicio · Remesas · Ahorro · Invertir · Tú.
Excepciones:
- `/app` (login-lite) — sin tabs
- Pasos internos de `/app/enviar` (paso 2+) — sin tabs, modo focus con botón "Cancelar" en el header

## Arquitectura

### Estructura de archivos

```
web/src/app/
  page.tsx                       ← landing (ya existe, sin cambios estructurales)
  app/
    layout.tsx                   ← Server Component; envuelve en <AppShell> client
    page.tsx                     ← Login-lite (/app)
    inicio/page.tsx
    enviar/page.tsx
    recibir/page.tsx
    remesas/page.tsx
    ahorro/page.tsx
    ahorro/comprar/page.tsx
    ahorro/confirmacion/page.tsx
    invertir/page.tsx
    tu/page.tsx
web/src/components/
  app/
    app-shell.tsx                ← Client wrapper: StoreProvider + PhoneFrame + TabBar + hydration gate
    phone-frame.tsx              ← Bezel+notch en desktop, passthrough en móvil
    tab-bar.tsx                  ← 5 pestañas, resalta activo, oculta según pathname
    app-header.tsx               ← Header configurable por pantalla (título, back, acción)
    placeholder-screen.tsx       ← Componente compartido para /invertir y /tu
  cetes/
    simulator.tsx                ← Refactor: prop `variant: "landing" | "app"`, `initialAmount?`
web/src/lib/
  store.ts                       ← Zustand + persist middleware
  seed.ts                        ← Datos iniciales (user, balance, contacts, movements, fxRate)
  cetes.ts                       ← estimateCetesGrowth(amount, months, rate) — función pura
  format.ts                      ← formatMXN, formatUSD, formatFX helpers
```

### Layout `/app/*`

- `/app/layout.tsx` es Server Component. Setea metadata (título por pantalla vía `generateMetadata` en cada page), `robots: { index: false }` para bloquear indexación de la demo.
- Envuelve `{children}` en `<AppShell>` (client component) que contiene:
  - `<StoreProvider>` — Zustand se instancia una vez cliente-lado
  - Hydration gate — bloquea render hasta `useStore.persist.hasHydrated()`
  - `<PhoneFrame>` — bezel en desktop, passthrough en móvil
  - `{children}` — la pantalla actual
  - `<TabBar>` — decide visibilidad según `usePathname()`
- Transición entre pantallas con `AnimatePresence mode="wait"` de Motion, fade+slide sutil.

### PhoneFrame responsivo

```
< md (768px):  render(children)   // sin chrome, el navegador es el bezel
≥ md:          <div bezel>
                 <div notch />
                 <div screen 390×844 overflow-y-auto>{children}</div>
               </div>
               + fondo animado (halos accent/action del landing) alrededor
```

- Bezel: `rounded-[44px]` primary, sombra `shadow-2xl shadow-primary/25`
- El scroll ocurre *dentro* del screen, no en la página, para simular scroll en dispositivo.
- Notch centrado top, ancho 100-112px, alto ~24px.

### TabBar

- 5 items: Inicio, Remesas, Ahorro, Invertir, Tú
- Cada uno con ícono lineal + label pequeño
- El activo se resalta con color `text-primary` (los inactivos `text-ink-muted`)
- Se oculta cuando `pathname === "/app"` o cuando la pantalla está en modo focus (declarado en el page via un flag pasado por contexto o simplemente por ruta specific: `/app/enviar` con `?step=2|3`)

### AppHeader

- Componente compartido con props: `title?`, `back?: boolean | href`, `action?: { label, onClick }`
- Cada page decide su header. En `/app/inicio` no hay header (el saludo "Hola, Ana" es contenido).

## Estado y datos

### Store shape (Zustand)

```ts
type Contact = {
  id: string;
  name: string;
  city: string;
  initials: string;
  tint: "action" | "accent" | "primary";
};

type Movement = {
  id: string;
  type: "remittance_sent" | "remittance_received" | "cetes_buy" | "cetes_interest";
  amount: number;        // signed, negativo = salida
  currency: "MXN" | "USD";
  counterparty?: string; // "Carlos", "CETES 91d", "VOO"
  timestamp: number;
};

type CetesPosition = {
  id: string;
  principal: number;
  tenor: 28 | 91 | 182 | 364;
  purchasedAt: number;
  maturityAt: number;
  estimatedYield: number;
};

type AppState = {
  user: { name: "Ana Martínez"; initials: "AM"; city: "Guadalajara, JAL" };
  balance: { mxn: number; usd: number };
  contacts: Contact[];
  movements: Movement[];         // ordenado desc por timestamp
  cetesPositions: CetesPosition[];
  fxRate: number;                // 17.85 fijo
  lastReceivedAt?: number;       // para gate del botón "Simular remesa recibida"
  waitlist: { invertir?: string; tu?: string };  // emails de placeholders

  sendRemittance(input: { contactId: string; amountMXN: number; feeMXN: number }): Movement;
  receiveRemittance(amount?: number): Movement;    // default 4200 MXN
  buyCetes(amount: number, tenor: 28|91|182|364): CetesPosition;
  addToWaitlist(surface: "invertir" | "tu", email: string): void;
  reset(): void;
};
```

### Persistencia

- `persist` middleware con key `cofre:app:v1`, storage `localStorage`.
- `<AppShell>` bloquea children hasta `useStore.persist.hasHydrated() === true` para evitar flash SSR/CSR.
- Splash mínimo durante hydration: PhoneFrame vacío con un pulso sutil en el centro (~200ms típicamente).

### Seed inicial

```ts
{
  user: { name: "Ana Martínez", initials: "AM", city: "Guadalajara, JAL" },
  balance: { mxn: 12480.50, usd: 0 },
  contacts: [
    { id: "1", name: "Mamá",     city: "Guadalajara, JAL",  initials: "MG", tint: "action" },
    { id: "2", name: "Hermana",  city: "Ciudad de México",  initials: "HG", tint: "accent" },
    { id: "3", name: "Primo",    city: "Monterrey, NL",     initials: "PG", tint: "primary" },
  ],
  movements: [
    { id: "m1", type: "remittance_received", amount: +4200, currency: "MXN", counterparty: "Carlos",       timestamp: <yesterday> },
    { id: "m2", type: "cetes_buy",           amount: -1000, currency: "MXN", counterparty: "CETES 91d",    timestamp: <-3d> },
    { id: "m3", type: "cetes_interest",      amount:   +12, currency: "MXN", counterparty: "CETES 91d",    timestamp: <-1d> },
  ],
  fxRate: 17.85,
  cetesPositions: [],
  waitlist: {},
}
```

## Interacciones clave

### A. Enviar remesa

Wizard de 3 pantallas (no modal):

1. **Destinatario** — lista de contactos con avatares tintados, botón "Nuevo destinatario" en header.
2. **Monto** — teclado numérico grande, switch MXN/USD arriba con conversión en vivo, muestra "Comisión: $0.99 · Total: $X".
3. **Confirmación** — resumen + **slide-to-confirm** (gesto táctil). Al confirmar:
   - 800ms de "Enviando..." con spinner dorado
   - Pantalla de éxito con SVG check verde animado
   - `store.sendRemittance()` → resta saldo, añade movement
   - Botón "Compartir comprobante" (mock: copia texto al clipboard)

### B. Recibir remesa (signature moment)

- `/app/inicio` tiene botón "Simular remesa recibida" (solo si `lastReceivedAt` es >30 min atrás o no existe).
- Al tocarlo: `store.receiveRemittance()` → suma $4,200 al saldo con animación de contador → navega a `/app/recibir` tras 400ms.
- `/app/recibir`:
  - Card grande "Recibiste $4,200 de Carlos" con confetti sutil (respeta `useReducedMotion`)
  - Debajo: **card obligatoria** con fondo `bg-accent-soft`, título "🌱 Aparta el 10% en CETES", subtítulo con proyección ("Con $420 podrías tener $463 en 12 meses"), dos botones: **"Sí, apartar $420"** (primary) y "Ahora no" (ghost)
  - "Sí, apartar" → `router.push('/app/ahorro/comprar?monto=420&origen=remesa')`

### C. Comprar CETES

- `/app/ahorro/comprar` renderiza `<CetesSimulator variant="app" initialAmount={monto} />`.
- El simulador es un componente compartido con landing (`web/src/components/cetes/simulator.tsx`):
  - Landing lo importa con `variant="landing"` → CTA "Empezar a ahorrar" (link a `#descarga`), selector en meses (3/6/12/24) — simplicidad para visitantes
  - App lo importa con `variant="app"` → CTA "Comprar CETES" (ejecuta `store.buyCetes()` y navega a confirmación), selector en tenors CETES reales (28/91/182/364 días) — fidelidad para la simulación de compra
- El prop `variant` controla el selector de plazo. La función de cálculo es la misma en ambos casos.
- Cálculo de rendimiento vive en `web/src/lib/cetes.ts` como función pura `estimateCetesGrowth(amount, days, annualRate)`. La firma es en días para no forzar conversiones; el caller pasa `months * 30` o el tenor directo.

### D. Confirmación post-compra

- Ícono candado animado (path drawing con Motion, ~700ms)
- "¡Listo! Apartaste $420 en CETES 91 días"
- Detalle: fecha vencimiento, rendimiento estimado, mensaje "Verás intereses cada día"
- Botón "Volver al inicio" → `router.push('/app/inicio')`
- Dashboard actualizado muestra card "Tu ahorro" con posiciones activas

### E. Placeholders (Invertir, Tú)

- Componente compartido `<PlaceholderScreen>` con props: `title`, `icon`, `bullets: string[]`, `waitlistKey: "invertir" | "tu"`
- Input "Avísame cuando esté listo" → `store.addToWaitlist(key, email)` → confirmación inline
- `/app/tu` adicionalmente muestra botón "Reiniciar demo" que llama `store.reset()`

## Conexión con landing

### Entradas a `/app` desde landing

- **Nav (mobile)** — mantiene ambos botones: "Prueba la app" (primary, → `/app`) + "Descargar" (ghost, → `#descarga`)
- **Nav (desktop)** — reemplaza "Descargar" por "Prueba la app" (el CTA de descarga sigue en el hero y CTA final, no hay app real todavía)
- **Hero** — mantiene botones App Store / Google Play, añade link secundario "O prueba la demo interactiva →" bajo los store badges
- **CTA download** — mantiene stores, añade link secundario "Probar demo en el navegador"

### Compartir código

- **Design tokens** — via Tailwind `@theme` en `globals.css`, ambos consumen (`bg-primary`, `text-accent`, etc.). Sin cambios.
- **Motion utils** (`Reveal`, `CountUp`, `RotatingWord`) — reutilizados sin cambios.
- **Logo** — reutilizado.
- **CETES simulator** — refactorizado a `web/src/components/cetes/simulator.tsx` + `web/src/lib/cetes.ts`. Landing y app consumen el mismo componente con `variant` distinto.
- **Format helpers** — `web/src/lib/format.ts` compartido.
- **Phone mockup del hero** (`web/src/components/phone-mockup.tsx`) — NO se convierte en la app real. Se queda como asset de marketing estático con las animaciones que tiene. La app real es un renderer diferente en `/app/*`.

### Metadata

- `/app/layout.tsx` → `robots: { index: false }` (no queremos que Google indexe la demo)
- Cada page setea título vía `generateMetadata`: "Cofre · Inicio", "Cofre · Enviar remesa", etc.

## Testing

**No hay tests E2E ni de componentes en v1.** ROI negativo para una demo UI-first que va a mutar rápido.

**Tests unitarios (Vitest) — dos módulos únicamente:**

- `web/src/lib/cetes.ts` — ~5 casos: montos y plazos variados, edge cases (0, negativos, rates extremos). Vive en dos superficies (landing + app), un bug rompe ambas.
- `web/src/lib/store.ts` — 3-4 tests de acciones core: `sendRemittance` resta saldo y añade movement, `buyCetes` crea posición y resta saldo, `receiveRemittance` suma saldo, `reset` vuelve al seed.

**Setup:** Vitest se instala como devDep si no está. Config mínimo, sin coverage gate. Tests corren con `npm test` desde `web/`.

**Checklist de verificación manual** (antes de decir "listo"):

1. Landing sigue funcionando (build passa, intro corre, todas las secciones cargan)
2. `/app` → tap "Continuar como Ana" → `/app/inicio` con saldo correcto
3. Loop enviar: Inicio → Enviar → 3 pasos → Éxito → saldo actualizado, movement nuevo
4. **Loop signature**: Inicio → "Simular remesa recibida" → `/app/recibir` → "Sí, apartar" → `/app/ahorro/comprar` con monto pre-cargado → confirmar → `/app/ahorro/confirmacion` → volver → dashboard muestra posición CETES
5. Refresh en cualquier pantalla → estado persiste
6. Botón "Reiniciar demo" en `/app/tu` → todo vuelve al seed
7. PhoneFrame: desktop muestra bezel, móvil ocupa toda la pantalla
8. Tabs: navegación, tab activo resaltado, oculto donde corresponde
9. Placeholders se ven decentes (no huecos)
10. `npm run build` pasa, `vercel --prod` deploya sin config extra

## Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Flash SSR/CSR con Zustand persist | `<AppShell>` bloquea render hasta `hasHydrated()` con splash mínimo del PhoneFrame vacío |
| Pantallas más altas que 844px en desktop | Contenedor interno del PhoneFrame scrollea (`overflow-y-auto`), no la página |
| Refactor de CETES simulator rompe el landing | Refactorizar en un commit aislado, verificar landing en dev antes de construir la variante `app` |
| Confetti caro en móviles viejos | Skippear si `useReducedMotion === true` |
| Server Component intentando importar el store cliente | El store solo se importa desde componentes marcados `"use client"`. Los page.tsx bajo `/app/*` son client components (se declaran así) |
| Botón "Simular remesa" desaparece si el usuario ya recibió una | Gate por `lastReceivedAt > 30 min` — reutilizable dentro de la misma sesión de pitch |

## Fuera de scope (explícito, para gestionar expectativas)

- Onboarding real (KYC, INE, selfie) — placeholder futuro
- OTP por SMS — placeholder futuro
- Tab Tarjeta con vista 3D interactiva — placeholder "Próximamente"
- S&P 500, Bitcoin, trading — placeholders
- Perfil funcional (biometría, notificaciones) — placeholder
- Referidos funcionales — código visible sin integración
- Educación con lecciones consumibles — placeholder o lista sin contenido
- PWA manifest / service worker — no v1
- Analytics — no v1 (se activará junto con Vercel Analytics del landing cuando exista)
- Tests E2E con Playwright — no v1 (agregar si esto va a un pitch crítico)
- App nativa Expo — Fase 2, brainstorm separado

## Decisiones ya tomadas (referencia)

| Decisión | Elegido | Alternativa descartada |
|---|---|---|
| Web mobile ahora, Expo después | Sí | Solo Expo / solo web / ambas simultáneas |
| Alcance v1 | Loop principal (6 pantallas) | MVP completo (14 pantallas) / solo 3 hero |
| Presentación desktop | Phone frame flotante | Full-viewport / split con QR |
| Datos | Zustand + localStorage | Estáticos / mock API con route handlers |
| Ruteo | Rutas por pantalla | SPA single-route |
| Slide-to-confirm en confirmación de remesa | Sí | Botón simple |
| Confetti en `/app/recibir` | Sí (respetando reduced motion) | Sin confetti |
| Botón "Simular remesa recibida" en dashboard | Sí (gated) | Recepción automática al entrar |
| Reutilización del phone-mockup del hero | No — son artefactos distintos | Forzar reutilización |
