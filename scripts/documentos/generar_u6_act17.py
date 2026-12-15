"""Generador reproducible de Actividad 17 · Caso práctico de pruebas y aceptación del cliente (30%).
Produce `output/unidad-06/Casarez_JoseLuis_U6_Act_17.docx` con portada oficial ITSM,
evidencias reales de Inc. 7, 8A, 8B, prod_live, Caja Negra, Caja Blanca, BD, Seguridad,
Rendimiento/Estrés, Usabilidad, Recuperación, Defectos DEF-001..DEF-008 y 8 preguntas de reflexión.
"""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import unidad06_common as c


def build_act17() -> Path:
    doc = c.new_document(
        title="Actividad 17 · Caso práctico de pruebas y aceptación del cliente",
        footer_label="Unidad VI · Actividad 17 (30%)",
    )
    c.add_official_cover(
        doc,
        activity_short="ACTIVIDAD 17",
        subtitle_line="Tema VI · Validación y logística de pruebas · Caso práctico de pruebas (Valor 30%)",
        doc_title_lines=("Caso Práctico de Pruebas", "y Aceptación · Delfi Store"),
    )

    # 1. Descripción del proyecto y contexto
    doc.add_heading("1. Descripción del proyecto y contexto de validación", level=1)
    doc.add_paragraph(
        "El presente caso práctico documenta la validación integral de Delfi Store (04-tienda-ropa), una "
        "plataforma de comercio electrónico omnicanal mobile-first construida para Tienda Ortiz (representada "
        "por Zoila Ortiz) en Tlapa de Comonfort, Guerrero. El sistema integra catálogo web responsivo, aplicación "
        "web progresiva (PWA) para iPhone 16/17 Pro Max, aplicación móvil instalable APK para Android (Capacitor), "
        "pagos electrónicos en modo prueba (Stripe Test Mode y Simulador 3DS/SPEI), punto de venta en mostrador "
        "(POS), inventario por SKU con Kardex inmutable, devoluciones RMA y autofacturación CFDI 4.0 Sandbox."
    )
    doc.add_paragraph(
        "Las pruebas presentadas en este expediente combinan ejecuciones automatizadas en entorno local controlado "
        "(Next.js 14 producción + PostgreSQL 17 puerto 5433) con una auditoría E2E en vivo sobre el despliegue real "
        "en la nube (Vercel Producción https://delfi-store-nine.vercel.app + Supabase Cloud PostgreSQL 17), "
        "verificando con evidencia empírica la eliminación de defectos detectados antes de la entrega final."
    )

    # 2. Ficha técnica del sistema
    doc.add_heading("2. Ficha técnica del sistema evaluado", level=1)
    c.add_table(
        doc,
        [
            ("Atributo técnico", "Especificación verificada en Delfi Store"),
            ("Nombre del sistema y cliente", "Delfi Store · Cliente académico: Tienda Ortiz (Zoila Ortiz)"),
            ("URL pública en producción", "https://delfi-store-nine.vercel.app (Despliegue Vercel READY dpl_D99sDC8ccvT5TCNg62Lgd46q5LGa)"),
            ("Stack frontend / backend", "Next.js 14.2.24 (App Router), React 18, TypeScript 5, Tailwind CSS, NextAuth.js 4 (JWT HttpOnly)"),
            ("Base de datos y ORM", "PostgreSQL 17 (Supabase Cloud con RLS en 14/14 tablas) + Prisma ORM 6.5 (14 modelos relacionales)"),
            ("Rutas compiladas e inventario", "41 rutas (páginas/API/admin) · 69 productos activos · 253 variantes SKU/barras · 9 categorías · 16 zonas"),
            ("Canales móviles verificados", "PWA iPhone 16/17 Pro Max (manifest + SW + safe-area) y APK Android Capacitor (3,670,480 bytes)"),
            ("Pasarela y módulos omnicanal", "Stripe v23 Test Mode + Simulador Luhn/3DS/SPEI, POS + Corte X, Kardex, Cupones, RMA y CFDI 4.0 XML Sandbox"),
        ],
        [2.2, 4.8],
        font_size=8.4,
    )

    # 3. Plan de pruebas
    doc.add_heading("3. Plan de pruebas ejecutado", level=1)
    c.add_bullets(
        doc,
        [
            ("Objetivos", "Comprobar al 100 % la exactitud de cálculos e inventario en servidor, la seguridad contra acceso no autorizado e inyecciones, la estabilidad en producción sin errores de consola/hidratación, la capacidad de respaldo/recuperación y el cumplimiento total de los 50 criterios de CHEK_LISK.pdf."),
            ("Alcance probado", "Autenticación/RBAC, catálogo y filtros, mapa Tlapa OSM, 4 métodos de pago (Efectivo, SPEI, Terminal, Stripe Test/Simulador), sincronización cliente-admin cada 2 s, POS mostrador, Kardex SKU, cupones, CFDI 4.0 XML, RMA, exportación CSV, respaldo JSON/SQL y compilación APK."),
            ("Exclusiones declaradas (Sandbox)", "No se procesan cargos bancarios reales ni timbrado fiscal ante un PAC autorizado del SAT; ambos operan con llaves oficiales de prueba y XML estructural v4.0 sin sello fiscal productivo."),
            ("Ambientes y herramientas", "A) Local aislado (Windows 11, Node/Next start, PostgreSQL 17 puerto 5433, Edge CDP headless, OWASP ZAP 2.17.0); B) Nube real (Vercel Serverless + Supabase Cloud us-east-1, Node/Playwright-CDP)."),
            ("Criterios de aceptación", "0 errores HTTP 5xx, 0 errores de consola o hidratación en producción, 0 discrepancias entre stock de variantes y productos, 100 % de casos críticos aprobados tras re-prueba y 100 % de criterios de seguridad bloqueando acceso indebido."),
        ],
    )

    # 4. Requerimientos funcionales y no funcionales evaluados
    doc.add_heading("4. Requerimientos funcionales y no funcionales evaluados", level=1)
    c.add_table(
        doc,
        [
            ("ID", "Requerimiento evaluado", "Categoría", "Verificación aplicada y estado"),
            ("RF-01", "Registro, login, edición de perfil/contraseña y cierre de sesión JWT", "Funcional", "Aprobado (BN-01..06, BN-10)"),
            ("RF-02", "Catálogo en 9 categorías, búsqueda, filtros de talla/precio y favoritos", "Funcional", "Aprobado (BN-08, PROD_LIVE)"),
            ("RF-03", "Captura de domicilio en Tlapa (mapa OSM, calle sin nombre y CP opcional)", "Funcional", "Aprobado (CP-004/015, E2E móvil)"),
            ("RF-04", "Checkout multi-pago e idempotente con recálculo de precios y cupón en BD", "Funcional", "Aprobado (CP-001/012, 42612===42612)"),
            ("RF-05", "Pasarela Stripe Test Mode + Simulador Luhn/rechazo/3DS/SPEI + Recibo PDF", "Funcional", "Aprobado (Stripe + Simulador DS-...)"),
            ("RF-06", "Seguimiento en vivo sin recargar (/status cada 2 s) + envío con guía y PIN", "Funcional", "Aprobado (SHIPPED->DELIVERED en vivo)"),
            ("RF-07", "Cancelación por cliente o admin con reposición única de stock (Kardex)", "Funcional", "Aprobado (WB-OS-08 doble cancelación)"),
            ("RF-08", "Terminal POS mostrador, lectura SKU/barras, ticket 80 mm y Corte X", "Funcional", "Aprobado (POS-20261214-80AF47)"),
            ("RF-09", "Inventario por SKU, Kardex inmutable, cupones y Dashboard ejecutivo", "Funcional", "Aprobado (0 discrepancias /admin/*)"),
            ("RF-10", "Autofacturación CFDI 4.0 XML, Factura Global y devoluciones RMA", "Funcional", "Aprobado (XML 4.0 + RETURN_IN)"),
            ("RF-11", "CRUD Productos (subida PNG) y Categorías con archivado seguro", "Funcional", "Aprobado (BN-07, CP-013)"),
            ("RF-12", "Reportes CSV UTF-8 BOM y Respaldo integral JSON/SQL restaurable", "Funcional", "Aprobado (BN-09, 9/9 paridad SQL)"),
            ("RNF-01", "Control de acceso RBAC, anti-IDOR, rate limiting y firma HMAC webhook", "No Funcional", "Aprobado (SEC-01..08, 429, 403, 400)"),
            ("RNF-02", "Escaneo OWASP ZAP limpio + 6 cabeceras HTTP + RLS 14/14 tablas", "No Funcional", "Aprobado (ZAP-15 + Supabase advisor)"),
            ("RNF-03", "Diseño adaptable móvil 390×844 / tablet / escritorio + PWA + APK Android", "No Funcional", "Aprobado (USAB-01..04, 0 overflow)"),
            ("RNF-04", "Rendimiento < 300 ms p95 bajo carga y recuperación controlada ante fallos", "No Funcional", "Aprobado (580 req 100%, SIGKILL 508 ms)"),
        ],
        [0.65, 3.05, 0.95, 2.35],
        font_size=8.0,
    )

    # 5. Casos de prueba diseñados y ejecutados
    doc.add_heading("5. Resumen de casos de prueba ejecutados (CP-001 a CP-026)", level=1)
    c.add_table(
        doc,
        [
            ("Casos", "Módulo / Objetivo", "Técnica", "Evidencia clave verificada"),
            ("CP-001..005", "Precios en servidor, catálogo, mapa Tlapa, checkout y 4 métodos pago", "Caja Negra / Integración", "Total manipulado rechazado; cálculo exacto en BD"),
            ("CP-006..013", "Última unidad concurrente, IDOR, sync en vivo, doble cancelación e idempotencia", "Caja Blanca / Concurrencia", "1 ganador por última unidad; 1 cancelación repone 1 vez"),
            ("CP-014..018", "Rediseño móvil, perfil/contraseña, CRUD categorías/productos y legacy-scan", "E2E / Análisis Estático", "0 errores ESLint, TS, build ni legacy-scan"),
            ("CP-019..022", "Stripe Test Mode con cupón, simulador rechazo/3DS/aprobado, PWA y APK", "E2E Producción + Móvil", "42612===42612 cents; DS-20261214-DDAD7C **** 4242"),
            ("CP-023..026", "POS + Kardex + RMA + CFDI 4.0 XML + CSV/Backup JSON/SQL + Estrés", "E2E Dual Browser + Carga", "PROD_LIVE_PASS=true; 580 req 100%; 9/9 restore SQL"),
        ],
        [0.95, 2.75, 1.35, 1.95],
        font_size=8.1,
    )

    # 6. Pruebas de Caja Negra
    doc.add_heading("6. Pruebas de Caja Negra (Entradas válidas, inválidas, límites y E2E en vivo)", level=1)
    doc.add_paragraph(
        "Se ejecutaron las 10 pruebas funcionales obligatorias (BN-01 a BN-10), el reto de entradas inválidas y "
        "maliciosas (BN-CHALLENGE) y la verificación completa sobre la URL pública de producción (PROD_LIVE_PASS: true):"
    )
    c.add_table(
        doc,
        [
            ("ID", "Prueba de Caja Negra", "Entrada / Acción", "Resultado observado", "Estado"),
            ("BN-01", "Inicio de sesión válido", "Credenciales juan@gmail.com", "Acceso concedido y sesión JWT creada", "APROBADO"),
            ("BN-02", "Inicio incorrecto", "Contraseña errónea", "Rechazo con mensaje comprensible sin fallo 500", "APROBADO"),
            ("BN-03", "Registro de usuario nuevo", "Cuenta qa-inc7-... válida", "Alta persistida y limpieza posterior sin residuos", "APROBADO"),
            ("BN-04", "Campos obligatorios vacíos", "Envío vacío en registro / calle sin ref.", "Validación bloquea envío e indica campo faltante", "APROBADO"),
            ("BN-05", "Duplicidad de usuario", "Correo ya registrado en PostgreSQL", "Rechazo controlado de correo duplicado", "APROBADO"),
            ("BN-06", "Modificación de perfil", "Actualización de nombre en /profile", "Persistido en BD y reflejado en sesión", "APROBADO"),
            ("BN-07", "Eliminación / Archivado", "Borrado categoría temporal y archivado producto", "Categoría borrada; producto con ventas archivado", "APROBADO"),
            ("BN-08", "Búsqueda y filtros", "/search?q=bolsa y /category/men", "2 y 24 enlaces correctos respectivamente", "APROBADO"),
            ("BN-09", "Reportes y respaldo admin", "CSV UTF-8 y Backup JSON en /admin/orders", "CSV 200 (6 líneas) y JSON 200 sin contraseñas", "APROBADO"),
            ("BN-10", "Cierre de sesión", "Signout NextAuth", "Cookie invalidada y rutas privadas bloqueadas", "APROBADO"),
            ("BN-CHALLENGE", "Reto límites / XSS / SQLi", "<script>, ' OR '1'='1, cantidades negativas", "Neutralizados sin ejecución ni error HTTP 500", "APROBADO"),
            ("E2E-PROD", "Flujo completo en nube", "Cupón BIENVENIDO10 + Stripe + Sim + CFDI + RMA + POS", "Recibo DS-20261214-DDAD7C, XML 4.0, POS-80AF47", "APROBADO"),
        ],
        [0.85, 1.5, 1.85, 2.0, 0.8],
        font_size=7.9,
    )

    # 7. Pruebas de Caja Blanca
    doc.add_heading("7. Pruebas de Caja Blanca (Lógica interna y cobertura de ramas)", level=1)
    doc.add_paragraph(
        "Se instrumentaron pruebas unitarias/estructurales directamente sobre las ramas de decisión críticas en "
        "src/utils/payment-helpers.ts (11 casos WB-PH-01..11) y src/actions/order/update-order-status.ts "
        "(8 casos WB-OS-01..08), logrando 19 de 19 aprobados con 100 % de cobertura de ramas (archivo "
        "docs/evidencias/inc7/resultados_pruebas_inc7.json), complementado por la revisión estructural de "
        "src/lib/pricing.ts, src/app/api/payments/stripe/create-session/route.ts y src/lib/rate-limit.ts:"
    )
    c.add_table(
        doc,
        [
            ("ID", "Función / Módulo analizado", "Ramas / Condiciones cubiertas", "Resultado observado"),
            ("WB-PH-01..06", "onlyDigits & detectCardBrand", "Visa ^4, MC ^51-55 y 2221-2720, Amex ^34/37, unknown", "6/6 PASS (100 % ramas)"),
            ("WB-PH-07..10", "isValidLuhn, formatCardNumber, formatExpiry, isExpiryValid", "Long. <13/>19, Luhn válido/inválido, Amex 4-6-5, mes 00/13/vencido", "4/4 PASS (100 % ramas)"),
            ("WB-PH-11", "formatCardBrandLabel & formatPaymentSummary", "6 ramas de marca + null + SPEI + tarjeta **** 4242", "1/1 PASS (100 % ramas)"),
            ("WB-OS-01..02", "applyOrderStatusTransition (guardias)", "orderId vacío y orden inexistente", "2/2 PASS (rechazo temprano)"),
            ("WB-OS-03..07", "applyOrderStatusTransition (máquina estados)", "PENDING->PREPARING (con/sin markPaid), rechazo PREPARING->PREPARING, DELIVERED, rechazo post-DELIVERED", "5/5 PASS (invariantes OK)"),
            ("WB-OS-08", "Doble cancelación concurrente (Promise.all)", "Condición atómica stockRestored=false en transacción Prisma", "1 aprobada, 1 rechazada, stock 9->10 exacto"),
            ("WB-PR-01", "calculateOrderPricing & create-session", "Descuento PERCENTAGE/FIXED/FREE_SHIPPING -> stripe.coupons.create", "Verificado en vivo: 42612 === 42612 centavos"),
        ],
        [0.95, 2.0, 2.35, 1.7],
        font_size=8.0,
    )

    # 8. Pruebas de Base de Datos
    doc.add_heading("8. Pruebas de Base de Datos (Integridad, concurrencia, RLS y respaldo)", level=1)
    c.add_bullets(
        doc,
        [
            ("Integridad referencial y restricciones únicas", "Las 14 tablas en Supabase Cloud y PostgreSQL local validan llaves foráneas, unicidad de User.email, Product.slug, ProductVariant.sku/barcode, InvoiceRequest.folioFiscal y la llave compuesta [userId, idempotencyKey] en Order."),
            ("Row Level Security (RLS) y paridad de inventario", "Las 14 tablas productivas tienen RLS activado en Supabase Cloud (get_advisors limpio) y 0 discrepancias entre SUM(ProductVariant.stock) y Product.inStock (69 productos = 253 variantes = 1,403 unidades)."),
            ("Respaldo SQL y restauración verificada en BD aislada", "Mediante scripts/db-backup.ps1 (pg_dump) se generó output/backups/delfi-store-backup-20261212-191553.sql (57,117 bytes, SHA-256 5555A32A4318F5B1B20EB3773980E0EEF0D5AD1F398F64FE5F111CE8A0159BB9) y se restauró en delfi_restore_test logrando paridad exacta en 9/9 tablas (100 %)."),
            ("Respaldo lógico en aplicación", "GET /api/admin/backup exporta JSON estructurado excluyendo explícitamente User.password (hasPasswordField: false)."),
        ],
    )

    # 9. Pruebas de Seguridad
    doc.add_heading("9. Pruebas de Seguridad (SEC-01..SEC-08 y OWASP ZAP 2.17.0)", level=1)
    c.add_table(
        doc,
        [
            ("ID", "Vector evaluado", "Resultado real medido", "Control que protege"),
            ("SEC-01", "Acceso sin sesión a endpoints privados", "4/4 endpoints devuelven HTTP 401", "getServerSession en APIs"),
            ("SEC-02", "Autenticación con clave incorrecta", "Login rechazado sin filtrar existencia de correo", "bcryptjs + authorize()"),
            ("SEC-03", "Escalamiento de privilegios (RBAC)", "Cliente redirigido a '/' en /admin/* y HTTP 403 en CSV/Backup", "Middleware + admin/layout.tsx + APIs"),
            ("SEC-04", "Seguridad de cookie JWT", "next-auth.session-token con HttpOnly=true y SameSite=Lax", "Configuración NextAuth"),
            ("SEC-05", "Inyección SQL / XSS en búsquedas y formularios", "Neutralizado sin ejecución ni error 500 (BN-CHALLENGE)", "Prisma parametrizado + React/XML escape"),
            ("SEC-06", "IDOR (consulta/alteración de orden ajena)", "Orden de otro usuario bloqueada con HTTP 403", "Validación order.userId === session.id"),
            ("SEC-07", "Control de errores, Rate Limit y HMAC Stripe", "429 Retry-After (rate-limit.ts), webhook sin firma 400, ruta 404", "checkRateLimit + stripe.webhooks"),
            ("SEC-08", "HTTPS, CSP y cabeceras en Vercel Producción", "HSTS, X-Frame-Options: DENY, nosniff, CSP, Referrer, sin X-Powered-By", "next.config.mjs + OWASP ZAP 2.17.0"),
        ],
        [0.7, 1.95, 2.45, 1.9],
        font_size=7.9,
    )

    # 10. Rendimiento y estrés
    doc.add_heading("10. Pruebas de Rendimiento y Estrés (580 peticiones locales + Vercel)", level=1)
    doc.add_paragraph(
        "Las mediciones ejecutadas con carga progresiva de 1, 5, 20 y 40 usuarios concurrentes registraron "
        "100 % de éxito y 0 errores (fuente: resultados_pruebas_inc7.json):"
    )
    c.add_table(
        doc,
        [
            ("Escenario / Concurrencia", "Ruta", "Peticiones", "Éxito", "Promedio", "p95", "Máximo", "Req/s"),
            ("Normal (1 usuario) · Local", "/api/health", "10", "100 %", "1.72 ms", "2.37 ms", "2.37 ms", "579.19"),
            ("Normal (1 usuario) · Local", "/", "10", "100 %", "60.66 ms", "77.60 ms", "77.60 ms", "16.48"),
            ("Normal (1 usuario) · Local", "/category/men", "10", "100 %", "66.03 ms", "78.96 ms", "78.96 ms", "15.14"),
            ("Normal (1 usuario) · Local", "/search?q=bolsa", "10", "100 %", "70.78 ms", "81.44 ms", "81.44 ms", "14.13"),
            ("Bajo (5 concurrentes) · Local", "/api/health", "50", "100 %", "4.06 ms", "4.81 ms", "5.85 ms", "1200.72"),
            ("Bajo (5 concurrentes) · Local", "/", "50", "100 %", "48.20 ms", "61.37 ms", "61.42 ms", "103.61"),
            ("Medio (20 concurrentes) · Local", "/api/health", "100", "100 %", "14.90 ms", "22.46 ms", "23.21 ms", "1248.00"),
            ("Medio (20 concurrentes) · Local", "/", "100", "100 %", "150.83 ms", "159.44 ms", "235.95 ms", "129.27"),
            ("Alto (40 concurrentes) · Local", "/api/health", "120", "100 %", "27.66 ms", "33.98 ms", "43.67 ms", "1303.92"),
            ("Alto (40 concurrentes) · Local", "/", "120", "100 %", "284.59 ms", "297.91 ms", "328.41 ms", "139.81"),
            ("Producción Vercel (1 usuario)", "/api/health", "5", "100 %", "282.40 ms", "613.24 ms", "613.24 ms", "3.54"),
            ("Producción Vercel (1 usuario)", "/", "5", "100 %", "245.57 ms", "280.81 ms", "280.81 ms", "4.07"),
        ],
        [1.75, 1.05, 0.72, 0.58, 0.72, 0.72, 0.72, 0.74],
        font_size=7.7,
    )

    # 11. Usabilidad y compatibilidad + Recuperación
    doc.add_heading("11. Usabilidad, compatibilidad multi-dispositivo y recuperación", level=1)
    c.add_bullets(
        doc,
        [
            ("Usabilidad multi-viewport (USAB-01..04)", "Verificado sin scroll horizontal ni traslapes en 390×844 (iPhone 16/17 Pro Max PWA y Android APK, scrollWidth===innerWidth=390), 768×1024 (tablet, scrollWidth 753<=768) y 1366×900 (MacBook/escritorio en /admin/orders y /admin/products)."),
            ("Recuperación ante interrupción abrupta (SIGKILL)", "El servidor arrancó en 726 ms (/api/health ok), se forzó caída SIGKILL confirmada y se levantó de nuevo en 508 ms manteniendo 100 % de paridad en todas las tablas (Category=9, DeliveryZone=16, Order=5, Product=69, ProductImage=125)."),
            ("Resiliencia PWA y reintento de pagos", "El Service Worker sirve /offline.html sin cachear APIs ni checkout; ante un rechazo de tarjeta en Stripe/Simulador se conserva la orden pendiente con el motivo y el usuario reintenta con otro método sin perder su carrito ni inventario."),
        ],
    )

    # 12. Evidencias visuales reales
    doc.add_page_break()
    doc.add_heading("12. Evidencias visuales de ejecución real y en producción", level=1)
    c.add_figure(
        doc,
        "Figura 12.1 · Producción móvil (390×844): Checkout, pago aprobado (**** 4242, recibo DS-20261214-DDAD7C) y CFDI 4.0 XML.",
        c.make_strip([
            "docs/evidencias/prod_live/01_mobile_order_checkout.png",
            "docs/evidencias/prod_live/02_mobile_receipt_paid.png",
            "docs/evidencias/prod_live/03_mobile_cfdi40.png",
        ]),
        width_in=6.7,
    )
    c.add_figure(
        doc,
        "Figura 12.2 · Producción Escritorio Admin: Dashboard Ejecutivo con KPIs financieros y Terminal POS con ticket térmico 80 mm.",
        c.make_strip([
            "docs/evidencias/prod_live/04_desktop_admin_dashboard.png",
            "docs/evidencias/prod_live/05_desktop_admin_pos_ticket.png",
        ], target_height=460),
        width_in=6.7,
    )
    doc.add_page_break()
    c.add_figure(
        doc,
        "Figura 12.3 · Inventario Kardex por SKU, Cupones de descuento y Reporte Administrativo con Exportación CSV/Respaldo.",
        c.make_strip([
            "docs/evidencias/inc8a/02_admin_inventory_kardex.png",
            "docs/evidencias/inc8a/03_admin_coupons.png",
            "docs/evidencias/inc7/01_admin_reporte_ordenes.png",
        ], target_height=420),
        width_in=6.8,
    )
    c.add_figure(
        doc,
        "Figura 12.4 · Validación OWASP ZAP 2.17.0 post-hardening y comparativa de cabeceras de seguridad activas.",
        c.make_strip([
            "docs/evidencias/act15/06_zap_scan_after.png",
            "docs/evidencias/act15/07_headers_comparison.png",
        ], target_height=430),
        width_in=6.6,
    )

    # 13. Reporte de defectos reales detectados y corregidos
    doc.add_heading("13. Registro real de defectos detectados y cerrados (DEF-001 a DEF-008)", level=1)
    c.add_table(
        doc,
        [
            ("ID", "Defecto real detectado", "Severidad", "Causa raíz y corrección aplicada", "Estado"),
            ("DEF-001", "Descuento de cupón omitido al crear Stripe Checkout Session", "Alta", "Commit 61d5cce: se añadió stripe.coupons.create(amount_off) logrando paridad exacta 42612===42612.", "Cerrado"),
            ("DEF-002", "Hydration mismatch (#425/#418) por fechas UTC en Vercel vs CST México", "Alta", "Commit 74b389e: helper determinista formatDateTimeMX con timeZone America/Mexico_City.", "Cerrado"),
            ("DEF-003", "10 errores de hidratación en /admin/orders por timestamp en cliente", "Media", "Commit d844ffd: cálculo de generatedAt movido al Server Component admin/orders/page.tsx.", "Cerrado"),
            ("DEF-004", "Barra fija 'Agregar al carrito' tapada por menú móvil en iPhone 17", "Alta", "Commit 4e16e66: offset bottom-[calc(60px+env(safe-area-inset-bottom))] y z-index en Sidebar.", "Cerrado"),
            ("DEF-005", "Recorte agresivo en galería PDP (h-[900px] y object-cover)", "Media", "Inc. 5A: reemplazo por aspect-[4/5] y object-contain para mostrar prenda completa.", "Cerrado"),
            ("DEF-006", "Ausencia de cabeceras HTTP de seguridad y alertas en OWASP ZAP", "Alta", "Act. 15: configuración de CSP, X-Frame-Options DENY, nosniff, HSTS y Permissions-Policy.", "Cerrado"),
            ("DEF-007", "Error StripeSignatureVerificationError al recibir webhooks", "Media", "Inc. 6: verificación y sincronización del STRIPE_WEBHOOK_SECRET activo en Vercel.", "Cerrado"),
            ("DEF-008", "Fallo al compilar APK con Gradle 8.x bajo JBR OpenJDK 25", "Media", "Inc. 6: compilación configurada con JDK 17 generando TiendaRopa-android.apk (3.67 MB).", "Cerrado"),
        ],
        [0.7, 1.85, 0.72, 2.98, 0.75],
        font_size=7.9,
    )

    # 14. Matriz de resultados, Dictamen final y Conclusiones
    doc.add_heading("14. Matriz consolidada de resultados y dictamen final", level=1)
    c.add_table(
        doc,
        [
            ("Categoría de verificación", "Ejecutadas", "Aprobadas", "% Aprobación", "Observación final"),
            ("Caja Negra y E2E en Producción (BN + PROD_LIVE)", "12 bloques", "12", "100 %", "0 HTTP 5xx; 0 errores de consola o página"),
            ("Caja Blanca (ramas payment-helpers + transición órdenes)", "19 casos", "19", "100 %", "100 % cobertura de ramas críticas verificada"),
            ("Base de datos, RLS, Concurrencia y Respaldo/Restore", "5 suites", "5", "100 %", "Paridad 9/9 tablas SQL; 0 stock_mismatches; 14/14 RLS"),
            ("Seguridad (SEC-01..08, OWASP ZAP, Rate Limit)", "9 controles", "9", "100 %", "RBAC 403, IDOR 403, HMAC 400, Rate Limit 429"),
            ("Rendimiento y Estrés (Local 40 conc. + Producción)", "590 reqs", "590", "100 %", "p95 <= 297.91 ms local y <= 613.24 ms en Vercel"),
            ("Usabilidad multi-pantalla y Recuperación SIGKILL", "7 checks", "7", "100 %", "0 overflow en 390/768/1366; arranque recuperación 508 ms"),
            ("Defectos reales detectados (DEF-001..DEF-008)", "8 defectos", "8 cerrados", "100 %", "Todos re-verificados en producción"),
        ],
        [2.35, 0.9, 0.9, 0.95, 1.9],
        font_size=8.0,
    )

    c.add_callout(
        doc,
        "DICTAMEN FINAL DE ACEPTACIÓN TÉCNICA:",
        "APROBADO AL 100 % EN ENTORNO DE PRODUCCIÓN ACADÉMICA Y PRUEBAS REALES. Delfi Store cumple de manera integral "
        "con los requisitos funcionales y no funcionales acordados para Tienda Ortiz, alcanzando 0 errores críticos abiertos "
        "y cobertura completa de los 50 criterios de CHEK_LISK.pdf. Queda apto para presentación presencial y cierre formal.",
        fill="ECFDF5",
        border="15803D",
    )

    doc.add_heading("15. Conclusiones y recomendaciones", level=1)
    c.add_bullets(
        doc,
        [
            ("Conclusión técnica", "Trasladar reglas críticas (precios, cupones, stock por SKU e idempotencia) a transacciones del servidor eliminó la posibilidad de alteración desde el navegador y garantizó integridad física y financiera entre el canal Web y el mostrador POS."),
            ("Recomendación para operación comercial real", "Cuando Tienda Ortiz decida cobrar dinero real y emitir comprobantes con validez fiscal ante el SAT, bastará sustituir las llaves de Stripe Test Mode por llaves Live y conectar un PAC autorizado para timbrar el XML CFDI 4.0 ya estructurado."),
        ],
    )

    # 16. 8 Preguntas de análisis y reflexión
    doc.add_page_break()
    doc.add_heading("16. Preguntas de análisis y reflexión (8 reactivos)", level=1)
    c.add_numbered(
        doc,
        [
            ("¿Por qué fue indispensable combinar pruebas en entorno local con pruebas reales sobre Vercel Producción?", "Porque fallos reales como la diferencia de zona horaria entre SSR en UTC (Vercel) y el navegador en México (DEF-002/003) o la firma HMAC del webhook de Stripe solo se manifiestan en la infraestructura distribuida de producción y no siempre en localhost."),
            ("¿Qué diferencia práctica aportó el análisis de Caja Blanca frente al de Caja Negra en los pagos y cancelaciones?", "Mientras Caja Negra validó la experiencia del comprador (rechazo y aprobación), Caja Blanca comprobó las ramas internas de Luhn, vigencias límite y el bloqueo atómico ante doble cancelación concurrente para impedir que el stock se duplicara."),
            ("¿Cómo protege la arquitectura actual los datos financieros y personales del comprador?", "La aplicación nunca almacena números completos de tarjeta ni códigos CVV; solo conserva marca y últimos 4 dígitos en PostgreSQL, cifra contraseñas con bcryptjs, aísla sesiones en cookies HttpOnly y exige RBAC/propiedad en servidor."),
            ("¿Qué riesgo operativo existía antes de implementar transacciones ACID y ProductVariant por talla?", "Dos clientes compitiendo por la última pieza podían generar sobreventa o descontar de un inventario global sin distinguir talla/SKU. Ahora updateMany condicional + StockMovement aseguran trazabilidad unitaria."),
            ("¿Por qué la estrategia de respaldos combinó pg_dump/psql con un endpoint JSON administrativo?", "El administrador comercial puede descargar un respaldo ligero en JSON directamente desde el navegador sin tocar consola, mientras que el equipo técnico cuenta con volcados SQL reproducibles verificados con hash SHA-256 y prueba de restauración 9/9 tablas."),
            ("¿Qué demostró la prueba de recuperación controlada tras interrupción abrupta (SIGKILL)?", "Que PostgreSQL mantiene la atomicidad de las transacciones confirmadas: tras detener abruptamente el proceso Node y reiniciar en 508 ms, el conteo exacto de órdenes, productos e inventario permaneció intacto."),
            ("¿Qué lecciones dejó la adaptación mobile-first para iPhone 17 Pro Max y Android APK?", "Diseñar primero para 390 px, respetar safe-area-inset-top/bottom por la Dynamic Island y evitar altos fijos (h-[900px]) resultó tan crítico como la lógica de negocio para que el botón de compra nunca quede oculto."),
            ("¿Cuál es la frontera clara entre el entorno académico actual y una operación fiscal/bancaria comercial?", "El software y sus flujos están 100 % verificados, pero el cobro Stripe permanece en Test Mode y el CFDI 4.0 en Sandbox educativo; dar el salto comercial únicamente requiere credenciales productivas, contrato con un PAC y validación operativa con el negocio."),
        ],
    )

    doc.add_heading("17. Aceptación del cliente y validación docente", level=1)
    c.add_signature_block(
        doc,
        [
            ("Responsable de Pruebas / Alumno", c.COMMON_META["alumno"], f"Matrícula {c.COMMON_META['control']} · {c.COMMON_META['grupo']}"),
            ("Cliente / Representante", c.COMMON_META["representante"], c.COMMON_META["cliente"]),
            ("Docente Evaluador", c.COMMON_META["docente"], "ITSM · ISC-1205 Verificación y Validación"),
        ],
    )

    out_path = c.OUT_DIR / "Casarez_JoseLuis_U6_Act_17.docx"
    doc.save(out_path)
    return out_path


if __name__ == "__main__":
    p = build_act17()
    print("ACT17_OK:", p)
