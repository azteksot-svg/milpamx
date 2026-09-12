# Cofre — Mobile Expo App v1 (Design Spec)

**Fecha:** 2026-09-11
**Autor:** brainstormeado con Claude Code
**Estado:** Aprobado por secciones en chat. Pendiente revisión escrita.

## Contexto

Cofre ya tiene una landing (Next.js 16) y una app web móvil (`/app/*` en el mismo proyecto, Zustand + persist localStorage) desplegadas en Vercel — ver [WHITEPAPER.md](../../../WHITEPAPER.md) y [docs/superpowers/specs/2026-09-01-cofre-mobile-web-app-design.md](2026-09-01-cofre-mobile-web-app-design.md). Este spec cubre la versión **nativa** de la app usando Expo (React Native), estructurada para poder distribuirse eventualmente a TestFlight + Play Store, pero **sin realizar submission** en este entregable.

## Objetivo

Construir la app Cofre como Expo native, corriendo en Expo Go y buildable como APK descargable (Android) vía EAS. Preservar el signature moment del producto (recibir remesa → apartar 10% en CETES en un tap), aprovechar toques nativos que en web no se pueden (haptics, bottom sheets, gesture físico), y compartir toda la lógica de negocio con la app web vía carpeta `shared/`.

Non-goals:
- No submission a App Store ni Play Store en este ciclo.
- No autenticación real, no KYC real, no backend.
- No push notifications, no biometría, no OTA updates.
- No las 14 pantallas del MVP whitepaper — solo el loop principal (6 activas + placeholders).
- No trading, no Bitcoin funcional, no S&P 500 funcional (todo placeholder).

## Éxito

Esta v1 es exitosa si:

1. Un visitante puede completar el signature loop en un iPhone o Android real vía Expo Go, en <60 segundos, con haptics y gestos nativos correctos.
2. `eas build --profile preview --platform android` produce un APK instalable en Android físico, y el signature loop funciona idéntico.
3. La app se ve visualmente coherente con la web (misma paleta, misma tipografía, mismos componentes conceptuales) pero se SIENTE nativa (transiciones, gestures, haptics).
4. La lógica de store/cetes/format vive en `shared/` — un fix futuro en la lógica de negocio se propaga automáticamente a ambas plataformas.
5. El repo tiene `mobile/`, `web/`, y `shared/` como directorios hermanos sin monorepo tooling (Turborepo/pnpm workspaces).
6. Los archivos `app.json`, `eas.json`, bundle IDs, icons, splash están listos para submission futura — solo falta el paso legal/administrativo (Apple Developer + Google Play + entidad legal + compliance).
7. Landing y web `/app/*` en Vercel siguen funcionando sin regresiones.

## Alcance funcional (loop principal, 6 pantallas activas)

Idéntico al alcance del web `/app/*` — ver spec previo. Screens en Expo Router:

| Ruta Expo Router | Función |
|---|---|
| `app/(auth)/index.tsx` | Login-lite ("Continuar como Ana Martínez") |
| `app/(tabs)/inicio.tsx` | Dashboard: saldo, 4 quick actions con haptic feedback, movimientos, botón "Simular remesa" |
| `app/enviar/step1.tsx` | Destinatario picker (contact list) |
| `app/enviar/step2.tsx` | Monto + numeric keypad + MXN/USD toggle (tab bar oculto) |
| `app/enviar/step3.tsx` | Confirmación + slide-to-confirm gesture nativo (tab bar oculto) |
| `app/recibir.tsx` | Card recibido + upsell CETES (dos botones — signature moment) |
| `app/ahorro/index.tsx` | Overview: total apartado + posiciones activas |
| `app/ahorro/comprar.tsx` | Simulador con bottom sheet nativo para tenor picker |
| `app/ahorro/confirmacion.tsx` | Success con candado animado (Reanimated) |
| `app/(tabs)/remesas.tsx` | Historial de remesas + accesos rápidos |
| `app/(tabs)/invertir.tsx` | Placeholder "Próximamente" + waitlist |
| `app/(tabs)/tu.tsx` | Placeholder + botón "Reiniciar demo" |

**Tab bar** — 5 tabs (Inicio, Remesas, Ahorro, Invertir, Tú) via Expo Router `(tabs)` group. Rutas fuera del group (enviar, recibir, ahorro/*) no muestran tabs — Expo Router lo maneja automático.

## Arquitectura

### Estructura del monorepo (sin monorepo tooling)

```
dneroapp/
├── shared/
│   ├── package.json           # name: "@cofre/shared", main, types, no runtime deps
│   └── lib/
│       ├── cetes.ts           # movido desde web/src/lib/cetes.ts
│       ├── cetes.test.ts
│       ├── format.ts          # movido
│       ├── seed.ts            # movido (Contact, Movement, CetesPosition, SEED)
│       ├── store.ts           # refactored: createAppStore(storage) factory
│       └── store.test.ts      # usa in-memory storage
├── web/                       # existente
│   ├── src/lib/*.ts           # re-exports de shared/lib/*
│   ├── vitest.config.ts       # test.include añade "../shared/lib/**/*.test.ts"
│   └── ... (resto sin cambios)
├── mobile/                    # NUEVO
│   ├── app/                   # Expo Router file-based screens
│   ├── src/
│   │   ├── components/{ui,app,typography}/
│   │   ├── lib/{store,haptics,format}.ts
│   │   └── theme/tokens.ts
│   ├── assets/{icon,splash,adaptive-icon}.png + fonts/
│   ├── tailwind.config.js
│   ├── babel.config.js
│   ├── metro.config.js        # watchFolders: ['../shared']
│   ├── app.json
│   ├── eas.json
│   ├── tsconfig.json          # paths: "@shared/*": ["../shared/*"]
│   └── package.json
└── docs/superpowers/...       # existente
```

**Sin `package.json` en la raíz.** Cada sub-proyecto es independiente. `shared/` tiene su propio `package.json` mínimo solo para satisfacer TypeScript/Node resolution.

### Reutilización de lógica

**Web** reexporta los módulos "puros" (sin side effects) con una sola línea:
```ts
// web/src/lib/cetes.ts
export * from "../../../shared/lib/cetes";
// Idem para format.ts y seed.ts
```

Para `store.ts` (que necesita instanciar el factory con storage específico), NO es re-export puro:
```ts
// web/src/lib/store.ts
import { createAppStore } from "../../../shared/lib/store";
import { createJSONStorage } from "zustand/middleware";
export const useAppStore = createAppStore(createJSONStorage(() => localStorage));
```

**Mobile** importa vía alias `@shared/*` — Expo SDK 51+ tiene soporte nativo para tsconfig paths en Metro; si el proyecto queda en una SDK más vieja, fallback a `babel-plugin-module-resolver`. Ejemplo:
```ts
import { estimateCetesGrowth, CETES_ANNUAL_RATE } from "@shared/lib/cetes";
```

**Refactor de `store.ts`:** hoy exporta `useAppStore` directamente con `localStorage`. Se convierte en factory:

```ts
// shared/lib/store.ts
export function createAppStore(storage: PersistStorage<AppState>) {
  return create<AppState>()(persist(baseImplementation, {
    name: "cofre:app:v1",
    storage,
  }));
}
```

Cada plataforma provee su storage:
- **Web**: `createJSONStorage(() => localStorage)`
- **Mobile**: `createJSONStorage(() => AsyncStorage)` (via `@react-native-async-storage/async-storage`)

Los tests en `shared/lib/store.test.ts` usan un in-memory storage mock. Los tests actuales que usan `useAppStore.getState()` se adaptan para crear su propia instancia con el mock.

### Configuración Metro (bundler Expo)

```js
// mobile/metro.config.js
const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, "..");

const config = getDefaultConfig(projectRoot);
config.watchFolders = [path.resolve(workspaceRoot, "shared")];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(workspaceRoot, "node_modules"),
];
config.resolver.disableHierarchicalLookup = true;
module.exports = config;
```

### Root layout y bootstrap

`mobile/app/_layout.tsx` orquesta:
1. `SplashScreen.preventAutoHideAsync()` en carga
2. Cargar Poppins + Inter vía `@expo-google-fonts/poppins` y `@expo-google-fonts/inter`
3. Hidratar Zustand persist (`useAppStore.persist.onFinishHydration`)
4. Cuando fuentes cargadas AND store hidratado → `SplashScreen.hideAsync()`
5. Render `<GestureHandlerRootView>` → `<SafeAreaProvider>` → `<BottomSheetModalProvider>` → `<Stack>` con las rutas
6. Auth gate: si `hasSession === false`, redirect a `(auth)/index`; sino, redirect a `(tabs)/inicio`

`hasSession` es un boolean en el store, default `false`. Al tap "Continuar como Ana" en login-lite: `setSession(true)` + `router.replace('/(tabs)/inicio')`. `reset()` pone `hasSession = false`.

### Wizard `enviar/`

State compartido entre step1/step2/step3 vía un slim context provider `<DraftRemittanceProvider>` que envuelve el stack `enviar/_layout.tsx`. Al confirmar en step3: `sendRemittance()` del store + limpiar draft context + `router.replace('/(tabs)/inicio')`.

No usamos search params para el draft state (a diferencia de web) porque el back-button nativo del sistema navega entre steps naturalmente y el draft debe persistir entre step1↔step2↔step3 sin gymnastics.

### Route params para signature moment

`/recibir` → tap "Sí, apartar $420" → `router.push('/ahorro/comprar?monto=420&origen=remesa')`. `comprar.tsx` lee `useLocalSearchParams()` de `expo-router` — misma mecánica que web.

## Estado y datos

Reutiliza el store existente (`AppState`, `Contact`, `Movement`, `CetesPosition`, seed data, todas las acciones) sin cambios de forma — solo el refactor a `createAppStore(storage)` mencionado arriba.

Persistencia mobile: `@react-native-async-storage/async-storage`, key `cofre:app:v1` (misma que web para preservar continuidad conceptual — aunque cada dispositivo tiene su propio storage).

Nuevo action: `setSession(v: boolean)` que actualiza `hasSession`. `reset()` también pone `hasSession = false`.

## Toques nativos

### Haptics (`expo-haptics`)

Wrapper en `mobile/src/lib/haptics.ts`:
```ts
export const tap = () => Haptics.selectionAsync();
export const decide = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
export const success = () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
```

Puntos de uso:
- `tap()` en cada quick action del dashboard (Enviar/Recibir/Ahorrar/Invertir)
- `decide()` en el botón "Sí, apartar $X" del upsell CETES
- `success()` al confirmar el slide en enviar/step3

### Bottom sheet para tenor picker (`@gorhom/bottom-sheet@5`)

En `ahorro/comprar.tsx`, el tenor no es una fila de 4 botones sino un chip "91 días" que abre un bottom sheet:
- 4 opciones (28d / 91d / 182d / 364d) grandes con preview de rendimiento estimado en cada una para el monto actual
- Snap points: `['40%']`
- Backdrop tap cierra

### Slide-to-confirm nativo (`react-native-gesture-handler` + `react-native-reanimated`)

En `enviar/step3.tsx`, gesture físico real:
- `Gesture.Pan()` sobre el knob → `translateX` con `useSharedValue`
- `useAnimatedStyle` sincroniza opacidad del fondo dorado con progreso
- Threshold: `translateX > 40px && translateX > maxX * 0.8` (misma regla defensiva que la fix del web)
- `onFinalize` sobre el UI thread: si pasa umbral → `runOnJS(handleConfirm)()` + `success()`; si no → `withSpring(0)` para regresar

## Deploy y builds

### `eas.json` con 4 perfiles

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
  "submit": { "production": {} }
}
```

### Identificadores

- Bundle ID iOS + Package Android: `mx.cofre.app`
- App display name: "Cofre"
- Owner en Expo: cuenta a crear (gratis) por el usuario antes del primer `eas build`

### Assets (generados por Claude en scaffolding)

- `assets/icon.png` — 1024×1024, fondo primary `#1B2A4A`, candado + wordmark dorado
- `assets/adaptive-icon.png` — Android adaptive foreground 1024×1024, backgroundColor `#1B2A4A`
- `assets/splash.png` — 1284×2778 (iPhone 15 Pro Max ref), candado + wordmark centrados
- Screenshots para stores — FUERA de scope (se generan al submit real)

### Privacy manifest iOS

`mobile/PrivacyInfo.xcprivacy` (template mínimo, declara solo AsyncStorage por `NSPrivacyAccessedAPICategoryUserDefaults`). Se copia a `ios/PrivacyInfo.xcprivacy` durante Expo Prebuild.

### Comando de verificación

- Dev: `npx expo start` → escanear QR con Expo Go
- APK Android: `eas build --profile preview --platform android` (10-15 min en free tier)

## Testing

Sin tests nuevos en `mobile/`. Los tests existentes de `shared/lib/*` (5 cetes + 5 store, plus adaptaciones para el factory refactor) siguen corriendo vía Vitest en `web/`. Verificación en mobile es 100% manual.

### Checklist manual (para cerrar el ciclo)

1. `npm test` en `web/` verde (10/10)
2. `npm run build` en `web/` verde
3. Web `/app/*` en Vercel sigue funcionando idéntico (visita, prueba signature loop, refresh persiste, reset limpia)
4. `npx expo start` en `mobile/` arranca sin errores de Metro
5. Splash Cofre aparece → transición a login-lite → tap Continuar → dashboard con saldo $12,480.50
6. Signature loop en Expo Go: Simular → recibir → Sí apartar $420 → bottom sheet tenor → comprar → confirmación → volver → dashboard actualizado
7. Haptics se sienten en los 3 puntos configurados (dashboard quick actions, "Sí apartar", slide confirm)
8. Slide-to-confirm requiere drag físico real, no auto-fire, no fire con tap
9. Tab bar oculto en enviar/step2, enviar/step3, ahorro/comprar, ahorro/confirmacion, recibir; visible en el resto
10. Reset demo desde `/tu` limpia todo, vuelve a login-lite
11. `eas build --profile preview --platform android` genera APK descargable
12. APK instalado en Android físico ejecuta el signature loop idéntico

## Riesgos y mitigaciones

| Riesgo | Mitigación |
|---|---|
| Refactor `store.ts` a `createAppStore` rompe web | Task aislado en el plan (primer task después de setup shared/), commitea solo, verifica web green ANTES de scaffoldear mobile |
| Metro no resuelve `shared/` en Windows | `path.resolve` cross-platform en metro.config.js; fallback `npm link` si falla |
| NativeWind v4 rough edges | Solo layout/color/spacing/typography — nada de arbitrary values raros. Animaciones con Reanimated puro |
| `@gorhom/bottom-sheet` conflicto con RN v7 (Expo Router usa RN v7) | Uso `@gorhom/bottom-sheet@5` que soporta RN v7 |
| Fuentes Google inflan bundle | Solo weights necesarios: Poppins 500/600/700 + Inter 400/500/600. ~200KB — aceptable |
| Reanimated + gesture-handler necesitan config Babel | `expo install` autoconfigura en SDK ≥53. Verificar `react-native-reanimated/plugin` es último en `babel.config.js` |
| Hydration store cold-start más lento (AsyncStorage async) | Splash gate. Worst case ~500ms en device viejo. Aceptable |
| EAS free tier 30 builds/mes | Suficiente. Refresh mensual o upgrade $19/mes si necesitamos más |

## Fuera de scope (explícito)

- App Store submission (necesita Apple Developer $99/año + entidad legal + compliance)
- Play Store submission (necesita Google Play $25 + compliance)
- Onboarding real (KYC, INE, selfie, OTP SMS)
- Auth real
- Biometría (Face ID / fingerprint)
- Push notifications (APNs/FCM)
- Deep linking custom scheme (`cofre://`)
- OTA updates (`expo-updates`)
- Analytics (Sentry, PostHog, Amplitude)
- Screenshots profesionales para stores
- Terms of Service, Privacy Policy (necesitan abogado real)
- Trading long/short (Fase 3 whitepaper)
- S&P 500 / Bitcoin funcional (placeholder)
- Referidos funcionales con backend
- Educación con lecciones consumibles
- Tarjeta física/virtual con vista 3D
- Multi-idioma (hardcoded ES-MX)
- Dark mode (`userInterfaceStyle: light`)

## Decisiones tomadas (referencia)

| Decisión | Elegido | Alternativa descartada |
|---|---|---|
| Objetivo de distribución | Construir listo para distribuir, submission después | Solo Expo Go demo / stores hoy |
| Compartir código con web | Carpeta `shared/` + Metro watchFolders | Turborepo/pnpm workspaces / copiar |
| Alcance v1 | Loop principal (6 screens + placeholders) | Onboarding real / solo dashboard+tarjeta |
| Styling | NativeWind (Tailwind para RN) | StyleSheet vanilla / Tamagui |
| Navigation | Expo Router (file-based) | React Navigation imperativo |
| Wizard enviar state | Context provider dentro del stack | Search params / Zustand ephemeral |
| Auth | Login-lite con `hasSession` flag | Sin gate / OTP mock |
| Testing | Unit tests solo en shared vía Vitest | Jest + RN Testing Library / Detox E2E |
| Bottom sheet | `@gorhom/bottom-sheet@5` | Botones inline como web |
| Slide-to-confirm | gesture-handler + Reanimated | Botón simple / port de Framer web |
| Haptics | 3 puntos concretos (tap actions, decide, success) | En cada tap del keypad |
| Bundle ID | `mx.cofre.app` | `com.cofre.app` |
| Version inicial | `0.1.0` | `1.0.0` |
| Store submission ahora | NO — solo prep | Sí |
