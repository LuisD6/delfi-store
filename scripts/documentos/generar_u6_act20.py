"""Generador reproducible de Actividad 20 · Documentación Final del Proyecto (18 secciones, 30%).
Produce `output/unidad-06/Casarez_JoseLuis_U6_Act_20.docx` respetando exactamente las 18 secciones
solicitadas en Moodle: Portada, Introducción, Índice (con páginas reales cuadradas en 2.ª pasada),
Planteamiento, Objetivos, Justificación, 6 Diagramas (Casos de Uso, ER, Relacional, Estado,
Colaboración y Secuencia), Cronograma, Costos, Pantallas y Código real, Manual Técnico y Manual de Usuario.
"""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import unidad06_common as c

SECTION_HEADINGS = [
    "1. Portada",
    "2. Introducción",
    "3. Índice de contenido",
    "4. Planteamiento del problema",
    "5. Objetivo general",
    "6. Objetivos específicos",
    "7. Justificación",
    "8. Diagrama de caso de uso",
    "9. Diagrama entidad-relación",
    "10. Diagrama relacional",
    "11. Diagrama de estado",
    "12. Diagrama de colaboración",
    "13. Diagrama de secuencia",
    "14. Cronograma de actividades",
    "15. Costo del software",
    "16. Pantallas y código del proyecto",
    "17. Manual Técnico",
    "18. Manual de Usuario",
]


def _read_snippet(rel_path: str, start_line: int, end_line: int) -> str:
    lines = (c.ROOT / rel_path).read_text(encoding="utf-8").splitlines()
    selected = lines[start_line - 1 : end_line]
    return "\n".join(f"{start_line + i:>3}: {ln}" for i, ln in enumerate(selected))


def build_act20(page_map: dict[str, int] | None = None) -> Path:
    doc = c.new_document(
        title="Actividad 20 · Documentación Integral del Proyecto Delfi Store (18 secciones)",
        footer_label="Unidad VI · Actividad 20 (30%)",
    )

    # 1. Portada
    c.add_official_cover(
        doc,
        activity_short="ACTIVIDAD 20",
        subtitle_line="Tema VI · Documentación Final del Proyecto (18 secciones · Valor 30%)",
        doc_title_lines=("Documentación Final", "del Proyecto · Delfi Store"),
    )

    # 3. Índice de contenido al inicio para referencia ejecutiva (y 2. Introducción enseguida)
    # Respetamos estrictamente el orden Moodle 1..18:
    # 1. Portada -> 2. Introducción -> 3. Índice -> 4. Planteamiento... -> 18. Manual de Usuario

    # 2. Introducción
    doc.add_heading("2. Introducción", level=1)
    doc.add_paragraph(
        "El presente documento concentra la documentación definitiva del sistema Delfi Store (04-tienda-ropa), "
        "desarrollado y validado dentro de la asignatura Verificación y Validación del Software (ISC-1205) en el "
        "Instituto Tecnológico Superior de la Montaña (ITSM). El proyecto atiende las necesidades reales de venta "
        "de ropa, calzado, accesorios, bolsas, cinturones y cosméticos de Tienda Ortiz en Tlapa de Comonfort, Guerrero."
    )
    doc.add_paragraph(
        "La plataforma integra en una sola arquitectura web y móvil tres canales operativos: (1) tienda electrónica "
        "responsiva con diseño minimalista estilo boutique y PWA para iPhone 16/17 Pro Max; (2) aplicación Android "
        "instalable (APK Capacitor); y (3) panel administrativo omnicanal conectado en tiempo real que incluye Terminal "
        "Punto de Venta (POS), inventario por SKU con Kardex, cupones de descuento, devoluciones RMA y autofacturación "
        "CFDI 4.0 en modo Sandbox. Todas las secciones siguientes reflejan fielmente el sistema verificado en vivo."
    )

    # 3. Índice de contenido
    doc.add_heading("3. Índice de contenido (18 secciones)", level=1)
    pm = page_map or {}
    idx_rows = [("Sección oficial (orden Moodle)", "Página")]
    for title in SECTION_HEADINGS:
        if title == "1. Portada":
            pg = "1"
        elif title == "2. Introducción":
            pg = str(pm.get(title, 2))
        elif title == "3. Índice de contenido":
            pg = str(pm.get(title, 2))
        else:
            pg = str(pm.get(title, "—"))
        idx_rows.append((title, pg))
    c.add_table(doc, idx_rows, [5.85, 1.15], header=True, font_size=8.8)

    doc.add_page_break()

    # 4. Planteamiento del problema
    doc.add_heading("4. Planteamiento del problema", level=1)
    doc.add_paragraph(
        "Tienda Ortiz (representada por Zoila Ortiz en Tlapa de Comonfort, Guerrero) gestionaba pedidos por "
        "mensajes informales sin control estructurado de existencias por talla, sin seguimiento automático para el "
        "comprador, sin soporte para domicilios con calles sin nombre oficial o código postal opcional y sin vínculo "
        "entre las ventas presenciales de mostrador y los pedidos recibidos por internet."
    )
    doc.add_paragraph(
        "Adicionalmente, una tienda en línea sin validación estricta en servidor queda expuesta a manipulación de "
        "precios desde el navegador, sobreventa por compras simultáneas de la última pieza, accesos indebidos entre "
        "cuentas (IDOR) y pérdida de trazabilidad financiera. Era indispensable construir, endurecer y verificar una "
        "solución segura, adaptable a dispositivos móviles reales (iOS y Android) y preparada para operar en pruebas "
        "reales de pago electrónico con inversión inicial nula en licencias."
    )

    # 5. Objetivo general
    doc.add_heading("5. Objetivo general", level=1)
    doc.add_paragraph(
        "Desarrollar, desplegar en la nube, verificar y validar una plataforma de comercio electrónico omnicanal "
        "mobile-first para Tienda Ortiz en Tlapa de Comonfort, Guerrero, que integre ventas Web/PWA/APK, terminal "
        "POS en mostrador, control atómico de inventario por SKU, pagos locales y electrónicos en modo prueba "
        "(Stripe Test Mode y Simulador 3DS), seguimiento en tiempo real y seguridad verificada mediante pruebas "
        "integrales y auditoría OWASP ZAP."
    )

    # 6. Objetivos específicos
    doc.add_heading("6. Objetivos específicos", level=1)
    c.add_bullets(
        doc,
        [
            ("Experiencia móvil impecable", "Entregar interfaz limpia y veloz en 390×844 (PWA para iPhone 16/17 Pro Max con safe-area y APK Android con Capacitor), garantizando cero desbordes y navegación táctil."),
            ("Geolocalización y pagos adaptados a Tlapa", "Implementar mapa interactivo gratuito (Leaflet/OpenStreetMap), 16 zonas locales, soporte para 'Mi calle no tiene nombre' y C.P. opcional, más efectivo, SPEI, terminal al recibir y pasarela en línea."),
            ("Integridad transaccional e inventario omnicanal", "Unificar tienda web y POS bajo ProductVariant (SKU/barras) y Kardex StockMovement, con cupones, PIN de entrega, devoluciones RMA y autofacturación CFDI 4.0 XML."),
            ("Verificación y validación integral", "Ejecutar pruebas de Caja Negra, Caja Blanca (100 % ramas críticas), Base de Datos (RLS y respaldo/restauración), Seguridad (RBAC/IDOR/ZAP), Estrés y cumplimiento 50/50 de CHEK_LISK.pdf."),
        ],
    )

    # 7. Justificación
    doc.add_heading("7. Justificación", level=1)
    doc.add_paragraph(
        "Digitalizar comercios locales en regiones como la Montaña de Guerrero exige eliminar barreras económicas "
        "y técnicas: iniciar con infraestructura de $0 MXN mensuales (Vercel Hobby, Supabase Cloud, OpenStreetMap, "
        "enlaces directos de WhatsApp) vuelve viable el proyecto para una microempresa sin descuidar estándares "
        "profesionales de ingeniería. En el ámbito académico de ISC-1205, la plataforma permite demostrar en vivo "
        "propiedades críticas de calidad de software: transacciones ACID, idempotencia, control de roles y defensa "
        "contra vulnerabilidades web reales."
    )

    # 8. Diagrama de caso de uso
    doc.add_page_break()
    doc.add_heading("8. Diagrama de caso de uso", level=1)
    doc.add_paragraph(
        "Participan tres actores principales: Cliente (Web/PWA/APK), Administrador Tienda Ortiz y los servicios "
        "externos de prueba (Stripe Test API y estructura SAT CFDI 4.0 Sandbox), interactuando sobre 12 casos de uso:"
    )
    c.add_figure(
        doc,
        "Figura 8.1 · Diagrama de Casos de Uso actualizado del sistema omnicanal Delfi Store (CU-01 a CU-12).",
        c.render_diagram_png("use_case"),
        width_in=6.5,
        max_height_in=4.35,
    )
    c.add_table(
        doc,
        [
            ("Casos", "Actor principal", "Descripción operativa verificada"),
            ("CU-01 a CU-03", "Cliente", "Explorar 9 categorías/filtros/favoritos, gestionar perfil y ubicar domicilio en mapa de Tlapa."),
            ("CU-04 a CU-07", "Cliente / Pasarela", "Confirmar orden con cupón, pagar en Stripe Test/Simulador 3DS, seguir Sync cada 2s, facturar XML 4.0 y solicitar RMA."),
            ("CU-08 a CU-12", "Admin Tienda Ortiz", "Operar Terminal POS (Corte X), gestionar Kardex SKU y cupones, despachar con PIN, CRUD productos y exportar CSV/Backup."),
        ],
        [1.15, 1.5, 4.35],
        font_size=8.1,
    )

    # 9. Diagrama entidad-relación
    doc.add_page_break()
    doc.add_heading("9. Diagrama entidad-relación", level=1)
    doc.add_paragraph(
        "El modelo conceptual se compone de 14 entidades que cubren catálogo, variantes físicas, auditoría de "
        "movimientos de almacén, usuarios, zonas de reparto, órdenes multicanal, cupones, devoluciones y facturas."
    )
    c.add_figure(
        doc,
        "Figura 9.1 · Diagrama Entidad-Relación de las 14 entidades vigentes en Delfi Store.",
        c.render_diagram_png("er"),
        width_in=6.8,
        max_height_in=4.65,
    )

    # 10. Diagrama relacional
    doc.add_page_break()
    doc.add_heading("10. Diagrama relacional", level=1)
    doc.add_paragraph(
        "El esquema físico en PostgreSQL 17 (prisma/schema.prisma) define llaves primarias UUID/Serial, llaves "
        "foráneas referenciales, restricciones únicas (email, slug, sku, barcode, folioFiscal y par [userId, idempotencyKey]) "
        "y Row Level Security (RLS) habilitado en el 100 % de las tablas."
    )
    c.add_figure(
        doc,
        "Figura 10.1 · Modelo Relacional físico de 14 tablas en PostgreSQL 17 / Supabase Cloud.",
        c.render_diagram_png("relational"),
        width_in=6.8,
        max_height_in=4.65,
    )

    # 11. Diagrama de estado
    doc.add_page_break()
    doc.add_heading("11. Diagrama de estado", level=1)
    doc.add_paragraph(
        "Cada pedido sigue una máquina de estados estricta validada en servidor (applyOrderStatusTransition), "
        "sincronizada hacia el cliente mediante polling cada 2 segundos y extendida con el ciclo posventa RMA:"
    )
    c.add_figure(
        doc,
        "Figura 11.1 · Máquina de Estados del Pedido, Sincronización en Vivo y Subflujo Posventa (RMA).",
        c.render_diagram_png("state"),
        width_in=6.6,
        max_height_in=4.4,
    )

    # 12. Diagrama de colaboración
    doc.add_page_break()
    doc.add_heading("12. Diagrama de colaboración", level=1)
    doc.add_paragraph(
        "El Diagrama de Colaboración (Comunicación UML) muestra la organización estructural de objetos y mensajes "
        "numerados (1.1 a 7.1) durante el flujo completo de compra electrónica, cobro, sincronización y despacho:"
    )
    c.add_figure(
        doc,
        "Figura 12.1 · Diagrama de Colaboración UML del proceso omnicanal de compra, pago y despacho.",
        c.render_diagram_png("collaboration"),
        width_in=6.8,
        max_height_in=4.55,
    )
    c.add_table(
        doc,
        [
            ("Mensaje", "Interacción representada", "Garantía verificada"),
            ("1.1 – 1.3", "Cliente -> Checkout UI -> placeOrder() -> PostgreSQL", "Cálculo de cupón en centavos e idempotencyKey + descuento de SKU."),
            ("2.1 – 3.1", "PostgreSQL <-> Stripe Test / Simulador -> OrderLiveSync", "Verificación HMAC de webhook / verify-session; marca PREPARING."),
            ("4.1 – 7.1", "Admin Panel -> PostgreSQL -> OrderLiveSync -> Cliente", "Transición a SHIPPED (PIN 4 dígitos) -> DELIVERED y CFDI XML."),
        ],
        [0.95, 2.95, 3.1],
        font_size=8.1,
    )

    # 13. Diagrama de secuencia
    doc.add_page_break()
    doc.add_heading("13. Diagrama de secuencia", level=1)
    doc.add_paragraph(
        "El Diagrama de Secuencia detalla el orden temporal de llamadas entre los cinco participantes clave, "
        "incluyendo la bifurcación alt [Pago Aprobado / Rechazado] y el ciclo loop de actualización automática:"
    )
    c.add_figure(
        doc,
        "Figura 13.1 · Diagrama de Secuencia UML completo (compra, alt pago, loop live-sync, despacho y CFDI 4.0).",
        c.render_diagram_png("sequence"),
        width_in=6.8,
        max_height_in=4.65,
    )

    # 14. Cronograma de actividades
    doc.add_page_break()
    doc.add_heading("14. Cronograma de actividades", level=1)
    c.add_table(
        doc,
        [
            ("Fase / Incremento", "Actividades principales completadas", "Periodo", "Estado"),
            ("Unidad II · Plan y Modelado", "Plan maestro de pruebas (Act. 05), casos CP-001..014 y expediente inicial (Act. 06)", "Sep – Nov 2026", "Completado"),
            ("Act. 15 · Seguridad OWASP ZAP", "Auditoría dinámica ZAP 2.17.0, hardening de cabeceras HTTP y pruebas de regresión", "13 nov 2026", "Completado"),
            ("Incrementos 1–5 (MVP Local)", "Limpieza estática, rediseño SHEIN mobile-first, 69 productos, mapa Tlapa, 4 pagos y Act. 16", "26 nov 2026", "Completado"),
            ("Inc. 4B · Publicación Nube", "Migración a Supabase Cloud (RLS) + Vercel Producción + Vercel Blob (125 imágenes)", "26 nov 2026", "Completado"),
            ("Inc. 6 · Stripe, PWA y APK", "Pasarela Stripe Test + Simulador 3DS/SPEI, PWA iOS/Android y APK Capacitor (3.67 MB)", "11 dic 2026", "Completado"),
            ("Inc. 7 · Batería Tema VI", "Reportes CSV/Backup JSON, pg_dump/psql 9/9, Caja Blanca 19/19 y Estrés 580 reqs", "12 dic 2026", "Completado"),
            ("Inc. 8A–8B · Omnicanal y Prod", "POS/Corte X, Kardex 253 SKUs, Cupones, RMA, CFDI 4.0, Dashboard y E2E en vivo (3 fixes)", "14 dic 2026", "Completado"),
            ("Inc. 9 · Cierre Tema VI", "Kit presencial 50/50, Act. 17, 18, 19 y 20 en DOCX/PDF y entrega ante docente", "15 dic 2026", "Completado"),
        ],
        [1.65, 3.25, 1.1, 1.0],
        font_size=8.0,
    )

    # 15. Costo del software
    doc.add_heading("15. Costo del software", level=1)
    doc.add_heading("15.1 Costo mensual de infraestructura en operación académica / arranque ($0 MXN)", level=2)
    c.add_table(
        doc,
        [
            ("Servicio / Recurso", "Tecnología elegida", "Costo mensual", "Justificación financiera"),
            ("Alojamiento App Next.js y PWA", "Vercel Hobby Plan", "$0.00 MXN", "Despliegue serverless, SSL y CDN incluidos sin cargo."),
            ("Base de datos PostgreSQL", "Supabase Free Plan", "$0.00 MXN", "14 tablas, RLS activo y almacenamiento inicial gratuito."),
            ("Imágenes del catálogo", "Vercel Blob Storage", "$0.00 MXN", "125 activos multimedia servidos con HTTP 200."),
            ("Mapas y geolocalización", "Leaflet + OpenStreetMap + Nominatim", "$0.00 MXN", "Elimina facturación por carga frente a Google Maps API."),
            ("Mensajería de respaldo", "WhatsApp URL (wa.me/522227584482)", "$0.00 MXN", "Cero comisiones de API por conversación."),
            ("Aplicación móvil Android", "Capacitor 6 (APK directo)", "$0.00 MXN", "Instalación directa sin cuota inicial de Play Store."),
        ],
        [1.75, 1.9, 1.05, 2.3],
        font_size=8.0,
    )

    doc.add_heading("15.2 Estimación de valor comercial del desarrollo y escalamiento futuro", level=2)
    c.add_table(
        doc,
        [
            ("Concepto estimado (referencia mercado)", "Esfuerzo / Alcance", "Costo estimado (MXN)", "Notas"),
            ("Desarrollo full-stack omnicanal + APK + PWA", "220 horas de ingeniería", "$48,400.00 MXN", "Referencia académica ($220/h); desarrollado a $0 por alumno."),
            ("Aseguramiento QA, seguridad OWASP y docs", "40 horas de verificación", "$8,800.00 MXN", "Incluye batería automatizada y manuales."),
            ("Comisión pasarela al pasar a cobro real", "Stripe México Live", "3.6 % + $3.00 + IVA", "Solo aplica por transacción cobrada en modo comercial real."),
        ],
        [2.3, 1.45, 1.35, 1.9],
        font_size=8.0,
    )

    # 16. Pantallas y código del proyecto
    doc.add_page_break()
    doc.add_heading("16. Pantallas y código del proyecto", level=1)
    c.add_figure(
        doc,
        "Figura 16.1 · Vistas reales en producción: Checkout móvil, Recibo pagado, Dashboard Ejecutivo y Terminal POS.",
        c.make_strip([
            "docs/evidencias/prod_live/02_mobile_receipt_paid.png",
            "docs/evidencias/prod_live/04_desktop_admin_dashboard.png",
            "docs/evidencias/prod_live/05_desktop_admin_pos_ticket.png",
        ], target_height=430),
        width_in=6.8,
    )

    c.add_code_box(
        doc,
        "Fragmento 16.1 · Cálculo autoritativo de totales y cupones en centavos (src/lib/pricing.ts)",
        _read_snippet("src/lib/pricing.ts", 35, 76),
    )
    c.add_code_box(
        doc,
        "Fragmento 16.2 · Creación de Checkout Session en Stripe con validación de rol, dueño y cupón (create-session/route.ts)",
        _read_snippet("src/app/api/payments/stripe/create-session/route.ts", 11, 56),
    )
    c.add_code_box(
        doc,
        "Fragmento 16.3 · Máquina de estados transaccional en Prisma (src/actions/order/update-order-status.ts)",
        _read_snippet("src/actions/order/update-order-status.ts", 41, 83),
    )
    c.add_code_box(
        doc,
        "Fragmento 16.4 · Generación de comprobante XML CFDI 4.0 Sandbox (src/lib/cfdi-xml.ts)",
        _read_snippet("src/lib/cfdi-xml.ts", 57, 75),
    )

    # 17. Manual Técnico
    doc.add_page_break()
    doc.add_heading("17. Manual Técnico", level=1)
    doc.add_heading("17.1 Arquitectura y requisitos de software", level=2)
    c.add_bullets(
        doc,
        [
            ("Lenguajes y frameworks", "TypeScript 5, Next.js 14.2.24 (App Router con React Server Components y Server Actions), React 18, Tailwind CSS, Prisma ORM 6.5 y NextAuth.js 4."),
            ("Base de datos y móvil", "PostgreSQL 17 (Supabase Cloud con RLS en 14 tablas), Stripe SDK v23, Leaflet/OpenStreetMap, PWA (manifest + Service Worker) y Capacitor 6 para Android (compilado con JDK 17 y Android SDK)."),
            ("Requisitos del entorno de desarrollo", "Node.js >= 18/20, npm, PostgreSQL 17, JDK 17 (requerido por Gradle 8.x para Android; evitar JDK 25 en compilación APK) y Python 3.12 para generadores de documentación."),
        ],
    )

    doc.add_heading("17.2 Estructura principal de directorios del proyecto", level=2)
    c.add_table(
        doc,
        [
            ("Ruta en el repositorio", "Responsabilidad arquitectónica"),
            ("src/app/(shop)/**", "Catálogo, /product/[slug], /cart, /checkout, /orders/[id], /facturar, /legal/* y panel /admin/*"),
            ("src/app/api/**", "/api/health, /api/auth/*, /api/orders/[id]/status, /api/payments/stripe/*, /api/invoices/*, /api/admin/*"),
            ("src/actions/**", "Lógica de negocio en servidor: place-order, update-order-status, pos-actions, inventory-actions, return-actions, invoice-actions"),
            ("src/lib/**", "prisma.ts, auth.ts, pricing.ts, payments.ts, rate-limit.ts, cfdi-xml.ts"),
            ("prisma/", "schema.prisma (14 modelos) y migraciones SQL incrementales no destructivas"),
            ("public/ y android/", "Íconos PWA, sw.js, offline.html, manifest.webmanifest y proyecto nativo Capacitor Android"),
            ("scripts/", "db-backup.ps1, db-restore.ps1, backfill-omnichannel.ts y scripts/documentos/ (generadores DOCX)"),
        ],
        [2.25, 4.75],
        font_size=8.0,
    )

    doc.add_heading("17.3 Variables de entorno requeridas (sin valores secretos)", level=2)
    c.add_table(
        doc,
        [
            ("Variable de entorno", "Uso técnico", "Ámbito"),
            ("DATABASE_URL / DIRECT_URL", "Conexión pooler y directa a PostgreSQL (Supabase/Local)", "Solo servidor"),
            ("NEXTAUTH_SECRET / NEXTAUTH_URL", "Firma criptográfica de JWT y URL base de sesión", "Solo servidor"),
            ("STRIPE_SECRET_KEY / STRIPE_WEBHOOK_SECRET", "Autenticación Stripe SDK y verificación HMAC de webhook", "Solo servidor"),
            ("NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY", "Llave pública de prueba pk_test_... para cliente", "Cliente / Público"),
            ("BLOB_READ_WRITE_TOKEN / CLOUDINARY_*", "Almacenamiento en la nube para imágenes PNG/JPG/WebP", "Solo servidor"),
        ],
        [2.5, 3.3, 1.2],
        font_size=8.0,
    )

    doc.add_heading("17.4 Instalación, compilación, respaldos y API REST clave", level=2)
    c.add_callout(
        doc,
        "Manual Técnico integrado en el sistema y repositorio público",
        "Este manual también está disponible directamente dentro de Delfi Store en "
        "https://delfi-store-nine.vercel.app/manuales/tecnico (enlazado en Menú y Footer). "
        "Código fuente público en https://github.com/LuisD6/delfi-store (rama main).",
    )
    c.add_code_box(
        doc,
        "Comandos técnicos de despliegue, verificación, APK Android y respaldo PostgreSQL (PowerShell)",
        "npm install ; npx prisma generate ; npx prisma migrate deploy\n"
        "npm run lint ; npx tsc --noEmit --incremental false ; npm run build\n"
        "$env:JAVA_HOME = 'C:\\Program Files\\Microsoft\\jdk-17...'; cd android ; .\\gradlew.bat assembleDebug --no-daemon\n"
        "powershell -ExecutionPolicy Bypass -File scripts\\db-backup.ps1\n"
        "powershell -ExecutionPolicy Bypass -File scripts\\db-restore.ps1 -BackupFile <ruta.sql> -TargetDb delfi_restore_test",
    )
    c.add_table(
        doc,
        [
            ("Endpoint API", "Método", "Protección", "Función"),
            ("/api/health", "GET", "Público", "Comprueba conectividad real con PostgreSQL (SELECT 1)."),
            ("/api/orders/[id]/status", "GET", "Dueño o Admin", "Estado en tiempo real cada 2s (Cache-Control: no-store)."),
            ("/api/payments/stripe/create-session", "POST", "Dueño + RateLimit", "Crea Checkout Session MXN aplicando cupones desde BD."),
            ("/api/payments/stripe/webhook", "POST", "Firma HMAC Stripe", "Confirma cobro asíncrono idempotente."),
            ("/api/invoices/emit y /[folio]/xml", "POST / GET", "Dueño / RFC / RateLimit", "Genera y descarga XML CFDI 4.0 Sandbox."),
            ("/api/admin/reports/orders-csv y /backup", "GET", "Solo Role.admin (403)", "Exporta CSV UTF-8 anti-fórmulas y respaldo JSON sin contraseñas."),
        ],
        [2.25, 0.85, 1.45, 2.45],
        font_size=7.8,
    )

    # 18. Manual de Usuario
    doc.add_page_break()
    doc.add_heading("18. Manual de Usuario (Cliente y Administrador)", level=1)
    doc.add_heading("18.1 Parte A · Guía para el Cliente (Web, iPhone PWA y Android APK)", level=2)
    c.add_callout(
        doc,
        "Manual de Usuario integrado en el sistema",
        "La versión interactiva e imprimible de esta guía se encuentra disponible dentro de la tienda en "
        "https://delfi-store-nine.vercel.app/manuales/usuario (accesible desde el menú lateral y el pie de página).",
    )
    c.add_numbered(
        doc,
        [
            ("Acceso e instalación móvil", "Ingresa a https://delfi-store-nine.vercel.app. En iPhone Safari toca Compartir -> Agregar a pantalla de inicio para instalar la PWA; en Android instala el APK TiendaRopa-android.apk."),
            ("Explorar catálogo y favoritos", "Navega las 9 categorías (Hombres, Mujeres, Niños, Calzado y Tenis, Bolsas, Accesorios, Cosméticos, Cinturones), filtra por talla o precio, busca por texto y guarda favoritos con el icono de corazón."),
            ("Dirección en Tlapa de Comonfort", "En /checkout/address selecciona tu colonia o localidad, toca tu ubicación en el mapa de OpenStreetMap o usa GPS. Si tu calle no tiene nombre, marca 'Mi calle no tiene nombre' y escribe referencias; el código postal es opcional."),
            ("Cupón, pago y comprobante", "Aplica un cupón vigente (ej. BIENVENIDO10) en /checkout, elige Efectivo, SPEI, Terminal o Pago en línea (Stripe Test / Simulador 3DS). Al aprobarse el pago se muestra el recibo imprimible con folio DS-... y los últimos 4 dígitos."),
            ("Seguimiento en vivo, Factura CFDI y Devoluciones", "La pantalla /orders/[id] se actualiza automáticamente sin recargar cada estado (En preparación -> En camino con guía y PIN -> Entregado). Desde el recibo puedes facturar en /facturar (XML CFDI 4.0) o solicitar una devolución/cambio cuando el pedido esté entregado."),
        ],
    )

    doc.add_heading("18.2 Parte B · Guía para el Administrador (Tienda Ortiz)", level=2)
    c.add_numbered(
        doc,
        [
            ("Dashboard Ejecutivo (/admin)", "Consulta ingresos totales, ticket promedio, IVA estimado, comisión Stripe proyectada, alertas de stock bajo (<= 3 piezas), devoluciones pendientes y Top 5 productos."),
            ("Gestión de Pedidos y Logística (/admin/orders)", "Revisa las compras web, avanza estados (Iniciar preparación -> Enviar / En camino con guía -> Entregar y cobrar) y usa 'Exportar CSV', 'Imprimir reporte' o 'Respaldo JSON'."),
            ("Terminal Punto de Venta POS (/admin/pos)", "Busca o escanea SKU/código de barras con Enter, selecciona método de pago, calcula cambio automático en efectivo, emite ticket térmico de 80 mm e imprime o revisa el Corte X del día."),
            ("Inventario Kardex (/admin/inventory) y Cupones (/admin/coupons)", "Registra entradas de compra, ajustes o mermas con trazabilidad completa por variante SKU y crea/desactiva cupones de descuento o envío gratis."),
            ("Facturas (/admin/invoices), Devoluciones (/admin/returns) y Catálogo (/admin/products)", "Emite la Factura Global diaria (XAXX010101000), aprueba devoluciones reingresando piezas al Kardex (RETURN_IN), y da de alta o archiva productos con imágenes PNG/JPG/WebP."),
        ],
    )

    doc.add_heading("18.3 Solución rápida de problemas frecuentes", level=2)
    c.add_table(
        doc,
        [
            ("Situación observada", "Solución inmediata recomendada"),
            ("El pago con tarjeta en pruebas fue rechazado", "Revisa el motivo mostrado en pantalla y reintenta con tarjeta de prueba válida o selecciona otro método sin perder tu orden."),
            ("La calle del domicilio en Tlapa no aparece en mapas", "Activa la casilla 'Mi calle no tiene nombre', escribe referencias claras (color de fachada/entre qué calles) y mueve manualmente el pin en el mapa."),
            ("El sistema indica falta de existencias al confirmar", "Otro cliente o una venta simultánea en POS adquirió la última pieza; actualiza cantidad o elige otra talla disponible."),
        ],
        [2.7, 4.3],
        font_size=8.1,
    )

    out_path = c.OUT_DIR / "Casarez_JoseLuis_U6_Act_20.docx"
    doc.save(out_path)
    return out_path


if __name__ == "__main__":
    p = build_act20()
    print("ACT20_OK:", p)
