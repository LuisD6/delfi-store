# Bitácora entre herramientas

## 19 de diciembre de 2026 Antigravity — Incremento 13 (Manuales integrados en vivo + Entregables finales Tema VI `Act. 17–20`)

A solicitud del alumno (subir toda la documentación de Unidad 6 incluyendo capturas del sistema, capturas de las mejoras agregadas e integración de Manual Técnico y Manual de Usuario dentro del sistema):

- **Web en producción (`4d6176b` → Vercel `dpl_6rUue1mMNiqE5beNqFK5K82kBa5A` `READY`):** creadas rutas `/manuales`, `/manuales/usuario`, `/manuales/tecnico`, componente `PrintManualButton.tsx` y enlaces en `Footer.tsx` y `Sidebar.tsx`. Verificado local: `npm run lint` (`0`), `npx tsc --noEmit --incremental false` (`0`) y `npm run build` (`0`). Runtime logs Vercel: solo `ExperimentalWarning: localStorage` en SSR de `/`.
- **Evidencias nuevas (`docs/evidencias/u6_final/`):** `01_manuales_hub_desktop.png`, `02_manual_usuario_desktop.png`, `03_manual_tecnico_desktop.png` y `04_manual_usuario_mobile.png` (`500×900`, `HTTP 200`, sin recortes).
- **Copia pública `Act. 16`:** `UNIDAD 5\Versión pública\Casarez_JoseLuis_U5_Act_16.pdf` (`18` págs., `1,439,677` B, `14` enlaces `/URI` preservados, `0` menciones privadas) confirmando `https://github.com/LuisD6/delfi-store` público (`HTTP 200` sin sesión).
- **Regeneración Unidad 6 (`output/unidad-06/` y `OneDrive → UNIDAD 6`, fecha 19 dic 2026):** `Act_17` (`10` págs.), `Act_18` (`5` págs.), `Act_19` (`10` págs., nueva Sección 3 con capturas reales de los manuales integrados + `CHEK_LISK.pdf` 50/50) y `Act_20` (`16` págs., índice cuadrado en 2.ª pasada).
- **Siguiente paso:** Subir manualmente los 4 PDFs de `OneDrive → UNIDAD 6` a Moodle antes del sábado 19 dic 2026 (23:59). No se subió nada automáticamente a Moodle ni a Google Drive.

## 18 de diciembre de 2026 Antigravity — Incremento 12 (Publicación privada en GitHub `LuisD6/delfi-store` + `README.md` + Act. 16 `Versión con repositorio`)

- **Auditoría de seguridad previa al push:** Revisados `24` commits y `638` archivos únicos en el historial Git; `0` archivos `.env`, `0` respaldos SQL, `0` llaves o tokens reales. Las únicas coincidencias de patrón fueron marcadores de ejemplo en `.env.template` y menciones de prefijo (`whsec_...`, `sk_test_...`) en notas de continuidad.
- **Cuenta GitHub verificada:** `LuisD6` (`JOSE LUIS CASAREZ ORTIZ`). Los repositorios previos (`PROYECTO-TIENDA`, `PROYECTO-TIENDA-FULL-STACK`) son proyectos distintos de 2024; se crea repositorio **privado** `LuisD6/delfi-store` (sin force push, sin tocar Vercel, sin invitar colaboradores ni cambiar visibilidad).
- **Documentación actualizada:** `README.md` reescrito en español con descripción de Delfi Store, tabla de módulos para revisión del docente, pasos de arranque local con datos de prueba y enlaces separados para el repositorio GitHub y la demo `https://delfi-store-nine.vercel.app`.
- **Actividad 16 (copia nueva sin sobrescribir originales):** Generación de `UNIDAD 5\Versión con repositorio\Casarez_JoseLuis_U5_Act_16.docx/.pdf` conservando portada, diagramas, capturas y contenido originales y añadiendo la sección `10. Repositorio y revisión del proyecto` con enlaces clicables reales. No se modificó Google Drive ni Moodle.

## 18 de diciembre de 2026 Antigravity — Incremento 11 (Auditoría Moodle en vivo + Entregables completos Tema III y Tema IV + Informe Maestro ChatGPT)

A solicitud del alumno, se auditaron en solo lectura todas las pestañas de Moodle (`https://moodle.itsm-tlapa.edu.mx/course/view.php?id=2319`, *Verificación y validación ISIC 9°A*), se cotejó el estado real de entregas con OneDrive y se generaron los 6 entregables académicos faltantes de **Tema III** y **Tema IV**, además de actualizar el informe maestro para ChatGPT:

- **Fixes previos aplicados en Xcode 26 (`DelfiStoreiOS`, commits `7013f26`, `265b586`, `0f07a1c`):** clases `XCBuildConfiguration`/`XCConfigurationList` en `project.pbxproj`, `Info.plist` movido a raíz, `UserAddress: Hashable`, `UIWindow(windowScene:)` en `StripeWebAuth.swift` y `.weight(.semibold)` en 4 vistas SwiftUI (`DelfiStoreiOS-Xcode26.zip` `74,672` B en OneDrive `UNIDAD 6`).
- **Generadores reproducibles creados:** `scripts/documentos/generar_u3_recuperacion.py` y `scripts/documentos/generar_u4_recuperacion.py` (reutilizando `unidad06_common.py`).
- **Entregables exportados vía Word COM, auditados visualmente (`pypdfium2` + `read_file`) y sincronizados en OneDrive:**
  - `UNIDAD 3`: `Casarez_JoseLuis_U3_Act_07.docx/.pdf` (`11` págs., `1,487,109` B), `Act_08.docx/.pdf` (`12` págs., `1,596,795` B, 17 pantallas completas sin recortes), `Act_09.docx/.pdf` (`4` págs., `256,825` B).
  - `UNIDAD 4` (sin tocar `Act_11` ya calificada `16/20`): `Casarez_JoseLuis_U4_Act_10.docx/.pdf` (`8` págs., `1,192,781` B), `Act_12.docx/.pdf` (`4` págs., `351,932` B), `Act_13.docx/.pdf` (`4` págs., `436,555` B) + `Pruebas_Biblioteca.side` (`3,936` B).
- **Correcciones visuales aplicadas tras inspección PNG:** eliminados dobles dos puntos `::` en viñetas/listas numeradas, reubicadas etiquetas `"Reejecuta caso afectado"` y `"SÍ · Cumple resultado esperado"` en `Act_10` Figura 6, eliminada página en blanco en `Act_13`, corregido salto de línea `\n` en cajas de `render_selenium_modeling_diagram()` y renumeración `7–9` de `Act_13`.
- **Informe Maestro para ChatGPT:** `INFORME_MAESTRO_CHATGPT_DELFI_STORE.md` (`12,534` B) actualizado al 18 dic 2026 con Prompt Maestro incluido y copiado en raíz de `2. Verificación y Validación (ISC-1205)` y en `UNIDAD 6`.
- **Siguiente paso:** Subir los PDFs de recuperación (`U2: Act_05/06`, `U3: Act_07/08/09`, `U4: Act_10/12/13 + .side`, `U5: Act_15/16`) al Drive del docente hoy viernes 18 dic (23:59) y subir `U6: Act_17–20` a Moodle antes del sábado 19 dic (23:59).

## 17 de diciembre de 2026 Antigravity — Incremento 10 (App Nativa iOS 26 Liquid Glass `DelfiStoreiOS` + API Móvil `/api/mobile/*`)

A solicitud del alumno (`"Ahora necesito que desarrolles la app para mi iphone nativo liquid glass, ya funciona todo pwd y web"`), se desarrolló e integró la aplicación nativa para iOS 26 en SwiftUI conectada a producción en `https://delfi-store-nine.vercel.app`:

- **Backend REST móvil (`src/lib/mobile-auth.ts` + 12 handlers en `src/app/api/mobile/*`):** JWT `HS256` firmado con `NEXTAUTH_SECRET`, catálogo y detalle de productos con variantes/stock e imágenes absolutas, auth (`login`/`register`/`me`), direcciones locales de Tlapa con validación de coordenadas/referencias, cupones, órdenes atómicas con Kardex (`WEB_SALE_OUT`/`CANCEL_RESTORE`), simulador de tarjeta/3DS/SPEI y sesiones Stripe Test Mode con retorno por URL scheme `delfistore://payment-return`.
- **Proyecto Xcode 26 (`ios-swiftui/DelfiStoreiOS/`):** 19 archivos `.swift` + `DelfiStoreiOS.xcodeproj` + `Assets.xcassets` (`AppIcon-1024.png` `1024×1024 RGB`) + `Info.plist` + `README_XCODE.md`, usando APIs nativas de iOS 26 Liquid Glass (`.glassEffect`, `GlassEffectContainer`, `.buttonStyle(.glass)`, `.buttonStyle(.glassProminent)`, `.tabBarMinimizeBehavior(.onScrollDown)` y `Tab(value: .search, role: .search)`), `MapKit` en Tlapa, `ASWebAuthenticationSession` para Stripe, `Keychain` y `ShareLink`.
- **Verificaciones reales ejecutadas:**
  - Local: `npm run lint` (`0`), `npx tsc --noEmit --incremental false` (`0`), `npm run build` (`0`), validación sintáctica Swift/AppIcon en 19 archivos (`0` errores).
  - Producción Vercel (`dpl_91HR5ZNBX8hgeb98iNti86eU7AHY` `READY` en `https://delfi-store-nine.vercel.app`): pruebas en vivo sobre `/api/mobile/catalog` (`200`), `products/[slug]` (`200`), `me` sin auth (`401`), `register` (`201`), `login` (`200`), `me` con Bearer (`200`), `address` (`200`), `coupons/validate` (`200`), `orders` POST/GET (`201`/`200`), `stripe-session` (`200`, `44112` centavos exactos), `pay` rechazado (`402`) y `cancel` (`200`, `stockRestored: true`). Vercel Runtime Errors (`since: "1h"`): `0`.
  - Limpieza en Supabase Cloud (`sjscprwgrxajtxnnvweo`): eliminados usuarios y órdenes temporales `ios.smoke.*` y restaurada la base al estado limpio (`orders: 9`, `products: 69`, `variants: 253`, `smoke_users: 0`, `bienvenido_used: 1`).
- **Entrega portátil OneDrive `UNIDAD 6`:** Carpeta `DelfiStoreiOS/` y archivo comprimido `DelfiStoreiOS-Xcode26.zip` copiados a OneDrive `UNIDAD 6` (además de `output/ios/DelfiStoreiOS-Xcode26.zip` local).
- **Nota / Bloqueo menor:** El entorno Windows actual no cuenta con Xcode/macOS para compilar binario `.ipa`; la compilación final y firma con Apple ID se realizan directo en **Xcode 26** en la MacBook del alumno en 5 pasos (`README_XCODE.md`). `git remote -v` sigue vacío en el equipo local.
- **Siguiente paso:** Abrir `DelfiStoreiOS.xcodeproj` en Xcode 26 en la MacBook para ejecutar en el iPhone por cable y continuar con el cierre/subida a Moodle de Tema VI y recuperación Temas III–IV.

## 15 de diciembre de 2026 Antigravity — Incremento 9 (Kit Presencial 7:00 AM MacBook + 2 iPhones y Entregables Oficiales Tema VI: Act. 17–20)

A solicitud del alumno antes de salir al ITSM a las 7:00 AM para demostrar pruebas reales en vivo (MacBook + 2 iPhones) y explicar punto por punto la lista oficial `CHEK_LISK.pdf` impresa al MTI. Raúl Cruz Romero:

- **Salud en vivo verificada:** `GET https://delfi-store-nine.vercel.app/api/health` → `200 {"status":"ok","database":"connected"}` (la MacBook y los iPhones operan directo contra Vercel + Supabase Cloud sin instalar entorno local).
- **Scripts durables creados (`scripts/documentos/`):**
  - `unidad06_common.py`: portada oficial ITSM, los 50 criterios verbatim de `CHEK_LISK.pdf`, 6 diagramas vectoriales (`use_case`, `er`, `relational`, `state`, `collaboration`, `sequence`), exportador Word COM y empaquetador seguro.
  - `generar_u6_kit_presencial.py`, `generar_u6_act17.py`, `generar_u6_act18.py`, `generar_u6_act19.py` y `generar_u6_act20.py`.
- **Documentos generados (`output/unidad-06/`), exportados a PDF con Word COM y auditados visualmente (`pypdfium2` + `read_file`):**
  - `CHEK_LISK_Imprimir_Docente.docx/.pdf` (`5` págs.): formato oficial fiel para imprimir y entregar al docente.
  - `Guia_Defensa_Presencial_50_Puntos.docx/.pdf` (`6` págs.): preparación MacBook + 2 iPhones, guion de 12 minutos en 7 actos y explicación punto por punto de `1.1–6.8`.
  - `Casarez_JoseLuis_U6_Act_17.docx/.pdf` (`10` págs.): Caso práctico de pruebas (Caja Negra, Caja Blanca `19/19`, BD/RLS/Restore `9/9`, Seguridad/ZAP, Estrés `590` reqs, Usabilidad, Recuperación `SIGKILL`, `DEF-001..008`, Matriz 100 % y 8 preguntas).
  - `Casarez_JoseLuis_U6_Act_18.docx/.pdf` (`5` págs.): Plan de entrega de pruebas, cierre del proyecto y Acta de Cierre Formal editable.
  - `Casarez_JoseLuis_U6_Act_19.docx/.pdf` (`8` págs.): Software al 100 %, pantallas completas y lista `CHEK_LISK.pdf` 50/50.
  - `Casarez_JoseLuis_U6_Act_20.docx/.pdf` (`16` págs.): Proyecto completo de 18 secciones con índice exacto, 6 diagramas vectoriales sin solapes (pulidos tras revisión PNG), código real, Manual Técnico y Manual de Usuario.
- **Empaquetado y sincronización OneDrive (`UNIDAD 6`):** Creado `DelfiStore_Codigo_y_Evidencias_Mac.zip` (`521` archivos, `39,814,504` bytes, comprobado 0 archivos `.env`) y copiados los 14 archivos finales (6 DOCX + 6 PDF + ZIP + `TiendaRopa-android.apk`) a OneDrive `UNIDAD 6`.
- **Bloqueos / Notas:** `git remote -v` continúa vacío en la PC local (no hay remoto `origin` configurado para `git push`).
- **Siguiente paso:** Imprimir `CHEK_LISK_Imprimir_Docente.pdf`, realizar la defensa presencial en el ITSM, subir `Casarez_JoseLuis_U6_Act_17..20.pdf` a Moodle antes del sábado 19 dic 2026 (23:59) y avanzar luego a **Incremento 10** (recuperación Temas III–IV).

## 14 de diciembre de 2026 Antigravity — Auditoría y Pruebas E2E Reales en Producción + 3 Correcciones Reales

A petición del alumno (`"Bueno tu tambien haz las pruebas que consideres necesarias"`), se ejecutó una batería E2E real completa sobre **`https://delfi-store-nine.vercel.app`** + Supabase Cloud (`sjscprwgrxajtxnnvweo`) cubriendo PWA, móvil `390×844`, RBAC, checkout con cupón, Stripe Test Mode, simulador, CFDI 4.0 XML, panel admin, logística en vivo con PIN, RMA con Kardex y terminal POS, detectando y corrigiendo **3 errores reales de producción**:

- **3 correcciones aplicadas, verificadas y desplegadas (commits locales en `main`, sin `git push`):**
  1. **`61d5cce` — Paridad de cupón en Stripe Checkout Session:** `src/app/api/payments/stripe/create-session/route.ts` ahora crea un cupón `once` (`amount_off` en centavos MXN) en Stripe cuando `order.discountAmount > 0` y devuelve `amountTotal`. Confirmado en vivo con `BIENVENIDO10`: orden `$426.12` === `checkoutSession.amount_total = 42612`.
  2. **`74b389e` — Unificación determinista de zona horaria (`America/Mexico_City`):** agregado `formatDateTimeMX` en `src/utils/product-helpers.ts` y aplicado en `Footer.tsx`, `OrderLiveSync.tsx`, `PaymentReceipt.tsx`, `FacturarClient.tsx`, `InventoryKardexClient.tsx`, `InvoicesAdminClient.tsx`, `PosTerminalClient.tsx` y `ReturnsAdminClient.tsx` para eliminar hydration mismatches (`#425`/`#418`/`#423`) entre Vercel SSR (`UTC`) y navegadores en México (`UTC-6`).
  3. **`d844ffd` — Timestamp de `OrdersReportBar` en servidor:** `src/app/(shop)/admin/orders/page.tsx` calcula `generatedAt = formatDateTimeMX(new Date())` en el Server Component y lo pasa como prop a `src/app/(shop)/admin/orders/ui/OrdersReportBar.tsx`, eliminando los 10 `pageErrors` detectados específicamente en `/admin/orders`.
- **Validación local y despliegue final en Vercel (`dpl_D99sDC8ccvT5TCNg62Lgd46q5LGa`):**
  - `npm run lint` (`0`), `npx tsc --noEmit --incremental false` (`0`), `npm run build` (`0`, `30` entradas estáticas/dinámicas compiladas).
  - Despliegue **`dpl_D99sDC8ccvT5TCNg62Lgd46q5LGa`** alcanzado estado **`READY`** en `https://delfi-store-nine.vercel.app` (`aliasError=null`).
- **Resultados finales E2E en vivo (`verify_prod_live.mjs` -> `docs/evidencias/prod_live/`):**
  - **`PROD_LIVE_PASS: true`**, `clientErrors: { http5xx: [], consoleErrors: [], pageErrors: [] }`, `adminErrors: { http5xx: [], consoleErrors: [], pageErrors: [] }`.
  - Público/PWA (`200` en `/api/health`, `/manifest.webmanifest`, `/sw.js`, `/offline.html`, íconos) y layout `390×844` sin overflow ni imágenes rotas en `/`, `/search?q=bolsa`, `/facturar`, `/legal/*`.
  - RBAC cliente redirigido a `/` en `/admin*` y bloqueado con `403` en CSV y backup JSON.
  - Pago real Stripe Test Session (`42612 === 42612`), simulador rechazo (`PENDING_PAYMENT`) -> aprobación `4242` (`PREPARING`, recibo `DS-20261214-DDAD7C`), CFDI 4.0 XML (`A5861651-FAF0-4B87-9AFA-A471D9CA6758`, `200 application/xml`, `Version="4.0"`), `/admin*` sin fugas de contraseña, entrega en vivo (`SHIPPED` con guía `DS-TLP-DDAD7C63` -> `DELIVERED`), RMA reingresado al Kardex (`RETURN_IN`), y venta POS con ticket térmico `POS-20261214-80AF47` (inspeccionadas capturas `02_mobile_receipt_paid.png` y `05_desktop_admin_pos_ticket.png`).
  - `get_runtime_errors` (`since: 1h`) -> `0` errores en ejecución.
  - Limpieza quirúrgica en Supabase Cloud (`sjscprwgrxajtxnnvweo`) restaurando la línea base exacta (`products=69`, `variants=253`, `movements=65`, `coupons=3`, `orders=4`, `stock_mismatches=0`, `bienvenido_used=0`).
- **Siguiente paso:** Confirmar si el alumno desea `git push` para sincronizar el repositorio GitHub/local y avanzar a **Incremento 9** (documentos DOCX/PDF oficiales de **Tema VI: Act. 17–20**, cierre 19 de diciembre de 2026).

## 14 de diciembre de 2026 Antigravity — Despliegue en la Nube (Supabase Cloud + Vercel Producción Inc. 7 + 8A + 8B)

A petición del alumno (`"La 1 y hago pruebas yo"`), se publicó la versión completa de **Delfi Store** en la infraestructura gratuita (`$0 MXN`) sin perder registros previos ni requerir recompilación del APK.

- **Base de datos Supabase Cloud (`sjscprwgrxajtxnnvweo`):**
  - Aplicada migración idempotente `omnichannel_business_core` con `ROW LEVEL SECURITY` habilitado en las 5 tablas nuevas (`ProductVariant`, `StockMovement`, `Coupon`, `ReturnRequest`, `InvoiceRequest`).
  - Ejecutado backfill sobre catálogo y órdenes existentes: `products=69`, `variants=253`, `movements=65`, `coupons=3` (`BIENVENIDO10`, `TLAPA50`, `ENVIOGRATIS`), `orders=4` (conservadas íntegras), `stock_mismatches=0`. Advisor de seguridad limpio en las 14 tablas.
- **Vercel Producción (`prj_bU7v9xUUgi4aAdsthXCHNA7YdxRL`):**
  - Depurado el manifiesto a los `157` archivos productivos del proyecto (excluyendo archivos `.DS_Store`, `seed` y artefactos no desplegables) y creado el despliegue **`dpl_A1vRGB7iPNDaYveY2cvKWDEPp6oG`** con estado final **`READY`** y alias activo **`https://delfi-store-nine.vercel.app`** (`aliasError=null`).
- **Verificación en vivo sobre `https://delfi-store-nine.vercel.app`:**
  - `GET /api/health` → `200` (`{"status":"ok","database":"connected"}`).
  - `GET /` (`200`, `content-security-policy` presente, `x-frame-options: DENY`), `/facturar`, `/legal/terminos`, `/legal/privacidad`, `/legal/devoluciones`, `/manifest.webmanifest` → todos `200`.
  - `GET /api/admin/reports/orders-csv` y `GET /api/admin/backup` sin sesión → `401`; `POST /api/payments/stripe/webhook` sin firma → `400`.
  - `get_runtime_errors` (`since: 1h`) → `0` errores en ejecución.
- **Siguiente paso:** Que el alumno realice sus pruebas en MacBook (admin), iPhone 17 PWA y Android APK (`https://delfi-store-nine.vercel.app`) y confirme para arrancar **Incremento 9** (documentos DOCX/PDF Tema VI `Act. 17–20` antes del sábado 19 de diciembre de 2026).

## 14 de diciembre de 2026 Antigravity — Incremento 8B (CFDI 4.0 + RMA + Dashboard Ejecutivo `/admin` + Legales PROFECO/LFPDPPP + Rate Limiting)

Completada la segunda y última parte del nivel negocio real en entorno de práctica (`$0 MXN`) sobre `a7e2744`, dejando el software omnicanal terminado al 100 % en local (`41` rutas compiladas) y listo para publicar en Vercel/Supabase y documentar Tema VI.

- **Archivos creados y modificados:**
  - Rate limit y CFDI: `src/lib/rate-limit.ts`, `src/lib/cfdi-xml.ts`, `src/app/api/payments/stripe/create-session/route.ts` (`429` tras `15 req / 5 min`), `src/app/api/invoices/emit/route.ts`, `src/app/api/invoices/[folio]/xml/route.ts`, `src/actions/invoice/invoice-actions.ts`, `src/app/(shop)/facturar/page.tsx`, `src/app/(shop)/facturar/ui/FacturarClient.tsx`, `src/app/(shop)/admin/invoices/page.tsx`, `src/app/(shop)/admin/invoices/ui/InvoicesAdminClient.tsx`, enlaces en `PaymentReceipt.tsx` y `PosTerminalClient.tsx`.
  - RMA y Dashboard: `src/actions/returns/return-actions.ts`, `src/actions/order/get-order-by-id.ts`, `src/app/(shop)/orders/[id]/ui/OrderReturnRequestBox.tsx`, `src/app/(shop)/orders/[id]/page.tsx`, `src/app/(shop)/admin/returns/page.tsx`, `src/app/(shop)/admin/returns/ui/ReturnsAdminClient.tsx`, `src/actions/admin/dashboard-actions.ts`, `src/app/(shop)/admin/page.tsx`, `src/actions/index.ts`.
  - Legales y navegación: `src/app/(shop)/legal/terminos/page.tsx`, `src/app/(shop)/legal/privacidad/page.tsx`, `src/app/(shop)/legal/devoluciones/page.tsx`, `src/components/ui/footer/Footer.tsx`, `src/components/ui/sidebar/Sidebar.tsx`.
- **Verificación real ejecutada:**
  - `npm run lint` (`0`), `npx tsc --noEmit --incremental false` (`0`), `npm run build` (`exit 0`, `41` rutas).
  - `test_ratelimit_inc8b.ts` → `RATE_LIMIT_PASS` (bloqueo al 4.º intento con `retryAfterSeconds=60`).
  - `verify_inc8b.mjs` en Edge headless sobre `next start` + PostgreSQL `5433`: emisión CFDI 4.0 en `/facturar` + XML Sandbox (`200 application/xml`), solicitud RMA cliente → aprobación admin en `/admin/returns` con reingreso en Kardex (`RETURN_IN`) y stock restaurado exacto, Dashboard Ejecutivo `/admin` y Facturación `/admin/invoices`, rutas legales y responsive `390×844` sin overflow, RBAC cliente bloqueado en `/admin*`, `0` errores HTTP 5xx, capturas inspeccionadas en `docs/evidencias/inc8b/` (`01_facturar_cfdi40.png` a `04_admin_dashboard.png`). Conteos restaurados exactamente al base (`StockMismatches=0`) y puertos `3000`/`5433` cerrados.
- **Siguiente paso:** Conectar `vercel-plugin` si se desea aplicar migración en Supabase Cloud y desplegar Inc. 7 + 8A + 8B a `https://delfi-store-nine.vercel.app`, y continuar con **Incremento 9** (documentos oficiales Tema VI `Act. 17, 18, 19 y 20` en DOCX/PDF antes del 19 de diciembre).

## 14 de diciembre de 2026 Antigravity — Incremento 8A (Núcleo Omnicanal: SKUs/Kardex + POS Mostrador + Cupones + Logística/PIN)

Siguiendo la solicitud del alumno de llevar **Delfi Store** al funcionamiento de un negocio omnicanal real (`informe_ecommerce_omnicanal_completo.md`) en entorno de práctica de prueba real (`$0 MXN`), se implementó y verificó la primera fase estructural y operativa sin pérdida de datos previos.

- **Esquema Prisma, migración SQL y backfill:**
  - `prisma/schema.prisma` y `prisma/migrations/20261214040000_omnichannel_business_core/migration.sql`: añadidos estado `SHIPPED`, `OrderChannel` (`WEB`/`POS`), `StockMovementType`, `CouponType`, `ReturnStatus`, `ReturnResolution` y los modelos `ProductVariant`, `StockMovement`, `Coupon`, `ReturnRequest` e `InvoiceRequest`.
  - `scripts/backfill-omnichannel.ts`: generó **253 variantes SKU/código de barras** en `ProductVariant`, **65 saldos iniciales** en `StockMovement` y **3 cupones** (`BIENVENIDO10`, `TLAPA50`, `ENVIOGRATIS`) con **0 discrepancias** de stock entre `ProductVariant` y `Product` (`69` productos, `1,403` unidades). *(Pendiente aplicar migración y backfill a Supabase Cloud y Vercel en Incremento 8B.)*
- **Precios, cupones, inventario SKU y rastreo logístico:**
  - `src/lib/pricing.ts`, `src/actions/coupon/coupon-actions.ts`, `src/actions/order/place-order.ts`, `src/actions/order/update-order-status.ts`, `src/actions/order/cancel-own-order.ts`.
  - UI actualizada en `PlaceOrder.tsx` (cupones, envío gratis desde `$899 MXN`, enlaces legales), `OrderLiveSync.tsx` (`SHIPPED`, canal `POS`/`WEB`, guía y `deliveryPin` 4 dígitos), `OrderAdminActions.tsx` (despacho con paquetería/guía), `orders/[id]/page.tsx`, `status/route.ts` y `OrdersTable.tsx`.
- **Nuevos módulos Admin (`src/components/ui/sidebar/Sidebar.tsx`, `src/actions/index.ts`):**
  - `/admin/pos` (`src/actions/pos/pos-actions.ts`, `PosTerminalClient.tsx`): venta física conectada en tiempo real al stock SKU web, lector por código de barras/SKU, Corte de Caja X del día y ticket térmico imprimible de 80 mm (`POS-YYYYMMDD-...`).
  - `/admin/inventory` (`src/actions/inventory/inventory-actions.ts`, `InventoryKardexClient.tsx`): tabla de SKUs con filtro stock bajo (`<= 3`), movimientos manuales y Kardex inmutable.
  - `/admin/coupons` (`CouponsManager.tsx`): administración de cupones promocionales.
- **Verificación real ejecutada:**
  - `npm run lint` (`0`), `npx tsc --noEmit --incremental false` (`0`), `npm run build` (`exit 0`, `33` rutas).
  - `verify_inc8a.mjs` en Edge headless (`next start` + PostgreSQL `5433`): venta POS (`POS_SALE_OUT`), compra web con `BIENVENIDO10` + `deliveryPin`, transición `SHIPPED`, cancelación con `CANCEL_RESTORE`, RBAC bloqueado para cliente, responsive `390×844` sin overflow, `0` errores HTTP 5xx, capturas en `docs/evidencias/inc8a/` (`01_admin_pos.png`, `02_admin_inventory_kardex.png`, `03_admin_coupons.png`). Conteos restaurados al estado base y puertos `3000`/`5433` cerrados.
- **Siguiente paso:** Ejecutar **Incremento 8B** (CFDI 4.0 `/facturar` + RMA devoluciones + Dashboard Ejecutivo `/admin` + Legales PROFECO/LFPDPPP + Rate Limiting + migración a Supabase Cloud y despliegue en Vercel) y luego pasar al cierre documental **Tema VI** antes del 19 de diciembre.

## 12 de diciembre de 2026 (noche) Antigravity — Incremento 7 (Cierre técnico 50/50 `CHEK_LISK.pdf` + Batería real de pruebas Tema VI)

Confirmado por el alumno cerrar primero la materia ISC-1205 del MTI. Raúl Cruz Romero de forma individual (manteniendo el caso académico **Tienda Ortiz / Delfi Store**), se inspeccionó Moodle (`Tema VI` abierto hasta el 19 dic 2026 + adjunto oficial `CHEK_LISK.pdf`), se implementaron las funcionalidades faltantes para cubrir `50/50` criterios y se ejecutó toda la batería de pruebas empíricas para alimentar los entregables de Tema VI.

- **Consignas y archivos creados/modificados:**
  - `docs/entregables-verificacion-validacion.md`: actualizado con estado verificado en Moodle (12 dic) para Tema V y consignas completas de `Act. 17`, `Act. 18`, `Act. 19` (`CHEK_LISK.pdf`) y `Act. 20`.
  - `src/app/api/admin/reports/orders-csv/route.ts` (nuevo): descarga CSV UTF-8 BOM protegida (`401`/`403` admin, `no-store`) con escape contra fórmula CSV injection.
  - `src/app/api/admin/backup/route.ts` (nuevo): descarga respaldo JSON protegido (`401`/`403` admin, `no-store`) de categorías, zonas, productos/imágenes, usuarios (sin `password`) y órdenes.
  - `src/app/(shop)/admin/orders/ui/OrdersReportBar.tsx` (nuevo), `src/app/(shop)/admin/orders/page.tsx` y `src/app/globals.css`: resumen numérico de ventas/estados, exportación CSV/JSON e impresión limpia `@media print`.
  - `scripts/db-backup.ps1` y `scripts/db-restore.ps1` (nuevos): respaldo SQL con `pg_dump` y restauración verificada con `psql` + guardia contra hosts remotos (`supabase`/`neon`).
- **Comprobaciones, comandos y resultados reales (`docs/evidencias/inc7/resultados_pruebas_inc7.json`):**
  - `npm run lint` (`0` errores/advertencias), `npx tsc --noEmit --incremental false` (`0` errores), `npm run build` (`exit 0`, `30` rutas incluyendo `/api/admin/reports/orders-csv` y `/api/admin/backup`).
  - **Caja Blanca (`npx tsx`, 19/19 PASS):** `payment-helpers.ts` (`11/11` grupos de ramas) + `applyOrderStatusTransition` (`8/8` ramas con doble cancelación concurrente y reposición atómica de stock).
  - **Respaldo y Restauración SQL:** `scripts/db-backup.ps1` generó `57,117` bytes (`SHA256: 5555A32A4318F5B1B20EB3773980E0EEF0D5AD1F398F64FE5F111CE8A0159BB9`); restaurado en `delfi_restore_test` vía `scripts/db-restore.ps1` con paridad exacta **9/9 tablas (`User=2`, `Category=9`, `Product=69`, `ProductImage=125`, `DeliveryZone=16`, `UserAddress=1`, `Order=5`, `OrderItem=6`, `OrderAddress=5`)** y limpieza posterior.
  - **Recuperación controlada (`test_recovery_inc7.mjs`):** Arranque `726 ms`, interrupción `SIGKILL`, caída confirmada y recuperación en `508 ms` con `100%` paridad de las `9` tablas.
  - **E2E Edge CDP (`verify_inc7_e2e.mjs`):** Caja Negra `11/11 PASS` (`BN-01..BN-10` + reto XSS/SQLi/límites), Seguridad `8/8 PASS` (`401` sin sesión, rechazo de clave, RBAC `403`, cookie `HttpOnly` JWT, XSS/SQLi neutralizado, **IDOR `403`**, webhook controlado `503` local / `400` prod / `404`, cabeceras HTTPS en `https://delfi-store-nine.vercel.app`), Usabilidad Multi-Viewport `4/4 PASS` (`390×844` sin traslape ni overflow, `768×1024`, `1366×900`), `0` errores HTTP 5xx inesperados. Capturas guardadas en `docs/evidencias/inc7/01_admin_reporte_ordenes.png` a `05_desktop_1366_admin_products.png` (inspeccionadas visualmente).
  - **Benchmark y estrés (`bench_inc7.mjs`):** `580` peticiones locales (`Normal` 1x, `Bajo` 5x, `Medio` 20x, `Alto` 40x) + `10` peticiones a producción Vercel con **100% éxito (`0` errores)**. Destacados: `/api/health` Normal `1.72 ms` (`579.19 req/s`), Alto 40 concurrentes `27.66 ms` (`1303.92 req/s`); SSR `/` Normal `60.66 ms`, Alto 40 concurrentes `284.59 ms` (`139.81 req/s`); Producción Vercel `/` `245.57 ms` (`p95 280.81 ms`).
- **Cierre de servicios y BD:** Conteos verificados iguales al estado base (`Order=5`, `Product=69`, `User=2`), Next.js (`task-2456`) y PostgreSQL 17 (`task-2429`) detenidos sin procesos escuchando en `3000` ni `5433`.
- **Siguiente paso:** Ejecutar **Incremento 8** (generación de documentos editables DOCX + PDF para **Tema VI**: Actividades 17, 18, 19 y 20 con portada oficial ITSM y verificación visual de paginación).

## 12 de diciembre de 2026 Antigravity — Hotfix iPhone 17/Android (`4e16e66` → `dpl_9BKzuQnBfFvnTJZNbgTreh4ids8g`) + Informe Omnicanal

Tras la primera prueba real del alumno en Stripe desde su **iPhone 17** y su reporte visual de traslape inferior en ficha de producto, se corrigió el cálculo de `safe-area-inset` y jerarquía `z-index`, se redesplegó a producción (`READY`) y se redactó el informe integral sobre creación y operación de un e-commerce omnicanal con tienda física, almacén y facturación CFDI 4.0.

- **Cambios en código (`4e16e66`, 4 archivos):**
  - `src/components/ui/mobile-nav/MobileBottomNav.tsx`: fijada altura exacta `h-[60px]` en el grid interno + `env(safe-area-inset-bottom)`.
  - `src/app/(shop)/product/[slug]/ui/AddToCart.tsx`: barra móvil fija reposicionada a `bottom-[calc(60px+env(safe-area-inset-bottom))]` (`min-h-[44px]`), toast `bottom-[calc(8.75rem+env(safe-area-inset-bottom))]`.
  - `src/app/(shop)/product/[slug]/page.tsx`: `pb-28` en móvil y mención de pago en línea con tarjeta.
  - `src/components/ui/sidebar/Sidebar.tsx`: backdrop `z-40`, drawer `z-50`, `h-[100dvh]`, padding `env(safe-area-inset-top/bottom)` y botón de cierre accesible sobre la Dynamic Island.
- **Verificación local y en producción (`dpl_9BKzuQnBfFvnTJZNbgTreh4ids8g`):**
  - `npm run lint` (`0` warnings/errors), `npx tsc --noEmit --incremental false` (`0` errors) y `npm run build` (`exit 0`, `28` rutas).
  - En vivo sobre `https://delfi-store-nine.vercel.app`: `GET /api/health` (`200`), `GET /product/3d_large_wordmark_pullover_hoodie` (`200`, `has_safe_area: True`).
  - Observación de `vercel get_runtime_errors` sobre el deploy previo `dpl_9qrnMviyYdXLtyaYWDC59BV2hzk3` tras la prueba real de Stripe: 2 eventos `StripeSignatureVerificationError` en `/api/payments/stripe/webhook` (el pedido se acreditó correctamente vía `verify-session`; queda avisado al alumno cotejar `STRIPE_WEBHOOK_SECRET` en Vercel contra `whsec_...` del endpoint en Stripe).
- **Entregable de investigación:** Creado artifact `informe_ecommerce_omnicanal_completo.md` cubriendo arquitectura omnicanal, apps móviles (PWA/Capacitor/React Native + costos/reglas App Store y Play Store), SKU/Kardex/reservas TTL, integración física POS/hardware/bodegas, pasarelas México, logística Skydropx/Envia, SAT (RESICO/CFDI 4.0/Facturapi), PROFECO/LFPDPPP, costos y hoja de ruta en 5 fases.

## 12 de diciembre de 2026 Antigravity — Despliegue en vivo de Incremento 6 (`dpl_9qrnMviyYdXLtyaYWDC59BV2hzk3` · `https://delfi-store-nine.vercel.app`)

Tras configurar el alumno sus llaves de Stripe Test Mode (`NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`) en Vercel (`delfi-store`) y reconectar `vercel-plugin`, se desplegó el Incremento 6 (`126` archivos) a producción y se verificó en vivo con `0` errores.

- **Despliegue Vercel (`delfi-store`, `prj_bU7v9xUUgi4aAdsthXCHNA7YdxRL`):**
  - Deployment `dpl_9qrnMviyYdXLtyaYWDC59BV2hzk3` en estado **`READY`** (`target: production`, región `iad1`) con alias **`https://delfi-store-nine.vercel.app`** (`aliasError: null`).
- **Comprobaciones en vivo sobre `https://delfi-store-nine.vercel.app`:**
  - `GET /api/health` → `200 {"status":"ok","database":"connected"}`.
  - `GET /` → `200` con CSP activa (`js.stripe.com`, `worker-src 'self'`, `manifest-src 'self'`).
  - PWA: `GET /manifest.webmanifest` (`200`, `display=standalone`, `3` íconos), `GET /sw.js` (`200`), `GET /offline.html` (`200`), `/icons/icon-192.png` / `/icons/icon-512.png` / `/icons/apple-touch-icon.png` / `/imgs/delfi-placeholder.png` (`200`).
  - Rutas Stripe: `POST /api/payments/stripe/create-session` sin sesión → `401`; `POST /api/payments/stripe/webhook` sin firma → `400 {"error":"Firma stripe-signature faltante"}` (confirma variables Stripe activas).
  - `vercel get_runtime_errors` (`since: 1h`) → `No runtime errors found`.
- **Siguiente paso sugerido:** Pruebas presenciales del usuario desde MacBook, iPhone (PWA Safari) y celular Android (APK ya en Drive, carga automáticamente esta versión sin reinstalar), y posterior trabajo en entregables académicos / Residencia Profesional.

## 11 de diciembre de 2026 Antigravity — Commit `a27571b` (Incremento 6) + APK en Google Drive

Se consolidó el Incremento 6 en Git (`main`) y se subió el instalador Android a Google Drive privado del alumno (`casarezortiz@gmail.com`). El despliegue hacia Vercel queda pausado en espera de que el usuario vuelva a iniciar sesión en `vercel-plugin` desde el chat.

- **Git local (`main`):**
  - Verificados los archivos preparados con `git diff --cached --name-only` (sin `.env`, `.vercel/`, `output/`, `tmp/` ni artefactos de Gradle).
  - Creado commit `a27571b` (`feat: pasarela de pagos TDC/SPEI + comprobante, PWA iPhone y APK Capacitor Android`, `99` archivos modificados/nuevos).
- **Google Drive (`casarezortiz@gmail.com`):**
  - Inicializado CLI `gdrive` (`cl/1015343799`).
  - Creada carpeta `Delfi Store` (ID `1xOz2XsZBwTj71iSuGMstiEOwqzJ71Ppw`) y subido `output/apk/TiendaRopa-android.apk` (`3,670,480` bytes / `3.5 MB`, MIME `application/vnd.android.package-archive`, ID `1KUBduByWl4bkrC4wfm2WPrGO1K2sxtcS`, privado `Shared: false`).
  - Enlace directo verificado: `https://drive.google.com/file/d/1KUBduByWl4bkrC4wfm2WPrGO1K2sxtcS/view?usp=drivesdk`.
- **Bloqueo / Pendiente inmediato:**
  - `list_plugin_accounts` reportó que `vercel-plugin_vercel` requiere nueva autenticación del usuario (`<plugin-card catalog-id="vercel-plugin"></plugin-card>`). Una vez conectado el plugin, ejecutar despliegue de Incremento 6 a `https://delfi-store-nine.vercel.app` y configurar llaves Stripe Test Mode (`pk_test_...`, `sk_test_...`, `whsec_...`) si el usuario las proporciona.

## 11 de diciembre de 2026 Antigravity — Incremento 6 (Pasarela TDC/Débito + Comprobante + PWA iPhone + APK Android)

Se completó la implementación integral de pagos electrónicos (Stripe Test Mode + Simulador realista), PWA móvil para iPhone 16/17 Pro Max y APK instalable para Android (`output/apk/TiendaRopa-android.apk`), dejando todos los cambios en el árbol de trabajo sin `git commit` ni `git push` hasta confirmación del alumno.

- **Base de datos y migraciones:**
  - `prisma/schema.prisma` + `prisma/migrations/20261211120000_add_payment_metadata/migration.sql` aplicados sin pérdida de datos en PostgreSQL 17 local (`npx prisma db push`) y en Supabase Cloud (`add_order_payment_metadata`). Nuevos campos en `Order`: `paymentProvider`, `transactionId`, `cardBrand`, `cardLast4`, `paymentFailureReason`, `receiptNumber` + índice `Order_transactionId_idx`.
- **Archivos principales creados/actualizados:**
  - Pagos backend/frontend: `src/utils/payment-helpers.ts` (nuevo), `src/utils/product-helpers.ts`, `src/utils/index.ts`, `src/lib/payments.ts` (nuevo), `src/actions/order/confirm-sandbox-payment.ts`, `src/app/api/orders/[id]/status/route.ts`, `src/app/api/payments/stripe/create-session/route.ts` (nuevo), `src/app/api/payments/stripe/webhook/route.ts` (nuevo), `src/app/api/payments/stripe/verify-session/route.ts` (nuevo), `src/app/(shop)/orders/[id]/ui/OnlinePaymentGateway.tsx` (nuevo), `src/app/(shop)/orders/[id]/ui/PaymentReceipt.tsx` (nuevo), `src/app/(shop)/orders/[id]/ui/OrderClientActions.tsx`, `src/app/(shop)/orders/[id]/page.tsx`, `src/app/(shop)/checkout/ui/PlaceOrder.tsx`, `src/app/(shop)/orders/page.tsx`, `src/app/(shop)/admin/orders/ui/OrdersTable.tsx`, `.env.template`.
  - PWA móvil: `public/icons/*` (4 PNGs generados), `public/manifest.webmanifest`, `public/offline.html`, `public/sw.js`, `src/components/pwa/PwaRegistrar.tsx`, `src/components/pwa/InstallAppBanner.tsx`, `src/components/index.ts`, `src/app/layout.tsx`, `src/app/(shop)/layout.tsx`, `src/components/ui/top-menu/TopMenu.tsx`, `src/components/ui/mobile-nav/MobileBottomNav.tsx`, `src/app/globals.css`, `next.config.mjs`.
  - Capacitor Android: `capacitor.config.ts`, `capacitor-web/index.html`, `android/` (Capacitor 6, `AndroidManifest.xml`, `ic_launcher_background.xml`, mipmap PNGs, `local.properties` ignorado), `.gitignore`, `.vercelignore`, `output/apk/TiendaRopa-android.apk` (`3,670,480` bytes compilado con `JDK 17`).
- **Comprobaciones ejecutadas:**
  - `npm run lint` (`0` warnings/errors), `npx tsc --noEmit --incremental false` (`0` errors), `npm run build` (`exit 0`, `28` rutas).
  - `.\gradlew.bat assembleDebug --no-daemon` con `JAVA_HOME=C:\Program Files\Java\jdk-17` → `BUILD SUCCESSFUL` (`82` tareas).
  - `verify_e2e_mobile.mjs` en Edge headless (`390×844`) → `E2E_MOBILE_PASS`: verificación PWA (`200`), compra rechazada (`4000...0002` + `paymentFailureReason` en BD), compra aprobada (`4242`, comprobante `DS-...`, `PREPARING`), 3D Secure (`5555...4444` + OTP `123456` → `SBX-3DS-...`), cancelación con reposición de stock, visualización en `/orders` y `/admin/orders`, avance `DELIVERED`, `0` errores consola/página/HTTP. Evidencias en `docs/evidencias/inc6/`.
- **Pendiente inmediato:** Confirmación del usuario para `git commit`, `git push` y actualización de producción en `https://delfi-store-nine.vercel.app`.

## 26 de noviembre de 2026 Antigravity — Incremento 4 · Fase B COMPLETADO (Publicación en producción en `https://delfi-store-nine.vercel.app`)

Se completó el despliegue autónomo de **Delfi Store** a producción en Vercel (`dpl_EYm8mbvYLpDFCW8sjXCAhB2uLAZ3`, estado `READY`) conectado a **Supabase Free PostgreSQL** y **Vercel Blob**, y se verificó en vivo desde navegador real sin afectar la base local ni ejecutar `seed`.

- **Cambios finales del despliegue:**
  - Generado `public/imgs/delfi-placeholder.png` (5,492 bytes) y actualizadas referencias de respaldo en `src/components/ui/not-found/PageNotFound.tsx` y `src/utils/product-helpers.ts`.
  - Subidos los archivos fuente y disparado el build remoto (`prisma generate && next build`) vía `vercel-plugin_vercel` (`upload_file` + `create_deployment`), obteniendo alias automático **`https://delfi-store-nine.vercel.app`**.
  - Guardadas capturas de producción en `docs/evidencias/prod/` (`01_prod_mobile_home.png`, `02_prod_desktop_home.png`, `03_prod_admin_products.png`) y actualizados `docs/continuidad/ESTADO.md` y `docs/continuidad/BITACORA.md`.
- **Comprobaciones en producción (`https://delfi-store-nine.vercel.app`):**
  - `GET /api/health` → `200 {"status":"ok","database":"connected"}`.
  - `GET /` → `200` con `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff` y `Content-Security-Policy` configurada.
  - `GET /api/orders/fake-id/status` (sin sesión) → `401`.
  - `verify_prod.mjs` en Edge headless → `VERIFY_PROD_PASS` (`exit 0`): catálogo móvil `390x844` y escritorio `1366x900` (`12/12` imágenes Vercel Blob cargadas, `0` rotas, `0` desbordamiento), detalle de producto (`10` imágenes), login de cliente (`/profile`) + RBAC (`/admin/products` → `/`), login admin (`69` productos / `5` páginas y `9/9` categorías) y `0` errores de consola o página.
  - `vercel get_runtime_errors` (`since: 1h`) → `No runtime errors found`.
- **Sincronización local y limpieza:** Eliminados archivos temporales en `scratch/`, ejecutado `npm run lint`, `tsc --noEmit`, `npm run build` local (`exit 0`, `25` rutas) y reiniciado `npm run start` (`http://localhost:3000/api/health` → `200`).
- **Pendiente siguiente:** Entregables académicos de recuperación **U2–U4** o **Unidad VI** según indique el alumno.

## 26 de noviembre de 2026 Antigravity — Incremento 4 · Fase B (Infraestructura cloud Supabase + Vercel Blob + código listo para deploy)

Se dejó lista la infraestructura gratuita ($0 MXN) en **Supabase + Vercel + Vercel Blob**, se adaptó el manejo de imágenes para la nube, se migraron los datos sin tocar la base local ni ejecutar `seed`, y se validó el build de producción.

- **Recursos cloud creados (sin exponer secretos):**
  - **Supabase Free (`delfi-store`, `us-east-1`, `ACTIVE_HEALTHY`):** Migración DDL `init_delfi_store_schema` (9 tablas + `ENABLE ROW LEVEL SECURITY` en todas), rol `"prisma"` (`BYPASSRLS`), `supabase_mcp.get_advisors` sin exposiciones abiertas. Población cloud idempotente: `16` zonas, `9` categorías, `2` usuarios, `69` productos activos y `125` imágenes.
  - **Vercel (`delfi-store`, dominio `https://delfi-store-nine.vercel.app`) + Vercel Blob (`delfi-store-images`, `iad1`):** Subidas `125` imágenes activas (verificado `HEAD` HTTP `200`), configuradas `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER` y `BLOB_READ_WRITE_TOKEN` en Vercel Production/Preview.
- **Archivos creados y actualizados en el workspace:** `package.json` / `package-lock.json` (`@vercel/blob`), `next.config.mjs` (dominio `*.public.blob.vercel-storage.com` en `remotePatterns` y CSP `img-src`), `src/actions/product/create-update-product.ts` y `src/actions/product/delete-product.ts` (soporte Vercel Blob cuando existe `BLOB_READ_WRITE_TOKEN`), `.vercelignore` (nuevo) y `.vercel/project.json` (nuevo, ignorado por `.gitignore`), además de `docs/continuidad/ESTADO.md` y `docs/continuidad/BITACORA.md`.
- **Comandos y verificaciones ejecutadas:**
  - `npx --yes modern-web-guidance@latest legacy-scan src` → `exit 0` (`0` hallazgos).
  - `npm run lint` → `exit 0` (`0` warnings/errors).
  - `npx tsc --noEmit --incremental false` → `exit 0`.
  - `npm run build` → `exit 0` (`25` rutas).
  - `GET http://localhost:3000/api/health` → `200 {"status":"ok","database":"connected"}` (servidor local reiniciado en limpio para pruebas mientras se publica la nube).
  - Archivo temporal de migración en `scratch/cloud_env.json` eliminado (`CLOUD_ENV_EXISTS=False`).
- **Pendiente inmediato (1 paso del usuario):** Autenticar el CLI local con `npx vercel login` (o crear el repo vacío `LuisD6/delfi-store` en GitHub) para subir el paquete de código (~840 KB gracias a `.vercelignore`) y completar la verificación E2E pública en `https://delfi-store-nine.vercel.app`.

## 26 de noviembre de 2026 Antigravity — Incremento 5C (Entregable oficial Actividad 16 · Proyecto, 40% en DOCX y PDF)

Se redactó, generó, exportó vía Microsoft Word COM y verificó visualmente página por página la **Actividad 16 (Proyecto, 40%)** en formato DOCX editable y PDF listo para entrega en Moodle.

- **Archivos creados y generados:** `scripts/documentos/generar_act16.py` (nuevo), `output/unidad-05/Casarez_JoseLuis_U5_Act_16.docx` (nuevo), `output/unidad-05/Casarez_JoseLuis_U5_Act_16.pdf` (nuevo), copias en `C:\Users\casar\Downloads\Casarez_JoseLuis_U5_Act_16.docx` y `.pdf` y en la carpeta de 9.º Semestre de OneDrive (`2. Verificación y Validación (ISC-1205)` junto con `Casarez_JoseLuis_U5_Act_15.docx/.pdf`), actualización de `docs/continuidad/ESTADO.md` y `docs/continuidad/BITACORA.md`.
- **Comandos y verificaciones ejecutadas:**
  - `C:\Python312\python.exe scripts\documentos\generar_act16.py` → `exit 0` (portada ITSM/TecNM 5×4 editable en página 1, índice cuadrado, 3 diagramas renderizados, tablas editables `RQ-01..RQ-12` y `CP-001..CP-018`, y 7 figuras compuestas desde `docs/evidencias/inc5a`, `inc5b` y `act15`).
  - Exportación PDF mediante COM `Word.Application` (`Fields.Update()` + `ExportAsFixedFormat(17)`) + inspección de texto y renderizado `pypdfium2` de las **17 páginas** (`page_01`..`page_17` verificadas visualmente sin desbordes ni números de índice desfasados).
- **Procesos activos:** PostgreSQL 17 (`localhost:5433`, `task-731`) y `npm run start` (`http://localhost:3000`, `task-1119`) siguen activos para pruebas en vivo del alumno.
- **Pendiente inmediato:** Ejecutar **Incremento 4 · Fase B** (despliegue público en GitHub + Vercel + PostgreSQL gestionado al conectar las cuentas del usuario) o continuar con los entregables de recuperación **U2–U4** según indique el alumno.

## 26 de noviembre de 2026 Antigravity — Incremento 5B (Mapa Tlapa gratuito, 4 pagos, sincronización en tiempo real, retroceso, CRUD completo y catálogo 9/9)

Se ejecutó y verificó de extremo a extremo el **Incremento 5B** en `04-tienda-ropa` (sin ejecutar `seed` y conservando datos previos), dejando activa la aplicación compilada en producción local (`http://localhost:3000`) sobre PostgreSQL 17 (`localhost:5433`).

- **Archivos principales creados y actualizados:** `prisma/schema.prisma`, `package.json` (`leaflet`, `@types/leaflet`), `.env.template` (`NEXT_PUBLIC_WHATSAPP_NUMBER="522227584482"`), `next.config.mjs` (CSP tiles OSM/Nominatim + `geolocation=(self)`), `src/utils/product-helpers.ts`, `src/interfaces/address.interface.ts`, `src/actions/address/get-user-address.ts`, `src/actions/address/set-user-address.ts`, `src/app/(shop)/checkout/address/ui/TlapaMapPicker.tsx` (nuevo), `src/app/(shop)/checkout/address/ui/AddressForm.tsx`, `src/app/(shop)/cart/page.tsx`, `src/actions/order/place-order.ts`, `src/actions/order/confirm-sandbox-payment.ts` (nuevo), `src/actions/order/cancel-own-order.ts` (nuevo), `src/actions/order/update-order-status.ts`, `src/app/api/orders/[id]/status/route.ts` (nuevo), `src/app/(shop)/checkout/ui/PlaceOrder.tsx`, `src/app/(shop)/orders/[id]/ui/OrderLiveSync.tsx` (nuevo), `src/app/(shop)/orders/[id]/ui/OrderClientActions.tsx` (nuevo), `src/app/(shop)/orders/ui/OrdersListLiveSync.tsx` (nuevo), `src/app/(shop)/orders/[id]/ui/OrderAdminActions.tsx`, `src/app/(shop)/orders/[id]/page.tsx`, `src/app/(shop)/orders/page.tsx`, `src/app/(shop)/admin/orders/page.tsx`, `src/app/(shop)/admin/orders/ui/OrdersTable.tsx`, `src/app/(shop)/admin/layout.tsx` (nuevo), `src/actions/product/product-pagination.ts`, `src/actions/product/get-product-by-slug.ts`, `src/actions/product/create-update-product.ts`, `src/actions/product/delete-product.ts` (nuevo), `src/actions/category/category-crud.ts` (nuevo), `src/app/(shop)/admin/categories/page.tsx` (nuevo), `src/app/(shop)/admin/categories/ui/CategoriesManager.tsx` (nuevo), `src/app/(shop)/admin/products/page.tsx`, `src/app/(shop)/admin/products/ui/ProductsTable.tsx`, `src/app/(shop)/admin/product/[slug]/ui/ProductForm.tsx`, `src/app/(shop)/admin/product/[slug]/page.tsx`, `src/components/ui/sidebar/Sidebar.tsx`, `src/actions/index.ts`, 14 imágenes PNG generadas en `public/products/delfi-*.png`.
- **Comandos y pruebas ejecutadas:**
  - `npx prisma validate` + `npx prisma db push --skip-generate` + `npx prisma generate` + `upsert_zones_tlapa.mjs` (`16` colonias/localidades de Tlapa) + `upsert_catalog_inc5b.mjs` (**69 productos activos, 9/9 categorías en español sin categorías vacías**) → `exit 0`.
  - `npx --yes modern-web-guidance@latest legacy-scan src` → `exit 0` (`0` hallazgos de 38 guías).
  - `npm run lint` → `exit 0` (`✔ No ESLint warnings or errors`).
  - `npx tsc --noEmit --incremental false` → `exit 0`.
  - `npm run build` (`prisma generate && next build`) → `exit 0` (`25` rutas).
  - `GET /api/health` → `200 {"status":"ok","database":"connected"}`.
  - `verify_inc5b_sec.ts` → `VERIFY_INC5B_SEC_PASS` (cancelación concurrente doble con reposición única de stock, preservación de `paidAt` SPEI al entregar, bloqueo de fuga de inactivos sin sesión admin).
  - `verify_inc5b.mjs` en Edge headless con **2 sesiones paralelas** (cliente móvil `390x844` + admin escritorio `1366x900`):
    - Sincronización en tiempo real sin recarga manual (`PENDING_PAYMENT` → `PREPARING` → `DELIVERED` y confirmación `TRANSFER` SPEI).
    - Probados los 4 métodos de pago (`CASH_ON_DELIVERY`, `TRANSFER`, `CARD_ON_DELIVERY`, `ONLINE` Sandbox), *"Mi calle no tiene nombre"*, C.P. vacío, mapa Leaflet + link Google Maps, botón WhatsApp `522227584482`, botones de retroceso y `cancelOwnOrder`.
    - CRUD completo de categorías y productos (alta, filtrado, borrado definitivo y archivado seguro cuando tiene órdenes).
    - Sondas de seguridad: `GET /api/orders/[id]/status` sin sesión (`401`), IDOR entre usuarios (`403`), redirección de `/admin/*` a `/` para usuario estándar.
    - `allResponsiveOk: true` (`7/7` viewports), `unexpectedConsoleErrors: []`, `unexpectedHttpErrors: []`. Capturas en `docs/evidencias/inc5b/` (`01`–`08`).
- **Procesos activos:** PostgreSQL 17 (`localhost:5433`, `task-731`) y `npm run start` (`http://localhost:3000`, `task-1119`) quedan activos para revisión en vivo.
- **Pendiente inmediato (Incremento 5C):** Generar el documento académico editable **Actividad 16 (Proyecto, 40%)** en DOCX/PDF con portada oficial (`scripts/documentos/`) y las evidencias actualizadas; posteriormente Incremento 4 · Fase B (despliegue en nube al conectar GitHub/Vercel+Neon).

## 26 de noviembre de 2026 Antigravity — Incremento 5A (Rediseño SHEIN minimalista, perfil editable y soporte multi-artículos)

Se ejecutó el **Incremento 5A** en `04-tienda-ropa` priorizando experiencia móvil (Android/iPhone), corrección del recorte en galería de producto, edición completa de perfil/contraseña, wishlist y soporte para calzado/accesorios/cosmeticos con subida PNG/Cloudinary gratuito, sin ejecutar `seed`.

- **Archivos principales creados y actualizados:** `prisma/schema.prisma`, `next.config.mjs`, `src/app/globals.css`, `src/interfaces/product.interface.ts`, `src/utils/product-helpers.ts`, `src/utils/index.ts`, `src/lib/auth.ts`, `src/actions/user/update-profile.ts` (nuevo), `src/actions/user/change-password.ts` (nuevo), `src/actions/product/create-update-product.ts`, `src/actions/product/product-pagination.ts`, `src/actions/index.ts`, `src/store/wishlist/wishlist-store.ts` (nuevo), `src/store/index.ts`, `src/components/product/slideshow/slideshow.css`, `ProductSlideshow.tsx`, `ProductMobileSlideshow.tsx`, `SizeSelector.tsx`, `src/components/products/catalog-filters/CatalogFilters.tsx` (nuevo), `ProductGrid.tsx`, `ProductGridItem.tsx`, `src/components/ui/mobile-nav/MobileBottomNav.tsx` (nuevo), `TopMenu.tsx`, `Sidebar.tsx`, `src/app/(shop)/layout.tsx`, `page.tsx`, `favorites/page.tsx` (nuevo), `product/[slug]/page.tsx`, `product/[slug]/ui/AddToCart.tsx`, `profile/page.tsx`, `profile/ui/ProfileClient.tsx` (nuevo), `admin/product/[slug]/ui/ProductForm.tsx`, `ProductsTable.tsx`, `cart/page.tsx`, `PlaceOrder.tsx`, `orders/[id]/page.tsx`.
- **Comandos y pruebas ejecutadas:**
  - `npx prisma db push --skip-generate` + `npx prisma generate` + `upsert_categories_inc5a.mjs` (5 nuevas categorías añadidas sin borrar datos) → `exit 0`.
  - `npx --yes modern-web-guidance@latest legacy-scan src` → `exit 0` (`0` hallazgos).
  - `npm run lint` → `exit 0` (`✔ No ESLint warnings or errors`).
  - `npx tsc --noEmit --incremental false` → `exit 0`.
  - `npm run build` (`prisma generate && next build`) → `exit 0` (`20/20` rutas).
  - `verify_inc5a.mjs` sobre `npm run start` (`http://localhost:3000`): desktop (`1366x900`) y móvil (`390x844`), prueba de galería `/product/men_raven_lightweight_zip_up_bomber_jacket` sin recorte, wishlist en `/favorites`, edición de nombre/teléfono y cambio + restauración de contraseña en `/profile` → `exit 0` (`allResponsiveOk: true`, `consoleErrors: []`, `httpErrors: []`). Capturas en `docs/evidencias/inc5a/`.
- **Procesos activos:** PostgreSQL 17 (`localhost:5433`, `task-731`) y `npm run start` (`http://localhost:3000`, `task-838`) quedaron activos a petición del usuario para revisión en vivo.
- **Pendiente inmediato (Incremento 5B):** Implementar mapa interactivo 100% gratuito de Tlapa de Comonfort y localidades cercanas (pin arrastrable, GPS, casilla *"Calle sin nombre"*, C.P. opcional, referencias y enlace Google Maps), métodos de pago adaptados (`Efectivo contraentrega`, `Transferencia SPEI`, `Tarjeta débito/crédito con terminal al recibir` y modo Sandbox), y preparar luego **Actividad 16 DOCX/PDF** (Incremento 5C).

## 26 de noviembre de 2026 Antigravity — Incremento 4 (Fase A · Preparación Git y despliegue)

Se preparó el repositorio Git limpio y los artefactos necesarios para desplegar **Delfi Store** en línea (Next.js + PostgreSQL gestionado) y se validó la compilación y el endpoint `/api/health`.

- **Archivos creados y modificados:** `src/app/api/health/route.ts` (nuevo), `package.json` (`postinstall` y `prisma generate && next build`), `.env.template`, `.gitignore` (`/tmp/`, `/output/`, `git_files.txt`, `git_show_head.txt`, `*.log`), `docs/despliegue-produccion.md` (nuevo), `docs/continuidad/ESTADO.md`, `docs/continuidad/BITACORA.md`.
- **Comandos y pruebas ejecutadas:**
  - `npx --yes modern-web-guidance@latest legacy-scan src` → `exit 0` (`0` hallazgos).
  - `npm run lint` → `exit 0` (`✔ No ESLint warnings or errors`).
  - `npx tsc --noEmit --incremental false` → `exit 0`.
  - `npm run build` (`prisma generate && next build`) → `exit 0` (incluye `GET /api/health`).
  - `npm run start` (`http://localhost:3000` + PostgreSQL `5433`): `GET /api/health` → `200 {"status":"ok","database":"connected"}`, `GET /` → `200`.
- **Procesos activos:** Ninguno (`npm run start` y PostgreSQL `5433` detenidos al cierre).
- **Bloqueos:** Fase B (publicación en línea) requiere credenciales/cuentas del alumno en GitHub (`gh` / remoto `origin`) y proveedor cloud (Vercel + Neon/Supabase); ningún CLI ni remoto está configurado localmente.
- **Pendiente inmediato:** Elegir entre completar la Fase B conectando GitHub/Vercel+PostgreSQL gestionado según `docs/despliegue-produccion.md`, o iniciar el **Incremento 5** generando los entregables DOCX/PDF oficiales (empezando por **Actividad 16**).

## 26 de noviembre de 2026 Antigravity — Incremento 3

Se completó el **Incremento 3** (ajustes responsive para móvil/escritorio y pruebas E2E reales en navegador sobre producción local sin errores de consola ni de red, con evidencias guardadas).

- **Archivos modificados:** `src/components/ui/sidebar/Sidebar.tsx`, `src/app/(shop)/cart/page.tsx`, `src/app/(shop)/checkout/page.tsx`, `src/app/(shop)/checkout/address/page.tsx`, `src/app/(shop)/admin/products/page.tsx`, `src/app/(shop)/admin/orders/page.tsx`, `src/app/(shop)/admin/users/page.tsx`, `src/app/(shop)/search/page.tsx`, `src/app/(shop)/profile/page.tsx`, `src/app/(shop)/orders/page.tsx`, `docs/continuidad/ESTADO.md`, `docs/continuidad/BITACORA.md`.
- **Evidencias generadas:** `docs/evidencias/inc3/01_mobile_home.png` a `09_desktop_admin_products.png` (inspeccionadas visualmente `02_mobile_sidebar.png`, `05_mobile_checkout.png`, `06_mobile_order.png` y `08_desktop_order_delivered.png`).
- **Comandos y pruebas ejecutadas:**
  - `npx --yes modern-web-guidance@latest legacy-scan src` → `exit 0` (`0 findings from 38 qualified guides`).
  - `npm run lint` → `exit 0` (`✔ No ESLint warnings or errors`).
  - `npx tsc --noEmit --incremental false` → `exit 0`.
  - `npm run build` → `exit 0` (`19` rutas).
  - E2E en Edge headless (`npm run start` en `http://localhost:3000` + PostgreSQL `5433`):
    - **Móvil `390x844` (`mobile: true`):** recorrido completo desde `/` y `Sidebar` (`360/390px`) → login `juan@gmail.com` → producto → carrito → dirección → confirmación de orden (`/orders/9394c938-221c-4cbf-b8a3-e3b0b1189db5`).
    - **Escritorio `1366x900`:** login `admin@delfistore.com` → `/admin/orders` → transición `Iniciar preparación` → `Entregar y cobrar` (`Entregado y cobrado`) → `/admin/products` y `/admin/users`.
    - **Responsive y red:** `11/11` vistas con `scrollWidth <= innerWidth`, `consoleErrors: []`, `httpErrors: []`. Se eliminó únicamente la orden E2E temporal y se repuso la unidad de stock al finalizar.
- **Procesos activos:** Ninguno (`npm run start` y PostgreSQL `5433` detenidos al cierre).
- **Pendiente inmediato (Incremento 4):** Preparar repositorio Git/GitHub limpio y desplegar Delfi Store + PostgreSQL gestionado en línea, verificando acceso desde PC y celular.

## 26 de noviembre de 2026 Antigravity — Incremento 2

Se completó el **Incremento 2**: flujo administrativo de pedidos contraentrega (`PREPARING`, `DELIVERED` con cobro en efectivo, `CANCELLED` con reposición atómica única de stock), idempotencia al confirmar orden, activación/desactivación de productos en catálogo, modernización con **Google Modern Web Guidance** y endurecimiento inspirado en **Cloudflare Security Audit**.

- **Archivos modificados y creados:** `prisma/schema.prisma`, `src/actions/order/update-order-status.ts` (nuevo), `src/actions/order/place-order.ts`, `src/actions/product/toggle-product-active.ts` (nuevo), `src/actions/product/product-pagination.ts`, `src/actions/product/get-product-by-slug.ts`, `src/actions/user/change-user-role.ts`, `src/actions/index.ts`, `src/app/(shop)/orders/[id]/ui/OrderAdminActions.tsx` (nuevo), `src/app/(shop)/orders/[id]/page.tsx`, `src/app/(shop)/orders/page.tsx`, `src/app/(shop)/admin/orders/ui/OrdersTable.tsx`, `src/app/(shop)/admin/products/page.tsx`, `src/app/(shop)/admin/product/[slug]/page.tsx`, `src/app/(shop)/admin/products/ui/ProductsTable.tsx`, `src/app/(shop)/checkout/ui/PlaceOrder.tsx`, `src/app/auth/login/page.tsx`, `src/app/auth/new-account/page.tsx`, `src/app/(shop)/checkout/address/ui/AddressForm.tsx`, `src/components/ui/sidebar/Sidebar.tsx`, `docs/continuidad/ESTADO.md`, `docs/continuidad/BITACORA.md`.
- **Comandos y pruebas ejecutadas:**
  - `npx prisma db push --skip-generate --accept-data-loss` + `npx prisma generate` sobre PostgreSQL 17 (`localhost:5433/delfi-store`, sin ejecutar `seed` ni eliminar datos) → `exit 0`.
  - Integración en PostgreSQL (`verify_inc2.ts`):
    - `CP-010`: transición `PENDING_PAYMENT -> PREPARING -> DELIVERED` (`isPaid=true`, `paidAt`/`deliveredAt` no nulos) y bloqueo posterior de cancelación (`PASS`).
    - `CP-011`: 2 cancelaciones concurrentes (`Promise.all`) → exactamente 1 exitosa, `stockRestored=true` y reposición de `inStock` una sola vez (`PASS`).
    - `CP-012`: unicidad `(userId, idempotencyKey)` impide duplicación (`PASS`).
    - `CP-013`: producto con `isActive=false` oculto en catálogo/detalle público y visible en administración (`PASS`).
  - `npx --yes modern-web-guidance@latest legacy-scan src` → `exit 0` (`0 findings from 38 qualified guides`).
  - `npm run lint` → `exit 0` (`✔ No ESLint warnings or errors`).
  - `npx tsc --noEmit --incremental false` → `exit 0`.
  - `npm run build` → `exit 0` (19 rutas).
- **Decisión D-03:** Se conserva `Product.inStock` global con lista `sizes` validada para mantener compatibilidad en MVP.
- **Procesos activos:** Ninguno (PostgreSQL temporal en puerto `5433` detenido al finalizar).
- **Pendiente inmediato (Incremento 3):** Ejecutar pruebas end-to-end en navegador real y auditoría responsive en computadora y móvil (incluida revisión de `Sidebar` a 375px), guardando capturas y evidencias sin errores de consola ni de red.

## 26 de noviembre de 2026 Antigravity — Incremento 1

Se completó el **Incremento 1** (entorno local, tipado, ESLint, compilación de producción, lectura de PostgreSQL/Prisma y verificación HTTP en vivo con `npm run start`), conservando los cambios previos del usuario sin ejecutar `seed`.

- **Archivos modificados en código fuente:** `src/actions/address/get-user-address.ts`, `src/actions/order/get-order-by-id.ts`, `src/actions/order/get-orders-by-user.ts`, `src/actions/order/get-paginated-orders.ts`, `src/actions/product/create-update-product.ts`, `src/actions/product/product-pagination.ts`, `src/actions/user/change-user-role.ts`, `src/actions/user/get-paginated-users.ts`, `src/app/(shop)/admin/orders/page.tsx`, `src/app/(shop)/admin/orders/ui/OrdersTable.tsx`, `src/app/(shop)/admin/page.tsx`, `src/app/(shop)/admin/product/[slug]/page.tsx`, `src/app/(shop)/admin/products/page.tsx`, `src/app/(shop)/category/not-found.tsx`, `src/app/(shop)/category/[id]/page.tsx`, `src/app/(shop)/checkout/address/page.tsx`, `src/app/(shop)/checkout/ui/PlaceOrder.tsx`, `src/app/(shop)/empty/page.tsx`, `src/app/(shop)/page.tsx`, `src/app/(shop)/product/not-found.tsx`, `src/app/(shop)/product/[slug]/page.tsx`, `src/app/(shop)/products/page.tsx`, `src/app/(shop)/profile/page.tsx`, `src/app/(shop)/search/page.tsx`, `src/components/ui/sidebar/Sidebar.tsx`, `src/lib/auth.ts`, `src/middleware.ts`, `src/app/auth/login/page.tsx` (`<Suspense>` alrededor de `useSearchParams()`).
- **Archivos de continuidad actualizados:** `docs/continuidad/ESTADO.md`, `docs/continuidad/BITACORA.md`.
- **Comandos y pruebas ejecutadas:**
  - `npx prisma validate` → `exit 0` (`prisma/schema.prisma` válido).
  - Lectura en PostgreSQL 17 (`localhost:5433/delfi-store`, sin `seed`): `DeliveryZone=8`, `User=2`, `Category=4`, `Product=52`, `Order=3`.
  - `npm run lint` → `exit 0` (`✔ No ESLint warnings or errors`).
  - `npx tsc --noEmit --incremental false` → `exit 0`.
  - `npm run build` → `exit 0` (19 rutas generadas en `.next`).
  - `npm run start` (`http://localhost:3000`): `GET /` `200` (CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, sin `X-Powered-By`), `GET /category/men` `200`, `GET /search?q=shirt` `200`, `GET /auth/login` `200`; rutas protegidas sin sesión `/admin/users`, `/profile`, `/checkout` → `307`.
- **Procesos activos:** Ninguno (tanto el demonio temporal de PostgreSQL 17 en `5433` como `npm run start` en `3000` fueron detenidos al finalizar).
- **Bloqueos:** Ninguno para continuar en local; el servicio de sistema `postgresql-x64-17` estaba `Stopped` y la instancia local de pruebas usa el puerto `5433` de `.env`.
- **Pendiente inmediato (Incremento 2):** Implementar y probar el flujo operativo de pedidos contraentrega en administración: preparación, entrega con cobro y cancelación con reposición de stock una sola vez (`CP-010` y `CP-011`), idempotencia de compra, verificación de desactivación de productos y stock por talla.

## 26 de noviembre de 2026 Antigravity

Auditoría en solo lectura del curso ISC-1205 en Moodle (al 25 de noviembre) y actualización del protocolo de relevo para priorizar el cierre funcional y despliegue en línea de Delfi Store (`04-tienda-ropa`) junto con la Actividad 16 y entregas pendientes.

- **Archivos modificados:** `docs/continuidad/ESTADO.md`, `docs/continuidad/BITACORA.md`, `docs/continuidad/PROMPT_RELEVO.txt`.
- **Comprobaciones:** Lectura de `AGENTS.md`, `ESTADO.md`, `BITACORA.md`, `entregables-verificacion-validacion.md`, `linea-base-verificacion-validacion.md`, `package.json`, `git status` e inspección de Moodle (`course/view.php?id=2319`). No se modificó código fuente de la aplicación ni se ejecutaron entregas en Moodle.
- **Procesos activos:** Ninguno iniciado en esta sesión.
- **Pendiente inmediato:** Abrir `C:\Users\casar\Documents\FULL-STACK\Next\04-tienda-ropa` como workspace activo y ejecutar el Incremento 1: comprobar entorno (`git status`, `lint`, `tsc --noEmit`, `build`, PostgreSQL/Prisma) e implementar y probar la gestión administrativa del flujo contraentrega (CP-010 y CP-011).

## Solicitud de retiro de la demo

El alumno pidió retirar la demo académica de Delfi Store. Codex comprobó que Sites seguía reportando el enlace activo y privado. El conector carecía de la acción de despublicar y el navegador integrado no estaba disponible en este chat. El retiro sigue pendiente en el panel de Sites.

## 20 de noviembre de 2026 Codex

El alumno pidió una página en línea que cargue en su laptop para mostrársela al profesor. Se publicó un catálogo académico privado en Sites a partir de los productos de prueba e imágenes del repositorio. La aplicación publicada es estática y permite filtrar, buscar, paginar y abrir fichas. Se verificó la lógica en Node y Sites confirmó el despliegue. El enlace y el alcance se registraron en ESTADO.md. El siguiente paso de esta demo es abrirla en la laptop con la cuenta del propietario. Se mantiene la secuencia académica y técnica del proyecto.

## 17 de noviembre de 2026 Codex

El usuario pidió continuar desde Antigravity y poder regresar a Codex, además de rediseñar la portada siguiendo una captura del formato del profesor.

Se creó AGENTS.md para señalar el registro compartido. Se copiaron los generadores desde tmp/unidad2 a scripts/documentos y los logotipos a docs/recursos. Se diseñó una portada editable de Word con bloques grises y datos actuales. El DOCX anterior de la Actividad 05 estaba bloqueado por Windows, por lo que las versiones revisadas se guardan en output/unidad-02/revision-portada.

Se generaron y exportaron los DOCX mediante Microsoft Word y se inspeccionaron sus páginas. La Actividad 05 conserva 20 páginas y la 06 conserva 8, cada una con portada de una sola página. La guía de continuidad tiene 2 páginas. La primera versión de la portada desbordaba su franja inferior y fue corregida antes de la entrega. TypeScript pasó con tsc --noEmit --incremental false. Al cerrar esta sesión no se detectaron servicios escuchando en 3000, 3187, 5433 ni 55484.

El relevo está preparado por archivos, con mensaje en docs/continuidad/PROMPT_RELEVO.txt y guía editable en output/Continuidad_Codex_Antigravity.docx. Para iniciar la ejecución en Antigravity, el usuario debe abrir este mismo proyecto y enviar ese mensaje al agente. El siguiente agente debe comprobar procesos locales antes de abrir el sitio y actualizar este registro con sus resultados.

## Formato para nuevas entradas

Fecha y herramienta. Unidad y objetivo. Archivos modificados. Comandos y pruebas ejecutadas con sus resultados. Evidencias y limitaciones. Procesos activos. Pendiente inmediato.
