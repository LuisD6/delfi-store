# Bitácora entre herramientas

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
