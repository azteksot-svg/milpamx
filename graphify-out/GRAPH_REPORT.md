# Graph Report - dneroapp  (2026-10-04)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 469 nodes · 908 edges · 26 communities (22 shown, 4 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.85)
- Token cost: 44,004 input · 354 output

## Graph Freshness
- Built from commit: `bb85d0e3`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Auth Screens
- Web Ahorro Confirmation
- CETES Tenor Sheet
- Landing Page Sections
- Expo Dependencies
- Expo App Config
- Mobile Package Manifest
- Web App Shell
- Web TypeScript Config
- Animated Confirm Components
- CETES Simulator Purchase
- Web Package Manifest
- Web Dev Dependencies
- Metro Config
- Mobile TypeScript Config
- Shared Package Manifest
- Mobile NPM Scripts
- Mobile Root Layout
- Mobile Dev Dependencies
- Web Dependencies
- Web NPM Scripts
- Web Root Layout
- PostCSS Config

## God Nodes (most connected - your core abstractions)
1. `formatMXN()` - 31 edges
2. `useAppStore` - 27 edges
3. `next` - 23 edges
4. `useAppStore` - 22 edges
5. `motion` - 21 edges
6. `Home()` - 17 edges
7. `react-native` - 17 edges
8. `compilerOptions` - 16 edges
9. `expo-router` - 15 edges
10. `estimateCetesGrowth()` - 14 edges

## Surprising Connections (you probably didn't know these)
- `share()` --calls--> `formatMXNCents()`  [EXTRACTED]
  mobile/app/enviar/step3.tsx → shared/lib/format.ts
- `Recibir()` --calls--> `estimateCetesGrowth()`  [EXTRACTED]
  mobile/app/recibir.tsx → shared/lib/cetes.ts
- `EnviarClient()` --calls--> `formatFX()`  [EXTRACTED]
  web/src/app/app/enviar/_client.tsx → shared/lib/format.ts
- `Comprar()` --calls--> `formatMXN()`  [EXTRACTED]
  mobile/app/ahorro/comprar.tsx → shared/lib/format.ts
- `TenorSheet` --calls--> `formatMXN()`  [EXTRACTED]
  mobile/src/components/app/tenor-sheet.tsx → shared/lib/format.ts

## Import Cycles
- None detected.

## Communities (26 total, 4 thin omitted)

### Community 0 - "Auth Screens"
Cohesion: 0.08
Nodes (42): Confirmacion(), Row(), AuthIndex(), EnviarLayout(), ContactRow(), EnviarStep1(), EnviarStep2(), KEYS (+34 more)

### Community 1 - "Web Ahorro Confirmation"
Cohesion: 0.07
Nodes (37): motion, next, AhorroClient(), ConfirmacionClient(), Row(), ConfirmacionPage(), metadata, AhorroPage() (+29 more)

### Community 2 - "CETES Tenor Sheet"
Cohesion: 0.09
Nodes (24): Comprar(), OPTIONS, Props, TenorSheet, @gorhom/bottom-sheet, @react-native-community/slider, @vitejs/plugin-react, vitest (+16 more)

### Community 3 - "Landing Page Sections"
Cohesion: 0.13
Nodes (21): Home(), Comparison(), CtaDownload(), Education(), lessons, Features, Footer(), FoundingOffer() (+13 more)

### Community 4 - "Expo Dependencies"
Cohesion: 0.06
Nodes (35): dependencies, expo, expo-clipboard, expo-constants, expo-device, expo-font, expo-glass-effect, @expo-google-fonts/inter (+27 more)

### Community 5 - "Expo App Config"
Cohesion: 0.07
Nodes (26): backgroundColor, foregroundImage, adaptiveIcon, package, typedRoutes, expo, android, assetBundlePatterns (+18 more)

### Community 6 - "Mobile Package Manifest"
Cohesion: 0.08
Nodes (24): react, main, name, private, version, expo-clipboard, expo-constants, expo-device (+16 more)

### Community 7 - "Web App Shell"
Cohesion: 0.15
Nodes (14): AppLayout(), metadata, AppShell(), PhoneFrame(), TabBar(), TABS, FoundingProgress(), AnimatedBlobs() (+6 more)

### Community 8 - "Web TypeScript Config"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 9 - "Animated Confirm Components"
Cohesion: 0.18
Nodes (13): AnimatedCheck(), AnimatedCircle, AnimatedPath, AnimatedCircle, AnimatedLock(), AnimatedPath, Props, SlideToConfirm() (+5 more)

### Community 10 - "CETES Simulator Purchase"
Cohesion: 0.19
Nodes (7): ComprarClient(), ComprarPage(), metadata, CetesSimulator(), MONTH_OPTIONS, Props, TENOR_OPTIONS

### Community 11 - "Web Package Manifest"
Cohesion: 0.14
Nodes (13): jsdom, @tailwindcss/postcss, @types/node, @types/react-dom, vite, react, react-dom, tailwindcss (+5 more)

### Community 12 - "Web Dev Dependencies"
Cohesion: 0.18
Nodes (11): devDependencies, jsdom, tailwindcss, @tailwindcss/postcss, @types/node, @types/react, @types/react-dom, typescript (+3 more)

### Community 13 - "Metro Config"
Cohesion: 0.22
Nodes (7): config, { getDefaultConfig }, path, { withNativeWind }, workspaceRoot, expo, nativewind

### Community 14 - "Mobile TypeScript Config"
Cohesion: 0.22
Nodes (8): compilerOptions, baseUrl, paths, strict, extends, include, @shared/*, expo/tsconfig.base

### Community 15 - "Shared Package Manifest"
Cohesion: 0.22
Nodes (8): dependencies, zustand, main, name, private, types, version, zustand

### Community 16 - "Mobile NPM Scripts"
Cohesion: 0.29
Nodes (7): scripts, android, ios, lint, reset-project, start, web

### Community 17 - "Mobile Root Layout"
Cohesion: 0.33
Nodes (4): RootLayout(), @expo-google-fonts/inter, @expo-google-fonts/poppins, expo-splash-screen

### Community 18 - "Mobile Dev Dependencies"
Cohesion: 0.33
Nodes (6): devDependencies, @expo/ngrok, prettier-plugin-tailwindcss, tailwindcss, @types/react, typescript

### Community 19 - "Web Dependencies"
Cohesion: 0.33
Nodes (6): dependencies, motion, next, react, react-dom, zustand

### Community 20 - "Web NPM Scripts"
Cohesion: 0.33
Nodes (6): scripts, build, dev, start, test, test:watch

### Community 21 - "Web Root Layout"
Cohesion: 0.33
Nodes (3): inter, metadata, poppins

## Knowledge Gaps
- **189 isolated node(s):** `QuickAction`, `Currency`, `DraftState`, `Props`, `Props` (+184 more)
  These have ≤1 connection - possible missing edges. (Counts symbols only; 219 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `Expo Dependencies` to `Mobile Package Manifest`?**
  _High betweenness centrality (0.121) - this node is a cross-community bridge._
- **What connects `QuickAction`, `Currency`, `DraftState` to the rest of the system?**
  _189 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Auth Screens` be split into smaller, more focused modules?**
  _Cohesion score 0.0763000852514919 - nodes in this community are weakly interconnected._
- **Why does `next` connect `Web Ahorro Confirmation` to `CETES Tenor Sheet`, `Web App Shell`, `CETES Simulator Purchase`, `Web Package Manifest`, `Web Root Layout`?**
  _High betweenness centrality (0.119) - this node is a cross-community bridge._
- **Should `Web Ahorro Confirmation` be split into smaller, more focused modules?**
  _Cohesion score 0.06512890094979647 - nodes in this community are weakly interconnected._
- **Why does `motion` connect `Web Ahorro Confirmation` to `Landing Page Sections`, `Web Package Manifest`, `Web App Shell`?**
  _High betweenness centrality (0.091) - this node is a cross-community bridge._
- **Should `CETES Tenor Sheet` be split into smaller, more focused modules?**
  _Cohesion score 0.0931174089068826 - nodes in this community are weakly interconnected._