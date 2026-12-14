# Estado compartido de Delfi Store

Actualizado el 14 de diciembre de 2026 por Antigravity tras completar el **Incremento 8A (Núcleo Omnicanal de Negocio Real: SKUs/Kardex + POS Mostrador + Cupones + Logística/PIN)** sobre la base verificada del Incremento 7 (`61b6ea8`). Este registro permite continuar desde Antigravity o relevar a ChatGPT / Codex sin perder avance. El chat completo se conserva en cada aplicación por separado.

## Catálogo para la presentación

El alumno solicitó retirar la demo. Al comprobar su estado, Sites aún devolvía una URL activa. El conector de este chat no ofrecía la acción de despublicar y el navegador integrado no estaba disponible. Queda pendiente retirarla desde el panel de Sites.

Sites confirmó la publicación privada de la [demostración académica](https://delfi-store-demo-academica.exuberantjackrabbit4.chatgpt.site). Se abre con la misma cuenta de ChatGPT del propietario desde la laptop. La vista estática usa 52 productos del seed y sus imágenes, con categorías, búsqueda, paginación y fichas. El propósito es mostrar el catálogo en clase. El checkout, las cuentas y la administración requieren el proyecto Next.js y su base de datos.

El checkout separado para la publicación está en `tmp/delfi-demo-academica`. Su manifiesto registra el ID de Sites. Reutilizarlo para actualizaciones. Se comprobaron la sintaxis de JavaScript, las imágenes y la lógica del catálogo en Node. Sites confirmó el despliegue. Queda pendiente probar el acceso desde la laptop y continuar con el ciclo de compra de la aplicación completa cuando corresponda.

## Objetivo actual

Prioridad #1 confirmada por el alumno el 26 de noviembre de 2026: terminar la aplicación full-stack **Delfi Store (`04-tienda-ropa`)** 100% funcional en celular (responsive) y computadora, desplegarla en línea para revisión del docente MTI. Raúl Cruz Romero y producir la documentación/evidencias requeridas en DOCX editable con portada oficial (priorizando **Actividad 16** y atendiendo después las recuperaciones de Unidad II, III y IV que confirme el docente). Cliente: Tienda Ortiz, representada por Zoila Ortiz. Alumno: José Luis Casarez Ortiz, S22120015, noveno semestre A.

## Estado verificado en Moodle (12 de diciembre de 2026)

- **Calificadas:** Act. 01 (`8.00/10`), Act. 02 (`10.00/20`), Act. 03 (`10.00/20`), Evaluación Tema II (`30.00/30`), Act. 04 (`16.00/20`), Evaluación III (`28.00/40`), Act. 11 (`16.00/20`), Evaluación IV (`14.00/20`), Act. 14 (`21.00/30`).
- **En borrador sin enviar en Moodle:** Act. 15 (`Casarez_JoseLuis_U5_Act_15.pdf`, subido el 13 nov sin envío final; figura `0.00/30` el 11 dic).
- **Listas en local / OneDrive sin subir a Moodle:** Act. 05 (`Casarez_JoseLuis_U2_Act_05.docx/.pdf`), Act. 06 (`Casarez_JoseLuis_U2_Act_06.docx/.pdf`), Act. 16 (`Casarez_JoseLuis_U5_Act_16.docx/.pdf`, figura `0.00/40` el 11 dic).
- **Retrasadas con `0.00` en Moodle (recuperación planificada en Incremento 9):** Act. 07, 08, 09, 10, 12, 13.
- **Tema VI abierto y a tiempo (cierra sábado 19 de diciembre de 2026, 23:59 — planificado en Incremento 8):** Act. 17 (`Caso práctico de pruebas y aceptación del cliente`, 30%), Act. 18 (`Plan de entrega del proceso de pruebas y cierre formal`, 30%), Act. 19 (`Software` presencial 100% + `CHEK_LISK.pdf`, 40%) y Act. 20 (`Proyecto` completo de 18 secciones, 30%). Entrega confirmada por el alumno: **individual** y respaldo en **USB / Google Drive**.
- *(Nota: el lunes 14 de diciembre de 2026 a las 12:00 h el alumno asiste a la plática de inducción de Residencias Profesionales del ITSM; para la materia ISC-1205 del MTI. Raúl Cruz Romero se mantiene el caso académico acordado **Tienda Ortiz / Delfi Store** sin bloquearse por cliente comercial.)*

## Decisiones confirmadas

1. Efectivo contraentrega para pedidos nuevos. Pago electrónico solo como posible ampliación de pruebas en sandbox.
2. Documentos académicos en DOCX para editar en Word.
3. Portadas siguiendo la referencia del alumno con bloques grises, banda institucional oscura, panel de título, franja de unidad y actividad, datos académicos y año 2026. La portada usa tablas nativas y textos editables.
4. Trabajo local en PC, con demo privada futura para MacBook y móviles.
5. Incrementos acotados para cuidar la cuota del usuario. Confirmar en cada aplicación sus propios límites y facturación.

## Archivos de entrada

- docs/linea-base-verificacion-validacion.md compara los doce requisitos históricos con el código actual.
- docs/entregables-verificacion-validacion.md recoge las consignas consultadas en Moodle. Curso 2319, actividades 05 id 81166 y 06 id 81167.
- docs/actividad-05-plan-maestro.md y docs/actividad-05-caso-cotizacion.md contienen el plan y la evidencia de integración.
- docs/actividad-06-proyecto.md contiene el expediente y el diseño propuesto.
- docs/actividad-15-seguridad.md es el registro anterior producido con Antigravity según el alumno. Su imagen de regresión consolida resultados, pero su contenido no sustituye la repetición de pruebas en el ciclo actual.
- Los nueve PDF históricos de SCG-1009 están en la carpeta de séptimo semestre de OneDrive, indicada en el chat. Usaban Tesla Store y Pedidos-Ortiz. Los documentos actuales identifican el cliente como Tienda Ortiz.

## Entregables de Unidad II

Las versiones DOCX más recientes se generan en output/unidad-02/revision-portada. Se eligió una carpeta nueva porque el archivo anterior estaba abierto y Windows impidió sobrescribirlo.

- Casarez_JoseLuis_U2_Act_05.docx contiene el plan maestro y catorce casos con su estado real.
- Casarez_JoseLuis_U2_Act_06.docx contiene problema, objetivos, justificación y cuatro diagramas del diseño objetivo.

Las firmas y aprobaciones están pendientes. Las fechas concretas del cronograma requieren el calendario de entrega del alumno. La Actividad 04 aparecía finalizada en la revisión de Moodle del 4 de noviembre, y se debe cotejar su entrega para cerrar toda la unidad.

Los cuatro diagramas de la Actividad 06 describen una propuesta que incorpora variantes, historial e idempotencia. Esas ampliaciones siguen pendientes en el producto. No declarar implementado todo lo dibujado.

## Estado del producto y las pruebas

Next.js 14.2.24, React 18, TypeScript, Prisma 6.5 y PostgreSQL. Revisar package.json antes de instalar. El proyecto ya contiene catálogo, búsqueda, cuentas, carrito, dirección, checkout, consultas de pedidos y administración de productos y usuarios.

La acción place-order.ts calcula importes con precios y tarifas de PostgreSQL, compara el total confirmado, valida cantidades y tallas y descuenta stock condicionalmente. El stock sigue siendo global por producto. El cliente solo ofrece contraentrega y el servidor rechaza TRANSFER y ONLINE.

El 5 de noviembre Codex comprobó integración con PostgreSQL 17 temporal y sesión simulada. Pasaron rechazo de total $1 con rollback, control $204 para producto $150 más impuesto $24 y envío $30, rechazo sin sesión y de métodos alternativos, y competencia por la última unidad con un único pedido y stock cero.

El 26 de noviembre de 2026 se completó el **Incremento 1** en Antigravity: se corrigieron 24 errores/advertencias de ESLint en 27 archivos y se envolvió `useSearchParams()` en `<Suspense>` en `src/app/auth/login/page.tsx`. Pasaron limpiamente `npx prisma validate`, `npm run lint` (0 errores/advertencias), `npx tsc --noEmit --incremental false` y `npm run build` (19 rutas). Con PostgreSQL 17 local en el puerto `5433` (`delfi-store`: `DeliveryZone=8`, `User=2`, `Category=4`, `Product=52`, `Order=3`, sin ejecutar `seed`), `npm run start` sirvió `200` en `/`, `/category/men`, `/search?q=shirt` y `/auth/login`, `307` en `/admin/users`, `/profile` y `/checkout` sin sesión, y las 6 cabeceras de seguridad activas sin `X-Powered-By`. Las pruebas desde navegador en Codex quedaron bloqueadas por el permiso del navegador integrado a localhost:3187. Antigravity debe usar los permisos que le conceda el usuario y registrar su propia ejecución.

El 26 de noviembre de 2026 se completó el **Incremento 2** en Antigravity (sin ejecutar `seed` y conservando todos los datos previos):
- **Prisma y PostgreSQL 17 (`localhost:5433/delfi-store`):** se agregaron `PREPARING` a `OrderStatus`, `isActive` (`@@index([isActive])`) a `Product`, y `idempotencyKey`, `deliveredAt`, `cancelledAt`, `cancellationReason`, `stockRestored` y `@@unique([userId, idempotencyKey])` a `Order` (`npx prisma db push --skip-generate --accept-data-loss` y `npx prisma generate`). Decisión de alcance **D-03**: se mantiene `Product.inStock` global con validación por arreglo `sizes` para el MVP por compatibilidad con el catálogo sembrado y formularios vigentes.
- **Flujo operativo, idempotencia y catálogo (`CP-010` a `CP-013`):** se implementaron `updateOrderStatus`/`applyOrderStatusTransition`, `toggleProductActive`, manejo de `idempotencyKey` y productos inactivos en `placeOrder`, filtros `includeInactive` en catálogo/producto, panel `OrderAdminActions` en `/orders/[id]` (solo rol `admin`), columnas operativas en `OrdersTable`/`/orders`, botón de activación en `ProductsTable` y generación de `idempotencyKey` en `PlaceOrder`. Verificados contra PostgreSQL (`CP-010`, `CP-011` con 2 cancelaciones concurrentes y reposición única de stock, `CP-012`, `CP-013`).
- **Modernización web y seguridad:** `npx modern-web-guidance@latest legacy-scan src` pasó con **0 hallazgos** tras actualizar `toSorted()`, `autoComplete` en login/registro/dirección, `type="tel"` e `isComposing` en `Sidebar`; además se mitigó redirección abierta (`callbackUrl`) en `/auth/login` y auto-degradación de administrador en `changeUserRole`.
- **Validaciones:** `npm run lint` (0 errores/advertencias), `npx tsc --noEmit --incremental false` (`0`) y `npm run build` (`0`).

El 26 de noviembre de 2026 se completó el **Incremento 3** en Antigravity (`04-tienda-ropa`):
- **Ajustes responsive móvil (`390px`) y escritorio:** se corrigió el drawer `Sidebar.tsx` (`w-full max-w-[360px] sm:max-w-[440px]`) agregando enlaces móviles de categorías (`Hombres`, `Mujeres`, `Niños`), y se ajustaron contenedores fluidos (`px-4 sm:px-0` y `w-full max-w-[1000px]`) en carrito, checkout, dirección, perfil, búsqueda, mis órdenes y vistas `/admin/*`.
- **Validaciones tras los cambios:** `npx --yes modern-web-guidance@latest legacy-scan src` (`0` hallazgos), `npm run lint` (`0` errores/advertencias), `npx tsc --noEmit --incremental false` (`0`) y `npm run build` (`0`).
- **E2E y responsive en navegador real (`npm run start` + PostgreSQL `5433`):** mediante Microsoft Edge headless (CDP), 11 comprobaciones de viewport (`390x844` móvil en `/`, `Sidebar` drawer `360/390`, `/product/[slug]`, `/cart`, `/checkout/address`, `/checkout`, `/orders/[id]`; `1366x900` escritorio en `/admin/orders`, `/orders/[id]`, `/admin/products`, `/admin/users`) pasaron con `scrollWidth <= innerWidth`, **0 errores de consola** y **0 errores HTTP (`>= 400`)**. Se verificó compra móvil de cliente (`juan@gmail.com`) hasta `/orders/9394c938-221c-4cbf-b8a3-e3b0b1189db5` y gestión administrativa completa (`admin@delfistore.com`: `Iniciar preparación` → `Entregar y cobrar` → `Entregado y cobrado`), limpiando luego la orden temporal y reponiendo la unidad en BD. Capturas guardadas en `docs/evidencias/inc3/` (`01_mobile_home.png` a `09_desktop_admin_products.png`).

El 26 de noviembre de 2026 se completó el **Incremento 4 · Fase A (Preparación Git y despliegue)** en Antigravity (`04-tienda-ropa`):
- **Higiene y preparación cloud:** creado `src/app/api/health/route.ts` (verifica conexión real con PostgreSQL vía `SELECT 1`), agregados `postinstall: "prisma generate"` y `build: "prisma generate && next build"` en `package.json`, actualizados `.env.template` (marcadores para Neon/Supabase + NextAuth), `.gitignore` (excluyendo `/tmp/`, `/output/`, `git_files.txt`, `git_show_head.txt`, `*.log`, `.env`, `/postgres/`) y redactada la guía `docs/despliegue-produccion.md`.
- **Verificación:** `modern-web-guidance legacy-scan src` (`0`), `npm run lint` (`0`), `npx tsc --noEmit --incremental false` (`0`), `npm run build` (`0` con `/api/health`), y en vivo sobre `npm run start` + PostgreSQL `5433` `GET /api/health` devolvió `200 {"status":"ok","database":"connected"}` y `GET /` devolvió `200`.
- **Bloqueo externo para Fase B (URL pública):** en la máquina local no hay `origin` remoto ni CLIs/sesiones autenticadas de `gh`, `vercel`, `railway` o `neonctl`, por lo que el enlace en línea depende de que el usuario conecte su cuenta de GitHub y Vercel/Neon (o indique cómo desea publicar).

El 26 de noviembre de 2026 se completó el **Incremento 5A (Rediseño SHEIN minimalista + Perfil editable + Multi-artículos)** en Antigravity (`04-tienda-ropa`, sin ejecutar `seed` y conservando datos previos):
- **Esquema y datos (`prisma/schema.prisma`):** agregadas tallas `UNICA` y `MX_22..MX_30`, campo `phone` en `User` y categorías extra cargadas vía `upsert` no destructivo (`Calzado y Tenis`, `Accesorios`, `Bolsas y Mochilas`, `Cosméticos`, `Cinturones`).
- **Perfil y seguridad de cuenta (`/profile`):** creadas acciones `updateUserProfile` y `changeUserPassword` con validación de contraseña actual, actualización de sesión JWT (`trigger === "update"` en `auth.ts`) e interfaz `ProfileClient.tsx`.
- **Rediseño mobile-first + galería corregida:** eliminada altura fija de `900px` y recorte `object-cover` en `ProductSlideshow`/`ProductMobileSlideshow` (reemplazados por `aspect-[4/5]` + `object-contain`), agregados `MobileBottomNav`, `CatalogFilters` (pills deslizables, disponibilidad y orden), tienda de favoritos `useWishlistStore` + `/favorites`, barra móvil fija en PDP, botón WhatsApp, sección *También te puede gustar*, y subida PNG/JPG/WebP compatible con Cloudinary gratuito si hay variables de entorno (`next.config.mjs`).
- **Verificación:** `modern-web-guidance legacy-scan src` (`0`), `npm run lint` (`0`), `npx tsc --noEmit --incremental false` (`0`), `npm run build` (`20/20` rutas) y verificación en Edge headless (`verify_inc5a.mjs`) con `allResponsiveOk: true`, `profileAndPasswordOk: true`, `wishlistOk: true`, `consoleErrors: []`, `httpErrors: []` y capturas en `docs/evidencias/inc5a/`.

El 26 de noviembre de 2026 se completó el **Incremento 5B (Mapa gratuito Tlapa + 4 Pagos + Sincronización en tiempo real + Retroceso/Cancelación + CRUD completo + Catálogo 9/9 + Seguridad)** en Antigravity (`04-tienda-ropa`, sin ejecutar `seed` y conservando datos previos):
- **Esquema y catálogo (`prisma/schema.prisma`, `public/products/`):** añadido `CARD_ON_DELIVERY` a `PaymentMethod`, campos `postalCode?`, `noStreetName` y `latitude`/`longitude` en `UserAddress`/`OrderAddress`, sincronizadas 16 zonas/localidades de Tlapa y alrededores (`DeliveryZone=16`), renombradas categorías legadas a español (`Playeras y Camisas`, `Sudaderas`, `Gorras y Sombreros`, `Pantalones`) y añadidos 17 productos nuevos (14 PNGs de estudio generados + 3 gorras/gorro locales sin uso) totalizando **69 productos activos distribuidos en 9/9 categorías**.
- **Mapa gratuito Tlapa, retroceso y pagos locales:** integrado Leaflet + OpenStreetMap + GPS (`geolocation=(self)` en `Permissions-Policy` y tiles OSM/Nominatim en CSP de `next.config.mjs`) en `TlapaMapPicker.tsx`, casilla *"Mi calle no tiene nombre"* con referencias obligatorias y C.P. opcional, botones explícitos de regreso (`/cart`, `/checkout/address`, `/`), WhatsApp configurado a `522227584482`, enlace automático a Google Maps en el detalle de la orden, y los 4 métodos (`CASH_ON_DELIVERY`, `TRANSFER` SPEI, `CARD_ON_DELIVERY` terminal, `ONLINE` Sandbox con `confirmSandboxPayment`) más `cancelOwnOrder` antes de preparación.
- **Sincronización en tiempo real sin recarga manual:** creado `GET /api/orders/[id]/status` (con autenticación, validación de propietario/admin `401/403` y `Cache-Control: no-store`), `OrderLiveSync.tsx` (sondeo cada 2s + `router.refresh()` + barra visual) y `OrdersListLiveSync.tsx`.
- **CRUD completo y seguridad:** creado `admin/layout.tsx` (defensa en profundidad en servidor), protección de `includeInactive` para no-admins en lectura de productos, `deleteProduct` (elimina si no tiene órdenes y archiva `isActive=false` si ya está referenciado), CRUD completo de categorías (`/admin/categories`) y búsqueda/eliminación en `/admin/products`.
- **Verificación:** `modern-web-guidance legacy-scan src` (`0`), `npm run lint` (`0`), `npx tsc --noEmit --incremental false` (`0`), `npm run build` (`25` rutas), `verify_inc5b_sec.ts` (`PASS` en cancelación concurrente, SPEI `paidAt` y fuga inactiva) y `verify_inc5b.mjs` en 2 navegadores paralelos (`realTimeCashSyncOk: true`, `realTimeTransferSyncOk: true`, `selfCancelOk: true`, `onlineSandboxOk: true`, `categoryCrudOk: true`, `productCrudOk: true`, `archiveGuardOk: true`, sondas `401`/`403` y bloqueo `/admin/*`, `7/7` viewports responsive `ok`, `consoleErrors: []`, `httpErrors: []`). Capturas en `docs/evidencias/inc5b/`.

El 26 de noviembre de 2026 se completó el **Incremento 5C (Entregable oficial Actividad 16 · Proyecto, 40%)** en Antigravity (`04-tienda-ropa`):
- **Generador reproducible:** creado `scripts/documentos/generar_act16.py` usando la portada oficial editable ITSM/TecNM (`UNIDAD V · ACTIVIDAD 16 · 9.º A · 2026`, `Tienda Ortiz`, `Zoila Ortiz`, `MTI. Raúl Cruz Romero`, `José Luis Casarez Ortiz · S22120015`), 3 diagramas actualizados de la implementación real (casos de uso, modelo relacional de 9 tablas Prisma y ciclo de estados + sincronización en tiempo real), código clave real, trazabilidad `RQ-01..RQ-12`, matriz `CP-001..CP-018`, composiciones de capturas reales (`inc5a`, `inc5b`, `act15`), cronograma y estimación de costos (`$0 MXN` inicial).
- **Salidas verificadas:** `output/unidad-05/Casarez_JoseLuis_U5_Act_16.docx` y exportación fiel vía Microsoft Word COM a `output/unidad-05/Casarez_JoseLuis_U5_Act_16.pdf` (17 páginas verificadas visualmente con `pypdfium2`, portada en página 1 e índice cuadrado al 100% con el PDF), copiados en `C:\Users\casar\Downloads\` y en la carpeta de 9.º Semestre `C:\Users\casar\OneDrive - itsm-tlapa.edu.mx\Ingeniería en Sistemas Computacionales\Semestre 9\2. Verificación y Validación (ISC-1205)\` (junto con `Casarez_JoseLuis_U5_Act_15.docx/.pdf`).

### Incremento 4 · Fase B (Despliegue público en producción — COMPLETADO)
El 26 de noviembre de 2026 se publicó y verificó en vivo **Delfi Store** sobre infraestructura 100% gratuita (\$0 MXN), manteniendo intacto el entorno local (`localhost:3000` + PostgreSQL 17 `localhost:5433`):
- **Supabase Free PostgreSQL (`delfi-store`, `us-east-1`, `ACTIVE_HEALTHY`):** Esquema Prisma completo (9 tablas) migrado mediante `init_delfi_store_schema`, RLS habilitado en las 9 tablas (`get_advisors` limpio), rol `"prisma"` con `BYPASSRLS`, y población idempotente con **16 zonas**, **9 categorías**, **2 usuarios** (`admin@delfistore.com` / `juan@gmail.com`), **69 productos activos** y **125 imágenes**.
- **Vercel (`delfi-store`, deployment `dpl_EYm8mbvYLpDFCW8sjXCAhB2uLAZ3`, estado `READY`) + Vercel Blob (`delfi-store-images`, `iad1`):** Publicado en **`https://delfi-store-nine.vercel.app`** mediante MCP (`upload_file` + `create_deployment`) con `@vercel/blob`, placeholder ligero `public/imgs/delfi-placeholder.png`, variables de entorno de producción/preview cargadas sin exponer secretos, e **125 imágenes** servidas desde Vercel Blob (`HTTP 200`).
- **Verificación pública E2E en vivo (`https://delfi-store-nine.vercel.app`):**
  - `GET /api/health` → `200 {"status":"ok","database":"connected"}`.
  - `GET /` → `200` con cabeceras de seguridad (`X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Content-Security-Policy` activa).
  - `GET /api/orders/fake-id/status` sin sesión → `401`.
  - Edge headless sobre la URL pública (`VERIFY_PROD_PASS`): móvil `390x844` y escritorio `1366x900` con `12/12` imágenes Vercel Blob cargadas, `0` rotas, `0` desbordamiento horizontal, detalle de producto correcto, login cliente (`/profile`) con bloqueo RBAC (`/admin/products` → `/`), login admin con `69` productos (`5` páginas) y `9/9` categorías, `0` errores de consola/página. Capturas en `docs/evidencias/prod/`.
  - `vercel get_runtime_errors` (`since: 1h`) → `0` errores en producción.

### Incremento 6 (Pagos electrónicos TDC/Débito + Stripe Test Mode + PWA iOS/Android + APK Capacitor — DESPLEGADO EN VIVO)
El 11 de diciembre de 2026 se completaron, verificaron en móvil (`390×844`), commitearon en `main` (`a27571b`), se subió el APK a Google Drive y se desplegó a producción en Vercel (`dpl_9qrnMviyYdXLtyaYWDC59BV2hzk3`, estado `READY`, **`https://delfi-store-nine.vercel.app`**) con Stripe Test Mode configurado sin exponer secretos:
- **Migración Prisma no destructiva (`20261211120000_add_payment_metadata`):** Añadidos campos `paymentProvider`, `transactionId`, `cardBrand`, `cardLast4`, `paymentFailureReason`, `receiptNumber` e índice `Order_transactionId_idx` en PostgreSQL local (`localhost:5433`) y en Supabase Cloud (`sjscprwgrxajtxnnvweo`). Nunca se guarda número completo de tarjeta ni CVV.
- **Pago en línea híbrido (Stripe Test Mode + Simulador realista):**
  - Endpoints Stripe v23: `/api/payments/stripe/create-session`, `/api/payments/stripe/webhook` (verificación HMAC `stripe-signature`) y `/api/payments/stripe/verify-session`. Variables configuradas por el alumno en Vercel (`NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, entorno de prueba `DevsTlapa` con Tarjetas, Apple Pay y Link habilitados).
  - Simulador interactivo (`OnlinePaymentGateway.tsx` + `confirm-sandbox-payment.ts`) con pestaña Tarjeta Crédito/Débito (validación Luhn/vigencia/CVV solo cliente + 3 chips: Visa aprobada `4242`, rechazada `0002` con persistencia de fallo, Mastercard 3D Secure `4444` con reto OTP `123456`) y pestaña SPEI simulado, más comprobante imprimible (`PaymentReceipt.tsx`).
- **PWA móvil (iPhone 16/17 Pro Max y Android):** Íconos PNG en `public/icons/`, `public/manifest.webmanifest` (`standalone`), `public/sw.js` (solo shell estático, sin cachear API/NextAuth/checkout ni dentro de Capacitor), `public/offline.html`, `InstallAppBanner` (`beforeinstallprompt` + guía Safari iOS), áreas seguras `env(safe-area-inset-top/bottom)` en `TopMenu` / `ShopLayout` / `MobileBottomNav` y CSP actualizada para Stripe/SW.
- **APK Android (`output/apk/TiendaRopa-android.apk`, `3,670,480` bytes):** Capacitor 6 (`com.tiendaortiz.delfistore`, compilado con `JDK 17` porque JBR OpenJDK 25 es incompatible con Gradle 8.x), `server.url` apuntando a `https://delfi-store-nine.vercel.app`, `AndroidManifest.xml` con `INTERNET` + `<queries>` (`https`, `wa.me`, `tel`, `mailto`) e íconos adaptativos `#111111`. Subido de forma privada a Google Drive (`casarezortiz@gmail.com`, carpeta `Delfi Store`, ID `1KUBduByWl4bkrC4wfm2WPrGO1K2sxtcS`, `https://drive.google.com/file/d/1KUBduByWl4bkrC4wfm2WPrGO1K2sxtcS/view?usp=drivesdk`).
- **Verificación local (`390×844` `E2E_MOBILE_PASS`) y en producción (`https://delfi-store-nine.vercel.app`):**
  - Local: `npm run lint`, `tsc --noEmit`, `npm run build` (`28` rutas, `exit 0`), pruebas reales en Edge móvil (rechazo, aprobación `•••• 4242` + recibo `DS-...`, 3D Secure `•••• 4444`, cancelación con reposición de stock, `/orders`, `/admin/orders` y entrega `DELIVERED`, PWA 200, `0` errores consola/HTTP). Capturas en `docs/evidencias/inc6/`.
  - Producción (`dpl_9qrnMviyYdXLtyaYWDC59BV2hzk3` → hotfix móvil `dpl_9BKzuQnBfFvnTJZNbgTreh4ids8g`, commit `4e16e66`, estado `READY`): `GET /api/health` → `200`, `GET /` → `200` con CSP, `GET /product/3d_large_wordmark_pullover_hoodie` → `200` con `safe-area-inset-bottom`, `GET /manifest.webmanifest` / `/sw.js` / `/offline.html` / `/icons/*` / `/imgs/delfi-placeholder.png` → `200`, `POST /api/payments/stripe/create-session` sin sesión (`401`), `POST /api/payments/stripe/webhook` sin firma (`400`).
  - **Nota operativa detectada en prueba real del alumno (iPhone 17 + Stripe):** El pago de prueba en tarjeta se acreditó en BD al retornar (`/api/payments/stripe/verify-session`), pero en `vercel get_runtime_errors` (`since: 1h`) se detectaron 2 eventos `StripeSignatureVerificationError` en `/api/payments/stripe/webhook` — revisar que `STRIPE_WEBHOOK_SECRET` en Vercel coincida exactamente con el `whsec_...` del endpoint activo en Stripe.
  - **Hotfix UI iPhone 17 / Android (`4e16e66`, `dpl_9BKzuQnBfFvnTJZNbgTreh4ids8g`):** Corregido traslape entre la barra fija inferior de producto (`AddToCart.tsx`) y `MobileBottomNav` usando `bottom-[calc(60px+env(safe-area-inset-bottom))]`, ampliado `pb-28` en `product/[slug]/page.tsx` y subido `Sidebar.tsx` a `z-40`/`z-50` con `env(safe-area-inset-top/bottom)` para librar la Dynamic Island.

### Incremento 7 (Cierre técnico 50/50 `CHEK_LISK.pdf` + Batería real de pruebas Tema VI — COMPLETADO)
El 12 de diciembre de 2026 se cubrieron los criterios restantes del instrumento oficial `CHEK_LISK.pdf` (reportes/exportación `1.9` y respaldos/recuperación `3.8`, `5.8`, `4.8`) y se ejecutó la batería empírica completa para documentar **Tema VI**:
- **Reportes administrativos y respaldo en aplicación:**
  - `src/app/api/admin/reports/orders-csv/route.ts` (nuevo): endpoint protegido (`401`/`403` RBAC admin, `no-store`) con exportación CSV UTF-8 BOM y mitigación contra inyección de fórmulas (`=`, `+`, `-`, `@`, `\t`, `\r`).
  - `src/app/api/admin/backup/route.ts` (nuevo): endpoint protegido (`401`/`403`, `no-store`) que exporta respaldo JSON integral excluyendo explícitamente `User.password`.
  - `src/app/(shop)/admin/orders/ui/OrdersReportBar.tsx` + `src/app/(shop)/admin/orders/page.tsx` + `src/app/globals.css`: tarjetas métricas en tiempo real, botones táctiles (*Exportar CSV*, *Imprimir reporte*, *Respaldo JSON*) y estilos `@media print`.
- **Respaldo y restauración PostgreSQL:** `scripts/db-backup.ps1` (`pg_dump`) y `scripts/db-restore.ps1` (`psql` + guardia anti-sobreescritura remota). Verificados generando `output/backups/delfi-store-backup-20261212-191553.sql` (`57,117` bytes, SHA-256 `5555A32...`) y restaurándolo en BD aislada `delfi_restore_test` con paridad exacta **9/9 tablas (`100%`)**.
- **Validaciones estáticas y batería real (`docs/evidencias/inc7/resultados_pruebas_inc7.json`):**
  - `npm run lint` (`0`), `npx tsc --noEmit --incremental false` (`0`), `npm run build` (`0`, `30` rutas).
  - **Caja Blanca (`19/19` PASS, `100%` ramas cubiertas):** `payment-helpers.ts` (`11/11`) y `applyOrderStatusTransition` (`8/8` con doble cancelación concurrente y reposición única de stock).
  - **Recuperación controlada ante interrupción:** Arranque `726 ms`, `SIGKILL` confirmado, recuperación `508 ms` con `100%` paridad de las `9` tablas.
  - **Caja Negra (`11/11` PASS, BN-01..BN-10 + reto XSS/SQLi/límites), Seguridad (`8/8` PASS incluyendo IDOR `403` y cabeceras HTTPS Vercel) y Usabilidad Multi-Viewport (`390×844`, `768×1024`, `1366×900`, `0` overflow y `0` traslape en PDP móvil):** capturas en `docs/evidencias/inc7/01_admin_reporte_ordenes.png` a `05_desktop_1366_admin_products.png`.
  - **Rendimiento y estrés (`580` peticiones locales + `10` en Vercel producción, `100%` exitosas / `0` errores):** Normal (`1` usuario) `/api/health` `1.72 ms` (`579.19 req/s`), `/` `60.66 ms`; Alto (`40` concurrentes) `/api/health` `27.66 ms` (`1303.92 req/s`), `/` `284.59 ms` (`139.81 req/s`); Producción Vercel `/` `245.57 ms` (`p95 280.81 ms`).
  - BD local restaurada a su conteo base exacto (`Product=69`, `Category=9`, `DeliveryZone=16`, `User=2`, `Order=5`) y puertos `3000`/`5433` cerrados limpiamente.

### Incremento 8A (Núcleo Omnicanal de Negocio Real — COMPLETADO)
El 14 de diciembre de 2026 se implementó y verificó en vivo el primer bloque de capacidades empresariales descritas en `informe_ecommerce_omnicanal_completo.md` para que **Delfi Store** opere en entorno de práctica como negocio real serio (`$0 MXN`):
- **Base de datos y backfill no destructivo (`prisma/schema.prisma`, `prisma/migrations/20261214040000_omnichannel_business_core/migration.sql`, `scripts/backfill-omnichannel.ts`):** Agregados estado `SHIPPED`, `OrderChannel` (`WEB` / `POS`), `StockMovementType`, `CouponType`, `ReturnStatus`, `ReturnResolution` y los 5 modelos nuevos `ProductVariant` (`253` SKUs y códigos de barras `75090...`), `StockMovement` (`65` saldos iniciales + movimientos en vivo), `Coupon` (`BIENVENIDO10`, `TLAPA50`, `ENVIOGRATIS`), `ReturnRequest` e `InvoiceRequest`, con `0` discrepancias entre `SUM(ProductVariant.stock)` y `Product.inStock` (`69` productos, `1,403` unidades).
- **Motor de precios, cupones y logística (`src/lib/pricing.ts`, `src/actions/coupon/coupon-actions.ts`, `place-order.ts`, `update-order-status.ts`, `cancel-own-order.ts`, `PlaceOrder.tsx`, `OrderLiveSync.tsx`, `OrderAdminActions.tsx`):** Descuento atómico por SKU/talla, envío gratis automático desde `$899 MXN`, aplicación de cupones con contador atómico de usos, generación de `deliveryPin` de 4 dígitos, estado `SHIPPED` (*En camino* con paquetería y guía) y asientos automáticos en `StockMovement` (`WEB_SALE_OUT`, `POS_SALE_OUT`, `CANCEL_RESTORE`).
- **Módulos operativos Admin (`Sidebar.tsx`):**
  - `/admin/pos` (`src/actions/pos/pos-actions.ts`, `PosTerminalClient.tsx`): Caja Mostrador conectada al mismo inventario web, lectura por SKU/código de barras con `Enter`, Corte de Caja X del día (POS/Web y por método de pago), cálculo de cambio en efectivo y ticket térmico imprimible de 80 mm (`POS-YYYYMMDD-...`).
  - `/admin/inventory` (`src/actions/inventory/inventory-actions.ts`, `InventoryKardexClient.tsx`): Control por SKU/código de barras, alertas de stock bajo (`<= 3`), ajustes (`PURCHASE_IN`, `RETURN_IN`, `ADJUSTMENT`, `SHRINKAGE`) e historial Kardex inmutable.
  - `/admin/coupons` (`CouponsManager.tsx`): CRUD operativo de cupones.
- **Verificación:** `npm run lint` (`0`), `npx tsc --noEmit --incremental false` (`0`), `npm run build` (`33` rutas, `exit 0`) y `verify_inc8a.mjs` en Edge headless sobre `next start` + PostgreSQL 17 (`5433`): venta POS descontando SKU y generando Kardex `POS_SALE_OUT`, compra web con cupón `BIENVENIDO10` + `deliveryPin`, transición `SHIPPED`, cancelación con `CANCEL_RESTORE`, RBAC cliente bloqueado en las 3 rutas admin nuevas, responsive `390×844` sin overflow, `0` errores HTTP 5xx y capturas en `docs/evidencias/inc8a/`. Conteos restaurados exactamente al estado base y puertos `3000`/`5433` cerrados.

## Siguiente incremento concreto (Plan por incrementos — Nivel Negocio Real + Cierre ISC-1205)

1. **Incremento 8B (Siguiente turno inmediato):** Completar la segunda mitad del informe omnicanal: **Portal de Autofacturación CFDI 4.0 (`/facturar` + XML descargable + Factura Global `XAXX010101000`)**, módulo de **Devoluciones y Cambios (`RMA` cliente + admin en `/orders/[id]` y `/admin/returns`)**, **Dashboard Ejecutivo `/admin`** (ventas Web vs POS, ticket promedio AOV, top productos, alertas stock bajo), **páginas legales México PROFECO / LFPDPPP (`/legal/terminos`, `/legal/privacidad`)** con enlaces desde Footer, **rate limiting en memoria** para `/api/auth` y pagos, migración SQL equivalente aplicada a **Supabase Cloud** y redespliegue en **Vercel (`https://delfi-store-nine.vercel.app`)**.
2. **Incremento 9:** Documentación oficial **Tema VI (`Act. 17, 18, 19 + CHEK_LISK.pdf 50/50, Act. 20`)** en DOCX + PDF verificado vía Word COM (cierre Moodle **19 dic 2026**).
3. **Incremento 10:** Recuperación Temas III–IV (`Act. 07–10, 12–13`) y paquete final ordenado para entrega en **USB** y **Google Drive**.

## Generación de documentos y revisión

Fuentes durables en scripts/documentos/generar_docx.py y generar_base.py. Activos en docs/recursos. El generador necesita python-docx, reportlab, pypdfium2 y Pillow. Cambiar el contenido fuente y regenerar con cuidado porque el script escribe los DOCX de revision-portada. Si están abiertos en Word, guardar una revisión nueva.

Codex utilizó el Python del runtime 26.1117.11355. El helper render_docx.py falló por ausencia de LibreOffice. Se usó Microsoft Word instalado mediante COM para exportar copias temporales a PDF y revisarlas como PNG. La Actividad 05 tiene 20 páginas y la 06 tiene 8, con portada en una sola página. La guía de relevo está en output/Continuidad_Codex_Antigravity.docx. La carpeta tmp/unidad2 conserva los archivos de revisión y las fuentes antiguas. La fuente vigente está en scripts/documentos.

Al terminar el trabajo de portada, TypeScript pasó y no se detectaron servicios escuchando en 3000, 3187, 5433 ni 55484. La ejecución en Antigravity queda lista para iniciarse al abrir el mismo proyecto y enviar el mensaje de PROMPT_RELEVO.txt.

## Cómo relevarse (Protocolo de corte seguro de tokens)

Al iniciar, leer `AGENTS.md`, este archivo (`ESTADO.md`), `BITACORA.md` y `entregables-verificacion-validacion.md`, comprobar `git status` y ejecutar un solo incremento acotado a la vez.

Al terminar cada incremento —o antes de que se agoten los tokens/cuota— es obligatorio:
1. Actualizar `ESTADO.md` con lo realmente implementado/probado y el siguiente paso exacto.
2. Agregar una nueva entrada arriba en `BITACORA.md` con archivos modificados, comandos y resultados reales, procesos activos y bloqueos.
3. Confirmar que `PROMPT_RELEVO.txt` sigue vigente y entregar al usuario un resumen breve de "Estado para relevo" para continuar en ChatGPT / Codex o Antigravity sin perder avance.
