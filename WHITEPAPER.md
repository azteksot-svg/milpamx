# Whitepaper de producto — Cofre

**Cartera financiera integral para la comunidad hispana (remesas + ahorro + inversión)**

Versión: 1.0 — Septiembre 2026

**Propósito de este documento:** servir como brief completo para que un modelo de IA generador de apps/webs (Claude, v0, Lovable, Bolt, Cursor, etc.) construya (1) una aplicación móvil y (2) una página web de marketing, inspiradas en el modelo de producto de DNERO pero para una cartera integral de remesas, ahorro e inversión.

**Nombre de trabajo:** Cofre (alternativas: Suma, Arca, Vaultia — cualquiera puede sustituirse en todo el documento sin cambiar el resto de la especificación).

---

## 0. Cómo usar este documento

Este whitepaper tiene dos partes: (A) la especificación completa de marca, producto, pantallas y datos, y (B) al final, en la Sección 12, un prompt maestro ya redactado, listo para copiar y pegar directamente en un modelo generador de apps o de código. El prompt maestro resume todo lo esencial de las secciones 1–11 para que el modelo tenga el contexto mínimo necesario en una sola instrucción; las secciones anteriores sirven como referencia detallada si el modelo (o un desarrollador) necesita profundizar en algún punto.

## 1. Resumen del producto

**Qué es:** una app financiera para personas hispanas/latinas (México y su diáspora en EE. UU.) que unifica en un solo lugar lo que hoy resuelven cuatro o cinco apps distintas: recibir/enviar remesas, tener una cuenta y tarjeta digital, ahorrar en instrumentos gubernamentales (CETES), invertir en el S&P 500 y otros ETFs en dólares, comprar/vender Bitcoin, y —para usuarios avanzados— abrir posiciones de trading long/short.

**Por qué ahora:** DNERO demostró que existe demanda por una app financiera "con identidad latina" centrada en remesas y cuenta digital (lanzó en marzo de 2026, ha levantado $4.9M USD, opera EE. UU.–México). Pero DNERO no ofrece ahorro estructurado ni inversión. Ese es el hueco que este producto llena, usando el mismo tono cercano y comunitario.

**Frase de posicionamiento:** "Recibe, ahorra e invierte tu dinero en un solo lugar."

**Elevator pitch** (para la página web y el App Store):

> Cofre es la app donde tu dinero no solo llega — también crece. Recibe tu remesa al instante, aparta una parte en CETES sin comisión, invierte en el S&P 500 desde $100 pesos, y si quieres ir más allá, compra Bitcoin o abre tu primera posición de trading. Todo en español, todo pensado para ti.

## 2. Identidad de marca

| Elemento | Definición |
|---|---|
| Nombre | Cofre |
| Tagline corto | "Tu dinero, en un solo lugar." |
| Tagline largo | "Recibe, ahorra e invierte. Todo en Cofre." |
| Tono de voz | Cercano, claro, sin jerga financiera, orgullosamente latino. Habla como un amigo que sabe de finanzas, no como un banco. Usa "tú", nunca "usted". |
| Valores de marca | Confianza, comunidad, crecimiento, simplicidad, orgullo cultural. |
| Diferenciador frente a DNERO | DNERO mueve tu dinero entre fronteras; Cofre además lo hace crecer mientras está contigo. |
| Referencia de estilo | Inspirado en el enfoque de comunidad y el tono cálido de DNERO (marca azul, imaginería de familias, tarjeta Visa, mockups de app en iPhone, testimoniales de embajadores de marca), pero con paleta e identidad visual propias — no debe copiarse el logotipo, la tipografía exacta ni los activos de marca de DNERO. |

## 3. Sistema de diseño

### 3.1 Paleta de colores

| Token | Uso | Hex |
|---|---|---|
| `primary` (Azul noche) | Marca principal, headers, botones primarios | `#1B2A4A` |
| `primary-light` | Fondos suaves de marca, tags | `#3D5A88` |
| `accent` (Dorado cálido) | Ahorro/inversión (CETES, S&P 500), acentos de crecimiento | `#D9A441` |
| `action` (Coral) | Remesas, CTAs urgentes ("Enviar ahora") | `#FF6B4A` |
| `success` (Verde) | Confirmaciones, rendimientos positivos | `#1E9E6B` |
| `danger` (Rojo) | Alertas, posiciones en corto/pérdidas | `#D64545` |
| `bg` (Crema) | Fondo general de la app | `#FAF8F5` |
| `surface` | Tarjetas y contenedores | `#FFFFFF` |
| `text-primary` | Texto principal | `#1A1A1A` |
| `text-secondary` | Texto secundario | `#6B6F76` |

**Regla de uso:** el azul (`primary`) ancla la marca en toda la app; el dorado (`accent`) se reserva para todo lo relacionado con ahorro e inversión (CETES, S&P 500); el coral (`action`) se reserva para remesas y llamadas a la acción inmediatas. Esta separación de color ayuda al usuario a distinguir "guardar/crecer" de "enviar/mover" de un vistazo.

### 3.2 Tipografía

- **Encabezados:** Poppins (SemiBold/Bold) — redondeada, cálida, legible en móvil.
- **Cuerpo de texto:** Inter (Regular/Medium) — alta legibilidad en tamaños pequeños, ideal para cifras y tablas de inversión.
- **Cifras/monto (opcional):** variante tabular de Inter para alinear números en listas de transacciones.

### 3.3 Estilo visual e imaginería

- Esquinas redondeadas (radio 16–24px), sombras suaves, mucho espacio en blanco.
- Fotografía real de personas latinas —familias, jóvenes profesionistas, migrantes— en momentos cotidianos (no stock corporativo genérico).
- Iconografía lineal, simple, en un solo color (`primary` o `accent` según contexto).
- Mockups de tarjeta física y virtual con el mismo lenguaje visual que DNERO (tarjeta Visa/Mastercard mostrada en 3D, wallet digital), pero con la paleta propia.
- Micro-ilustraciones para estados vacíos y onboarding (alcancía, cohete, billete viajando).

## 4. Usuarios y casos de uso

| Segmento | Necesidad principal | Producto que más usa |
|---|---|---|
| Familia receptora de remesas | Recibir dinero rápido y barato, que algo rinda mientras no se gasta | Remesas + CETES |
| Joven profesionista urbano (25–40) | Invertir con montos pequeños, exposición a dólares | S&P 500 / ETFs |
| Trabajador con ingreso informal | Primer paso a la bancarización y el ahorro formal | CETES |
| Usuario avanzado | Especular en cripto y trading direccional | Bitcoin + Long/Short |

## 5. Funcionalidades (alcance del MVP y fases posteriores)

### MVP (Fase 1 — lo que el modelo debe construir primero)

1. **Onboarding y KYC:** registro con teléfono/correo, verificación de identidad (foto de INE/pasaporte + selfie), aceptación de términos.
2. **Cuenta y dashboard principal:** saldo total, accesos directos a Remesas / Ahorro / Invertir / Tarjeta, resumen de movimientos recientes.
3. **Remesas:** enviar y recibir dinero entre EE. UU. y México, cotización de tipo de cambio en tiempo real, historial de envíos, notificación push al recibir.
4. **Ahorro en CETES:** comprar CETES desde $100 MXN, simulador de rendimiento, retiro anticipado, gráfica de crecimiento.
5. **Tarjeta digital:** tarjeta virtual inmediata al registrarse, solicitud de tarjeta física, congelar/descongelar, ver PIN, agregar a Apple/Google Wallet.
6. **Educación financiera:** micro-lecciones cortas (2–3 min) sobre qué son los CETES, cómo funciona el S&P 500, qué es Bitcoin, con quiz al final.
7. **Referidos:** código de invitación, recompensa por cada persona referida que complete su primer depósito.

### Fase 2

8. **Invertir en S&P 500 / ETFs:** comprar fracciones de ETFs en USD desde montos bajos, ver rendimiento histórico, retirar a la cuenta principal.
9. **Comprar/vender Bitcoin:** cotización en tiempo real, compra/venta simple (sin gráficos avanzados), advertencias de riesgo obligatorias antes de la primera compra.
10. **Recompensas/cashback:** 0.5% en comercios aliados, visible en el dashboard.

### Fase 3

11. **Trading long/short:** solo para usuarios verificados con historial de uso; incluye examen de conocimientos obligatorio, límites de exposición y advertencias de riesgo persistentes.
12. **Suscripción premium:** comisiones reducidas, límites de envío más altos, acceso anticipado a nuevos activos.

## 6. Arquitectura de información / navegación de la app

**Barra de navegación inferior (5 pestañas):**

1. **Inicio** — dashboard, saldo total, accesos rápidos, notificaciones.
2. **Remesas** — enviar, recibir, historial, contactos frecuentes.
3. **Ahorro** — CETES, simulador, metas de ahorro.
4. **Invertir** — S&P 500/ETFs, Bitcoin, (Fase 3: Trading), portafolio consolidado con rendimiento total.
5. **Tú** — tarjeta, perfil, referidos, educación financiera, soporte, configuración.

## 7. Especificación pantalla por pantalla (para el diseño de la app)

1. **Splash / Onboarding (3 slides):** "Recibe" → "Ahorra" → "Invierte", con ilustración simple por slide y botón "Comenzar".
2. **Registro:** número de teléfono → código OTP → correo → contraseña.
3. **KYC:** captura de identificación oficial + selfie de verificación + formulario de datos (CURP opcional, dirección).
4. **Dashboard / Inicio:** tarjeta de saldo total arriba (fondo `primary`), fila de 4 accesos rápidos (Enviar, Recibir, Ahorrar, Invertir), lista de movimientos recientes, banner promocional (p. ej. "Founding Member: comisión de envío a $0.99").
5. **Enviar remesa:** selección de destinatario (o nuevo contacto) → monto en MXN/USD con conversión en vivo → método de entrega (cuenta bancaria, efectivo, otra cuenta Cofre) → confirmación → pantalla de éxito con opción de compartir comprobante.
6. **Recibir remesa:** notificación push + pantalla de "dinero recibido" con opción inmediata de "Aparta el 10% en CETES" (upsell contextual clave del producto).
7. **CETES / Ahorro:** explicación simple ("¿Qué son los CETES?"), simulador de monto y plazo con rendimiento estimado, botón de compra, gráfica de evolución del ahorro.
8. **Invertir — S&P 500:** selector de ETF, gráfica de rendimiento histórico, campo de monto en USD, confirmación de orden, portafolio con posición actual y ganancia/pérdida.
9. **Invertir — Bitcoin:** cotización en vivo, compra/venta simple con slider o teclado numérico, pantalla de advertencia de riesgo (checkbox obligatorio la primera vez).
10. **Trading long/short (Fase 3, bloqueado hasta cumplir requisitos):** pantalla de "desbloquea trading avanzado" con checklist de requisitos (verificación completa, X operaciones previas, examen de conocimientos aprobado).
11. **Tarjeta:** vista 3D de la tarjeta (virtual/física), botones de congelar, ver PIN, límites, agregar a wallet.
12. **Referidos:** código propio, número de amigos referidos, recompensas acumuladas, botón de compartir (WhatsApp, SMS).
13. **Educación financiera:** lista de lecciones cortas por categoría (Ahorro, Inversión, Cripto, Remesas), barra de progreso.
14. **Perfil / Configuración:** datos personales, seguridad (biometría, PIN), notificaciones, soporte/chat, cerrar sesión.

## 8. Modelo de datos (entidades principales)

```
User { id, name, phone, email, kyc_status, created_at }
Account { id, user_id, currency, balance }
Card { id, user_id, type[virtual|physical], status, last4 }
Remittance { id, sender_id, receiver_id, amount, currency, fx_rate, fee, status, delivery_method }
Investment { id, user_id, product[cetes|sp500|btc], amount, purchase_price, current_value, purchased_at }
Position { id, user_id, asset, direction[long|short], size, entry_price, status } // Fase 3
RewardLedger { id, user_id, type[cashback|referral], amount, source_ref }
Referral { id, referrer_id, referred_id, status, reward_amount }
EducationProgress { id, user_id, lesson_id, completed_at }
```

## 9. Recomendación de stack técnico

| Capa | Recomendación | Notas |
|---|---|---|
| App móvil | React Native (Expo) o Flutter | Un solo código base para iOS/Android; React Native si el equipo ya sabe JS/TS. |
| Web / landing | Next.js + Tailwind CSS | SEO-friendly, rápido de generar con modelos de IA basados en componentes React. |
| Backend | Node.js (NestJS) o similar, API REST/GraphQL | Debe integrarse con socios regulados (ver más abajo), no debe custodiar fondos directamente sin licencia. |
| Autenticación | OTP por SMS + biometría en dispositivo | Cumplimiento KYC/AML vía proveedor externo. |
| Banca/cuentas (BaaS) | Alianza con IFPE o banco patrocinador regulado en México | Equivalente al rol de Zenus Bank para DNERO. |
| Custodio de valores (CETES, ETFs) | Alianza con casa de bolsa u operadora regulada | No requiere que la app sea broker-dealer propio para el MVP. |
| Cripto | Alianza con exchange licenciado por la CNBV | BTC/ETH/USDC son, a la fecha, los activos permitidos. |
| Remesas | Proveedor de rieles ACH/SWIFT o corredor de remesas de bajo costo | Prioridad: costo bajo y velocidad. |

**Nota importante:** este documento describe la experiencia de producto y el diseño de la app/web. Ningún componente que mueva dinero real, custodie valores o cripto debe operar en producción sin las licencias/alianzas regulatorias correspondientes en México (IFPE, CNBV, Ley Fintech). Para el propósito de generar un prototipo/demo con un modelo de IA, todo el flujo de dinero puede simularse con datos falsos.

## 10. Especificación de la página web (landing page de marketing)

Estructura de secciones, en orden (inspirada en la estructura de dneroapp.com, con copy propio):

1. **Hero:** titular grande + subtítulo + botón de descarga (App Store / Google Play) + mockup de teléfono con la app.
   - **Titular:** "Tu dinero ya no solo llega. Ahora también crece."
   - **Subtítulo:** "Recibe remesas, ahorra en CETES e invierte en el S&P 500 y Bitcoin, todo desde una sola app hecha para ti."
2. **Barra de confianza:** logos o badges ("Regulado en México", "Tus fondos, protegidos", iconos de seguridad).
3. **Sección "Todo en un solo lugar":** 4–5 tarjetas de features (Remesas, CETES, S&P 500, Bitcoin, Tarjeta) cada una con ícono, título corto y una línea de beneficio.
4. **Comparativa visual:** "Antes: 4 apps distintas" vs. "Con Cofre: 1 sola app" — tabla o ilustración comparativa.
5. **Cómo funciona:** 3 pasos numerados (Abre tu cuenta en minutos → Recibe o deposita dinero → Ahorra e invierte con un toque).
6. **Ahorro destacado (CETES):** sección dedicada con simulador simple embebido ("¿Cuánto podrías ahorrar en 12 meses?").
7. **Programa de referidos:** "Invita a tu familia, gana los dos" con explicación simple del incentivo.
8. **Testimoniales:** 2–3 citas de usuarios (placeholder) con foto, nombre y ciudad.
9. **Educación financiera:** breve sección promocionando el contenido educativo dentro de la app.
10. **Oferta de fundadores (founding members):** beneficio por tiempo limitado para los primeros usuarios (comisión reducida de remesas, doble recompensa).
11. **CTA final de descarga:** con QR code + botones de tienda.
12. **Footer:** enlaces legales, aviso de riesgo de inversión, redes sociales, contacto.

**Requisitos de copy y legal:**

- Todo texto relacionado con inversión debe incluir, en letra pequeña, un aviso tipo: *"Invertir conlleva riesgos, incluyendo la posible pérdida del capital. Rendimientos pasados no garantizan resultados futuros."*
- Todo texto relacionado con la cuenta debe evitar la palabra "banco" a menos que exista una licencia bancaria real; usar "cuenta digital" o "institución financiera", igual que hace DNERO con sus avisos de que los depósitos no están asegurados por el FDIC.

## 11. Guía de generación para el modelo de IA

Al generar el código, el modelo debe:

1. **Priorizar el MVP** (Sección 5, Fase 1) para la primera versión funcional; el resto son fases futuras y pueden dejarse como pantallas "próximamente" o simplemente omitirse.
2. **Usar la paleta y tipografía** de la Sección 3 de forma consistente en app y web.
3. **Generar datos de ejemplo (mock data)** realistas en pesos mexicanos y dólares para las pantallas de remesas, CETES e inversión.
4. **Incluir los avisos legales** de la Sección 10 en cualquier pantalla o sección relacionada con inversión.
5. **No usar el nombre, logotipo, tipografía exacta ni assets de marca reales de DNERO** — este producto es un competidor/complemento inspirado en su enfoque, no una copia de su marca.

## 12. Prompt maestro (copiar y pegar en el modelo generador)

```
Quiero que generes una app móvil y una página web de marketing para "Cofre", una
cartera financiera integral para la comunidad hispana/latina (México y su diáspora
en EE. UU.), inspirada en el enfoque de producto del neobanco DNERO (remesas +
cuenta digital + comunidad) pero ampliada con ahorro e inversión.

PRODUCTO
Cofre permite a una persona: (1) enviar y recibir remesas entre EE. UU. y México,
(2) ahorrar en CETES desde $100 MXN sin comisión, (3) invertir en el S&P 500 y
otros ETFs en dólares desde montos pequeños, (4) comprar y vender Bitcoin, y
(5, fase futura) abrir posiciones de trading long/short. Tono de marca: cercano,
claro, sin jerga financiera, orgullosamente latino, tuteo, como un amigo que sabe
de finanzas.

DISEÑO
Paleta: azul noche #1B2A4A (marca principal), dorado cálido #D9A441 (ahorro e
inversión), coral #FF6B4A (remesas y CTAs urgentes), verde #1E9E6B (positivo),
rojo #D64545 (negativo/alertas), fondo crema #FAF8F5, superficies blancas.
Tipografía: Poppins para encabezados, Inter para cuerpo y cifras. Esquinas
redondeadas, mucho espacio en blanco, iconografía lineal simple, fotografía
real de personas latinas en momentos cotidianos (no stock corporativo genérico).

APP MÓVIL — navegación de 5 pestañas: Inicio, Remesas, Ahorro, Invertir, Tú.
Construye estas pantallas del MVP con datos de ejemplo realistas (pesos
mexicanos y dólares):
1. Onboarding (3 slides: Recibe / Ahorra / Invierte) y registro con teléfono + OTP.
2. Dashboard de Inicio: saldo total, 4 accesos rápidos (Enviar, Recibir, Ahorrar,
   Invertir), movimientos recientes, banner promocional.
3. Enviar remesa: destinatario, monto con conversión MXN/USD en vivo, método de
   entrega, confirmación.
4. Recibir remesa: notificación de dinero recibido + upsell "Aparta el 10% en
   CETES".
5. Ahorro CETES: explicación simple, simulador de monto/plazo con rendimiento
   estimado, botón de compra, gráfica de evolución.
6. Invertir S&P 500: selector de ETF, gráfica de rendimiento, monto en USD,
   portafolio con ganancia/pérdida.
7. Invertir Bitcoin: cotización en vivo, compra/venta simple, aviso de riesgo
   obligatorio.
8. Tarjeta: vista 3D de tarjeta virtual/física, congelar, ver PIN, agregar a
   wallet.
9. Referidos: código propio, amigos referidos, recompensas, compartir por
   WhatsApp.
10. Educación financiera: lecciones cortas por categoría con barra de progreso.
11. Perfil/Configuración: datos, seguridad, notificaciones, soporte.

Incluye, en cualquier pantalla de inversión o cripto, el aviso: "Invertir
conlleva riesgos, incluyendo la posible pérdida del capital. Rendimientos
pasados no garantizan resultados futuros." No uses la palabra "banco" salvo que
sea explícitamente una licencia bancaria; usa "cuenta digital".

PÁGINA WEB — landing page de una sola página, en este orden de secciones:
1. Hero con titular "Tu dinero ya no solo llega. Ahora también crece." y
   subtítulo "Recibe remesas, ahorra en CETES e invierte en el S&P 500 y
   Bitcoin, todo desde una sola app hecha para ti.", botones de descarga
   (App Store/Google Play) y mockup de teléfono.
2. Barra de confianza con badges de seguridad/regulación.
3. Grid de 5 tarjetas de features: Remesas, CETES, S&P 500, Bitcoin, Tarjeta.
4. Comparativa "Antes: 4 apps distintas" vs. "Con Cofre: 1 sola app".
5. Cómo funciona en 3 pasos numerados.
6. Sección de ahorro con simulador simple embebido.
7. Programa de referidos "Invita a tu familia, gana los dos".
8. 2–3 testimoniales con foto, nombre y ciudad (placeholder).
9. Sección de educación financiera.
10. Oferta de fundadores por tiempo limitado.
11. CTA final de descarga con QR code.
12. Footer con enlaces legales y aviso de riesgo de inversión.

Usa Next.js + Tailwind CSS para la web y React Native (Expo) para la app móvil,
o el stack que consideres más adecuado para generar un prototipo funcional
rápido. No copies el logotipo, la tipografía exacta ni los assets de marca
reales de DNERO; este es un producto inspirado en su enfoque, no una réplica
de su marca.
```

## 13. Notas finales

Este whitepaper es una especificación de producto y diseño, no un documento legal ni de licenciamiento. Antes de operar cualquier flujo real de dinero, remesas, CETES, S&P 500 o Bitcoin en México, se requiere validar con asesoría legal y regulatoria profesional los permisos correspondientes (IFPE, CNBV, Ley Fintech) — ver el documento *Modelo de Negocio: Cartera Financiera Integral* para el detalle regulatorio y de monetización completo.
