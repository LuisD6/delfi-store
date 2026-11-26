# Estado compartido de Delfi Store

Actualizado el 26 de noviembre de 2026 por Antigravity tras completar el **Incremento 4 · Fase A** (higiene Git, `/api/health`, configuración cloud en `package.json`/`.env.template`/`docs/despliegue-produccion.md` y commit local limpio; relevo previo de Codex del 20 de noviembre de 2026). Este registro permite continuar desde Antigravity o relevar a ChatGPT / Codex sin perder avance. El chat completo se conserva en cada aplicación por separado.

## Catálogo para la presentación

El alumno solicitó retirar la demo. Al comprobar su estado, Sites aún devolvía una URL activa. El conector de este chat no ofrecía la acción de despublicar y el navegador integrado no estaba disponible. Queda pendiente retirarla desde el panel de Sites.

Sites confirmó la publicación privada de la [demostración académica](https://delfi-store-demo-academica.exuberantjackrabbit4.chatgpt.site). Se abre con la misma cuenta de ChatGPT del propietario desde la laptop. La vista estática usa 52 productos del seed y sus imágenes, con categorías, búsqueda, paginación y fichas. El propósito es mostrar el catálogo en clase. El checkout, las cuentas y la administración requieren el proyecto Next.js y su base de datos.

El checkout separado para la publicación está en `tmp/delfi-demo-academica`. Su manifiesto registra el ID de Sites. Reutilizarlo para actualizaciones. Se comprobaron la sintaxis de JavaScript, las imágenes y la lógica del catálogo en Node. Sites confirmó el despliegue. Queda pendiente probar el acceso desde la laptop y continuar con el ciclo de compra de la aplicación completa cuando corresponda.

## Objetivo actual

Prioridad #1 confirmada por el alumno el 26 de noviembre de 2026: terminar la aplicación full-stack **Delfi Store (`04-tienda-ropa`)** 100% funcional en celular (responsive) y computadora, desplegarla en línea para revisión del docente MTI. Raúl Cruz Romero y producir la documentación/evidencias requeridas en DOCX editable con portada oficial (priorizando **Actividad 16** y atendiendo después las recuperaciones de Unidad II, III y IV que confirme el docente). Cliente: Tienda Ortiz, representada por Zoila Ortiz. Alumno: José Luis Casarez Ortiz, S22120015, noveno semestre A.

## Estado verificado en Moodle (25 de noviembre de 2026)

- **Calificadas:** Act. 01 (`8.00/10`), Act. 02 (`10.00/20`), Act. 03 (`10.00/20`), Evaluación Tema II (`30.00/30`).
- **Enviadas sin calificar:** Act. 04, Act. 11, Act. 14.
- **En borrador sin enviar en Moodle:** Act. 15 (`Casarez_JoseLuis_U5_Act_15.pdf`, subido el 13 nov sin confirmar envío).
- **Listas en local sin subir:** Act. 05 y Act. 06 en `output/unidad-02/revision-portada/`.
- **Abiertas a tiempo:** Evaluación IV (cierra **27 nov 2026, 23:59**, sin instrucciones visibles en Moodle) y Evaluación V (cierra **5 dic 2026, 23:59**).
- **Retrasadas sin intento:** Act. 07, 08, 09, Evaluación III, Act. 10, 12, 13 y **Act. 16** (venció **20 nov 2026**, prioridad principal de este proyecto).
- **Sección oculta:** Tema VI (Validación y logística de pruebas) aún no está disponible.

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

## Siguiente incremento concreto (Plan por incrementos — Opción 1)

1. **Incremento 1 (Entorno):** **COMPLETADO el 26 de noviembre de 2026**.
2. **Incremento 2 (Funcionalidad operativa y modernización):** **COMPLETADO el 26 de noviembre de 2026**.
3. **Incremento 3 (Pruebas E2E y responsive):** **COMPLETADO el 26 de noviembre de 2026**.
4. **Incremento 4 (GitHub y despliegue en línea):** **Fase A COMPLETADA el 26 de noviembre de 2026** (repositorio limpio con commit en `main`, `/api/health` y configuración cloud verificados; **Fase B pendiente de enlace remoto GitHub/Vercel + PostgreSQL gestionado del usuario**).
5. **Incremento 5 (Siguiente paso ejecutable sin bloqueos — Entregables DOCX/PDF):** Generar/actualizar documentos con portada oficial (`scripts/documentos/`), empezando por **Actividad 16 (Proyecto, 40%)** y luego las recuperaciones de U2 (revisión de Act. 05/06 + cotejo de Act. 04), U3 (Act. 07, 08 y 09 con entrevista a Zoila Ortiz) y U4 conforme confirme el alumno.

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
