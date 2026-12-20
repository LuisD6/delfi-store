"""Utilidades compartidas, portada oficial ITSM, diagramas vectoriales UML/BD,
lista oficial CHEK_LISK.pdf (50 criterios) y exportación fiel DOCX -> PDF vía Word COM
para los entregables de Tema VI (Actividades 17, 18, 19 y 20) y Kit Presencial.
"""

from __future__ import annotations

from pathlib import Path
import io
import math
import subprocess
from typing import Iterable, Sequence

from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_ROW_HEIGHT_RULE
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from PIL import Image as PILImage, ImageOps
from reportlab.lib import colors
from reportlab.pdfgen import canvas
import pypdfium2

ROOT = Path(__file__).resolve().parents[2]
OUT_DIR = ROOT / "output" / "unidad-06"
OUT_DIR.mkdir(parents=True, exist_ok=True)

ONEDRIVE_U6 = Path(
    r"C:\Users\casar\OneDrive - itsm-tlapa.edu.mx\Ingeniería en Sistemas Computacionales"
    r"\Semestre 9\2. Verificación y Validación (ISC-1205)\UNIDAD 6"
)

COMMON_META = {
    "docente": "MTI. Raúl Cruz Romero",
    "alumno": "José Luis Casarez Ortiz",
    "control": "S22120015",
    "grupo": "9.º A",
    "materia": "ISC-1205 · Verificación y Validación del Software",
    "cliente": "Tienda Ortiz",
    "representante": "Zoila Ortiz",
    "lugar": "Tlapa de Comonfort, Guerrero",
    "fecha": "19 de diciembre de 2026",
    "prod_url": "https://delfi-store-nine.vercel.app",
    "apk_path": "output/apk/TiendaRopa-android.apk",
}


# 50 criterios verbatim de CHEK_LISK.pdf + explicación breve y demostración en vivo
CHEK_LISK_SECTIONS = [
    (
        "A. FUNCIONALIDAD DEL SISTEMA",
        [
            ("1.1", "El sistema permite iniciar sesión.",
             "Autenticación real con NextAuth (JWT HttpOnly) validando correo y hash bcryptjs contra PostgreSQL.",
             "iPhone 1 / Mac: abrir /auth/login e iniciar sesión como cliente (juan@gmail.com) o admin.",
             "src/lib/auth.ts · BN-01/02"),
            ("1.2", "Permite cerrar sesión correctamente.",
             "El cierre destruye la cookie de sesión NextAuth en servidor y restringe de inmediato rutas privadas.",
             "Menú -> Cerrar sesión; al intentar volver a /profile o /admin redirige a login.",
             "src/components/ui/sidebar/Sidebar.tsx · BN-10"),
            ("1.3", "Cuenta con diferentes tipos de usuarios o roles.",
             "Enum Role ('user' y 'admin') verificado en Middleware, Layouts de servidor, Server Actions y API routes.",
             "Mostrar que cliente ve tienda/órdenes y admin desbloquea /admin, POS, Kardex, Cupones y Reportes.",
             "src/middleware.ts · src/app/(shop)/admin/layout.tsx"),
            ("1.4", "Permite registrar información.",
             "Alta de cuentas, direcciones en mapa de Tlapa, productos/imágenes PNG, cupones, ventas Web/POS y facturas.",
             "Crear orden Web o ticket POS en vivo o registrar dirección con pin en mapa.",
             "place-order.ts · pos-actions.ts · product actions"),
            ("1.5", "Permite consultar información almacenada.",
             "Catálogo de 69 productos (253 SKUs), historial de órdenes con Sync en vivo, Kardex y CFDI XML.",
             "Navegar catálogo /, /orders, /admin/orders, /admin/inventory y /admin/invoices.",
             "Prisma PostgreSQL · GET /api/orders/[id]/status"),
            ("1.6", "Permite modificar registros.",
             "Edición de perfil/contraseña, cambio de estado (PREPARING -> SHIPPED -> DELIVERED), stock, precios y cupones.",
             "Cambiar orden en Mac Admin y mostrar actualización automática en ~2 s en iPhone 1.",
             "update-order-status.ts · update-user-profile.ts"),
            ("1.7", "Permite eliminar registros.",
             "Eliminación de productos (con archivado seguro isActive=false si ya tienen ventas), categorías y carrito.",
             "En /admin/products o /admin/categories probar eliminar categoría temporal / archivar producto.",
             "deleteProduct · deleteCategory · BN-07"),
            ("1.8", "Cuenta con búsquedas y filtros.",
             "Buscador en vivo por título/tags/descripción y filtros por 9 categorías, disponibilidad, talla y orden de precio.",
             "Buscar 'bolsa' o filtrar por 'Calzado y Tenis' y precio ascendente.",
             "CatalogFilters.tsx · /search · BN-08"),
            ("1.9", "Genera reportes o consultas.",
             "Exportación CSV UTF-8 BOM anti-fórmulas, impresión @media print, Corte X de POS, Kardex y Dashboard KPIs.",
             "En /admin/orders clic en Exportar CSV; en /admin mostrar KPIs; en /admin/pos mostrar Corte X.",
             "/api/admin/reports/orders-csv · OrdersReportBar.tsx"),
            ("1.10", "Valida los datos ingresados por el usuario.",
             "Doble validación (HTML/React en cliente + estricta en servidor): precios, stock, Luhn, RFC SAT y referencias.",
             "Probar envío sin referencia cuando calle no tiene nombre o tarjeta terminada en 0002 rechazada.",
             "place-order.ts · pricing.ts · cfdi-xml.ts"),
        ],
    ),
    (
        "B. INTERFAZ Y FACILIDAD DE USO",
        [
            ("2.1", "La interfaz es clara y comprensible.",
             "Diseño minimalista mobile-first estilo boutique SHEIN, tipografía legible, badges de estado e iconos claros.",
             "Mostrar pantalla principal en iPhone 1 y MacBook.",
             "docs/evidencias/prod_live/01_mobile_order_checkout.png"),
            ("2.2", "Los menús están organizados correctamente.",
             "Barra inferior móvil de 5 accesos, TopMenu limpio y Sidebar lateral dividido en secciones Cliente y Admin.",
             "Abrir Sidebar en móvil y Mac mostrando separación por rol.",
             "MobileBottomNav.tsx · Sidebar.tsx"),
            ("2.3", "Los botones realizan la acción indicada.",
             "Cada CTA (Agregar al carrito, Pagar, Facturar, Exportar CSV, Cobrar POS, Volver) ejecuta su flujo exacto.",
             "Recorrer botón Agregar -> Checkout -> Pagar -> Recibo -> Facturar CFDI 4.0.",
             "Verify Prod Live: 0 consoleErrors / 0 botones rotos"),
            ("2.4", "Los formularios son fáciles de utilizar.",
             "Campos agrupados, autoComplete, teclado numérico/tel, mapa táctil de Tlapa, chips de prueba y retroceso.",
             "Mostrar /checkout/address (casilla calle sin nombre) y formulario /facturar con autocompletado SAT.",
             "AddressForm.tsx · FacturarClient.tsx"),
            ("2.5", "Los mensajes de error son comprensibles.",
             "Mensajes explícitos en español ante clave errónea, stock insuficiente, cupón expirado, tarjeta rechazada o RFC inválido.",
             "Probar tarjeta de prueba rechazada o contraseña inválida y mostrar alerta clara sin fallo técnico.",
             "BN-02 · inc6/01_mobile_payment_declined.png"),
            ("2.6", "El sistema mantiene un diseño uniforme.",
             "Paleta monocromática uniforme, componentes Tailwind reutilizables, bordes suaves y recibos coherentes.",
             "Comparar catálogo /, carrito, órdenes, POS y Dashboard bajo la misma línea visual.",
             "USAB-01..04 · globals.css"),
            ("2.7", "Se adapta a diferentes tamaños de pantalla (si aplica).",
             "Probado en 390×844 (iPhone 16/17 Pro Max, Android APK), 768×1024 (tablet) y 1366×900 (MacBook) con 0 desbordes.",
             "Abrir misma URL en MacBook y en los 2 iPhones lado a lado; verificar zero scroll horizontal.",
             "inc7/02..05 · env(safe-area-inset-*)"),
            ("2.8", "La navegación entre módulos es sencilla.",
             "Breadcrumbs, barra inferior persistente, botones de retroceso en checkout y enlaces cruzados Recibo -> Factura.",
             "Saltar de PDP -> Carrito -> Checkout -> Recibo -> Facturar en 1 toque por paso.",
             "AddToCart.tsx · PaymentReceipt.tsx"),
        ],
    ),
    (
        "C. SEGURIDAD",
        [
            ("3.1", "Solicita autenticación para acceder a funciones restringidas.",
             "Middleware y endpoints privados bloquean usuarios anónimos con redirección a login o HTTP 401.",
             "Abrir ventana incógnito y pegar /profile, /admin o /api/admin/backup -> redirección / 401.",
             "SEC-01 (4/4 endpoints 401)"),
            ("3.2", "Los usuarios tienen permisos según su rol.",
             "Un cliente autenticado recibe redirección a '/' en /admin/* y HTTP 403 en endpoints administrativos.",
             "Con sesión cliente intentar abrir /admin o /api/admin/reports/orders-csv -> bloqueado (403).",
             "SEC-03 · rbacChecks 100%"),
            ("3.3", "Protege las contraseñas.",
             "Hashing con bcryptjs, sesiones JWT HttpOnly SameSite=Lax y exclusión explícita de password en respaldos JSON/DTOs.",
             "Mostrar respaldo JSON (/api/admin/backup): hasPasswordField = false; mostrar login con error genérico.",
             "SEC-04 · backupCheck.hasPasswordField=false"),
            ("3.4", "Valida los datos para evitar entradas maliciosas.",
             "Consultas parametrizadas vía Prisma (anti-SQLi), escape React/XML (anti-XSS), sanitización CSV y límites de longitud.",
             "Mostrar resultado BN-CHALLENGE y SEC-05 (payloads <script> y ' OR '1'='1 neutralizados sin 500).",
             "BN-CHALLENGE · SEC-05 · cfdi-xml.ts escapeXml"),
            ("3.5", "Evita el acceso no autorizado a información.",
             "Protección IDOR: solo el propietario (userId) o admin accede a /orders/[id], /api/orders/[id]/status y CFDI XML.",
             "Explicar prueba SEC-06 donde otro usuario solicita orden ajena y recibe HTTP 403.",
             "SEC-06 · verify_inc5b_sec.ts"),
            ("3.6", "Protege los datos personales.",
             "Nunca persiste PAN/CVV completos (solo cardBrand y últimos 4 dígitos), TLS/HTTPS Vercel y aviso LFPDPPP publicado.",
             "Mostrar /legal/privacidad y recibo mostrando solo 'Visa •••• 4242'.",
             "20261211120000_add_payment_metadata · /legal/privacidad"),
            ("3.7", "Permite cerrar sesiones correctamente.",
             "Invalida la cookie JWT next-auth.session-token mediante POST /api/auth/signout evitando reutilización tras salir.",
             "Cerrar sesión y usar botón Atrás del navegador -> rutas protegidas ya no cargan datos.",
             "BN-10 · signout NextAuth"),
            ("3.8", "Cuenta con mecanismos de respaldo de información.",
             "Botón 'Respaldo JSON' en /admin/orders (excluye passwords) y scripts PostgreSQL pg_dump / psql automatizados.",
             "Clic en 'Respaldo JSON' en Mac Admin y enseñar evidencia de restauración 9/9 tablas en Act. 17.",
             "/api/admin/backup · scripts/db-backup.ps1"),
        ],
    ),
    (
        "D. RENDIMIENTO Y FUNCIONAMIENTO",
        [
            ("4.1", "El sistema inicia y funciona correctamente.",
             "Producción activa en Vercel con endpoint /api/health respondiendo 200 OK conectado a Supabase Cloud.",
             "Abrir /api/health en MacBook -> {'status':'ok','database':'connected'}.",
             "GET /api/health -> 200 OK"),
            ("4.2", "Las operaciones se ejecutan en tiempos aceptables.",
             "Promedios locales de 1.72 ms (/api/health) a 60.66 ms (/), y 245.57 ms en Vercel producción con 580 pruebas.",
             "Navegar entre categorías, buscar y cobrar en POS demostrando respuesta inmediata.",
             "resultados_pruebas_inc7.json · performanceAndStress"),
            ("4.3", "Permite trabajar con varios registros.",
             "69 productos, 253 variantes SKU, 16 zonas, 65+ movimientos Kardex y paginación fluida en catálogo y tablas.",
             "Mostrar las 5 páginas de productos en /admin/products y tabla Kardex de 253 variantes.",
             "DB baseline: 69 products / 253 variants"),
            ("4.4", "No presenta errores frecuentes.",
             "La auditoría E2E en vivo cerró con 0 errores HTTP 5xx, 0 consoleErrors, 0 pageErrors y 0 runtime errors en Vercel.",
             "Abrir DevTools (Consola/Red) en Mac mientras se navega y cobra -> 0 errores rojos.",
             "PROD_LIVE_PASS: true · get_runtime_errors = 0"),
            ("4.5", "La información se guarda correctamente.",
             "Transacciones Prisma ACID ($transaction) persisten órdenes, ítems, direcciones, cupones, Kardex y facturas XML.",
             "Crear pedido y recargar /orders/[id] y /admin/inventory verificando persistencia real en nube.",
             "place-order.ts · pos-actions.ts · emit CFDI"),
            ("4.6", "El sistema responde ante entradas incorrectas.",
             "Captura errores HTTP 400/403/404/409/429 sin caerse ni exponer trazas internas ni reiniciar el servidor.",
             "Probar cantidad inválida, ruta inexistente (/no-existe -> 404 elegante) o tarjeta rechazada.",
             "SEC-07 · BN-CHALLENGE"),
            ("4.7", "Mantiene la integridad de la información.",
             "Recalcula totales desde BD, descuenta stock por variante atómicamente (condicional gte: quantity) e idempotencyKey.",
             "Mostrar paridad Stripe $426.12 === BD, stock_mismatches = 0 y bloqueo ante doble cancelación.",
             "pricing.ts · WB-OS-08 · stock_mismatches=0"),
            ("4.8", "Se recupera adecuadamente ante fallos, cuando aplica.",
             "Recuperación probada tras SIGKILL en 508 ms con 100% paridad, reintento tras tarjeta rechazada y offline.html PWA.",
             "Enseñar /offline.html, reintento de pago tras rechazo y reporte de recuperación en Act. 17.",
             "recovery (726 ms / 508 ms) · public/offline.html"),
        ],
    ),
    (
        "E. BASE DE DATOS E INFORMACIÓN",
        [
            ("5.1", "Cuenta con una base de datos.",
             "PostgreSQL 17 gestionado en Supabase Cloud (producción) y PostgreSQL 17 local aislada para pruebas académicas.",
             "Mostrar arquitectura BD + conteo vivo en /admin (Dashboard) y /api/health.",
             "Supabase sjscprwgrxajtxnnvweo · Prisma 6.5"),
            ("5.2", "Las tablas tienen una estructura organizada.",
             "14 modelos normalizados con enums estrictos, tipos precisos, defaults, timestamps e índices de consulta.",
             "Enseñar Diagrama Entidad-Relación y Diagrama Relacional en Act. 20.",
             "prisma/schema.prisma (14 models)"),
            ("5.3", "Existen relaciones entre las tablas cuando son necesarias.",
             "Claves foráneas 1:1 y 1:N con integridad referencial y políticas RLS habilitadas en las 14 tablas.",
             "Explicar Order -> OrderItem -> Product/Variant, UserAddress -> DeliveryZone e InvoiceRequest.",
             "Schema Prisma FK/PK · get_advisors RLS clean"),
            ("5.4", "Los datos se almacenan correctamente.",
             "Precios en Float/centavos calculados en servidor, fechas UTC almacenadas y formateadas en America/Mexico_City.",
             "Revisar detalle de orden pagada, movimiento Kardex y XML CFDI generado en base.",
             "PROD_LIVE_PASS · Kardex movements"),
            ("5.5", "Evita registros duplicados cuando corresponde.",
             "Restricciones @unique en User.email, Product.slug, Variant.sku/barcode, Invoice.folioFiscal y [userId, idempotencyKey].",
             "Explicar que doble clic al confirmar orden o reenvío de factura devuelve el mismo folio sin duplicar cobro.",
             "@@unique([userId, idempotencyKey]) · BN-05"),
            ("5.6", "Cuenta con mecanismos de validación de información.",
             "Validación en servidor antes de insertar/actualizar + triggers/constraints de esquema + Zod/reglas de negocio.",
             "Mostrar código de pricing.ts y create-session/route.ts en Act. 20.",
             "place-order.ts · return-actions.ts · invoice-actions.ts"),
            ("5.7", "Permite consultar y recuperar información.",
             "Consultas filtradas por rol, búsqueda de pedidos/productos/Kardex y recuperación completa vía SQL/JSON.",
             "Filtrar órdenes o buscar movimiento de un producto en /admin/inventory.",
             "/admin/inventory · /admin/orders · db-restore.ps1"),
            ("5.8", "Se realizan respaldos de la base de datos.",
             "Respaldo automático en UI (/api/admin/backup) + scripts pg_dump/psql verificados con SHA-256 y paridad 9/9 tablas.",
             "Mostrar archivo SQL 57,117 B documentado en Act. 17 y descargar Respaldo JSON en vivo.",
             "scripts/db-backup.ps1 · scripts/db-restore.ps1"),
        ],
    ),
    (
        "F. DOCUMENTACIÓN Y MANTENIMIENTO",
        [
            ("6.1", "Cuenta con manual técnico.",
             "Integrado en vivo en el sistema (/manuales/tecnico) desde menú/pie y en Sección 17 de Act. 20: arquitectura, BD, API, seguridad, APK y backups.",
             "Abrir https://delfi-store-nine.vercel.app/manuales/tecnico y Casarez_JoseLuis_U6_Act_20.pdf Sec. 17.",
             "/manuales/tecnico · Act. 20 Sec. 17"),
            ("6.2", "Cuenta con manual de usuario.",
             "Integrado en vivo en el sistema (/manuales/usuario) desde menú/pie y en Sección 18 de Act. 20 con guías para Cliente y Admin Tienda Ortiz.",
             "Abrir https://delfi-store-nine.vercel.app/manuales/usuario y Casarez_JoseLuis_U6_Act_20.pdf Sec. 18.",
             "/manuales/usuario · Act. 20 Sec. 18"),
            ("6.3", "Tiene documentados sus requerimientos funcionales.",
             "Documentados RF-01 a RF-14 con trazabilidad hacia módulos, casos de prueba y evidencias en Act. 17 y Act. 11/16.",
             "Mostrar tabla de requerimientos funcionales en Act. 17.",
             "Casarez_JoseLuis_U6_Act_17.pdf · Sec. 5"),
            ("6.4", "Tiene documentados sus requerimientos no funcionales.",
             "Documentados RNF-01 a RNF-08 (seguridad, latencia, disponibilidad, responsive, respaldo y mantenibilidad) en Act. 17.",
             "Mostrar tabla de RNF y métricas medidas (latencia/ZAP/overflow) en Act. 17.",
             "Casarez_JoseLuis_U6_Act_17.pdf · Sec. 5"),
            ("6.5", "Cuenta con diagramas de diseño del sistema.",
             "6 diagramas vectoriales actualizados en Act. 20: Casos de Uso, ER (14 ent.), Relacional, Estados, Colaboración y Secuencia.",
             "Mostrar Secciones 8 a 13 de Casarez_JoseLuis_U6_Act_20.pdf.",
             "Casarez_JoseLuis_U6_Act_20.pdf · Sec. 8–13"),
            ("6.6", "Tiene identificado el lenguaje de programación utilizado.",
             "TypeScript 5 sobre Node.js (Next.js 14 App Router / React 18), SQL PostgreSQL y Python 3.12 para utilidades/QA.",
             "Mostrar Ficha Técnica en Act. 17 y Manual Técnico en Act. 20 + package.json.",
             "package.json · tsconfig.json · Act. 17/20"),
            ("6.7", "Se encuentra documentada la estructura de la base de datos.",
             "14 modelos, tipos, enums, cardinalidades, llaves PK/FK/UQ e índices documentados en Act. 20 y prisma/schema.prisma.",
             "Mostrar Secciones 9, 10 y 17 de Act. 20 junto con prisma/schema.prisma.",
             "Casarez_JoseLuis_U6_Act_20.pdf · Sec. 9–10"),
            ("6.8", "Es posible realizar modificaciones o mejoras al sistema.",
             "Arquitectura modular (actions/lib/components/app), migraciones Prisma incrementales, variables env y TypeScript estricto.",
             "Explicar cómo se añadieron Inc. 6 (Stripe/PWA/APK) y Inc. 8A/8B (POS/Kardex/CFDI/RMA) sin romper datos previos.",
             "git log · docs/continuidad/BITACORA.md"),
        ],
    ),
]


def new_document(title: str, footer_label: str) -> Document:
    doc = Document()
    s = doc.sections[0]
    s.page_width, s.page_height = Inches(8.5), Inches(11)
    s.top_margin, s.bottom_margin = Inches(0.65), Inches(0.65)
    s.left_margin = s.right_margin = Inches(0.75)

    for name in ["Normal", "Title", "Heading 1", "Heading 2", "Heading 3"]:
        if name in doc.styles:
            style = doc.styles[name]
            style.font.name = "Arial"
            style.font.color.rgb = RGBColor(22, 22, 26)

    for border in doc.styles.element.xpath(".//w:pBdr"):
        border.getparent().remove(border)

    doc.styles["Title"].font.bold = True
    doc.styles["Title"].font.size = Pt(18)

    doc.styles["Normal"].font.size = Pt(9.8)
    doc.styles["Normal"].paragraph_format.space_after = Pt(4.5)
    doc.styles["Normal"].paragraph_format.line_spacing = 1.14

    doc.styles["Heading 1"].font.size = Pt(13.5)
    doc.styles["Heading 1"].font.bold = True
    doc.styles["Heading 1"].font.color.rgb = RGBColor(17, 24, 39)
    doc.styles["Heading 1"].paragraph_format.space_before = Pt(10)
    doc.styles["Heading 1"].paragraph_format.space_after = Pt(4.5)
    doc.styles["Heading 1"].paragraph_format.keep_with_next = True

    doc.styles["Heading 2"].font.size = Pt(11.0)
    doc.styles["Heading 2"].font.bold = True
    doc.styles["Heading 2"].font.color.rgb = RGBColor(31, 41, 55)
    doc.styles["Heading 2"].paragraph_format.space_before = Pt(7)
    doc.styles["Heading 2"].paragraph_format.space_after = Pt(3.5)
    doc.styles["Heading 2"].paragraph_format.keep_with_next = True

    doc.styles["Heading 3"].font.size = Pt(10.0)
    doc.styles["Heading 3"].font.bold = True
    doc.styles["Heading 3"].font.color.rgb = RGBColor(51, 65, 85)
    doc.styles["Heading 3"].paragraph_format.space_before = Pt(5)
    doc.styles["Heading 3"].paragraph_format.space_after = Pt(2.5)
    doc.styles["Heading 3"].paragraph_format.keep_with_next = True

    footer = s.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    r1 = footer.add_run(f"Delfi Store  ·  ISC-1205  ·  {footer_label}    |    Página ")
    r1.font.name = "Arial"
    r1.font.size = Pt(8)
    r1.font.color.rgb = RGBColor(100, 110, 122)
    fld = OxmlElement("w:fldSimple")
    fld.set(qn("w:instr"), "PAGE")
    footer._p.append(fld)

    doc.core_properties.author = COMMON_META["alumno"]
    doc.core_properties.title = title
    return doc


def add_official_cover(
    doc: Document,
    activity_short: str,
    subtitle_line: str,
    doc_title_lines: Sequence[str] = ("Proyecto de Software", "Delfi Store"),
    unit_short: str = "UNIDAD VI",
    year_str: str = "2026",
    date_str: str = "19 de diciembre de 2026",
) -> None:
    doc.sections[0].different_first_page_header_footer = True
    grid = doc.add_table(rows=5, cols=4)
    grid.autofit = False
    for column in grid.columns:
        column.width = Inches(1.75)

    for row, height in zip(grid.rows, [74, 224, 34, 168, 24]):
        row.height = Pt(height)
        row.height_rule = WD_ROW_HEIGHT_RULE.AT_LEAST
        row._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))
        for cell in row.cells:
            cell.width = Inches(1.75)
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER

    top = grid.cell(0, 0).merge(grid.cell(0, 3))
    main = grid.cell(1, 0).merge(grid.cell(1, 2))
    metadata = grid.cell(3, 0).merge(grid.cell(3, 2))
    bottom = grid.cell(4, 0).merge(grid.cell(4, 3))

    def shade(cell, fill: str) -> None:
        node = OxmlElement("w:shd")
        node.set(qn("w:fill"), fill)
        cell._tc.get_or_add_tcPr().append(node)

    def write(cell, lines, size=11, color="FFFFFF", align=WD_ALIGN_PARAGRAPH.LEFT):
        cell.text = ""
        for i, line in enumerate(lines):
            p = cell.paragraphs[0] if i == 0 else cell.add_paragraph()
            p.alignment = align
            p.paragraph_format.space_after = Pt(3.5)
            p.paragraph_format.space_before = Pt(1.5)
            p.paragraph_format.line_spacing = 1.05
            p.paragraph_format.keep_with_next = False
            run = p.add_run(line)
            run.font.name = "Calibri"
            run.font.size = Pt(size)
            run.font.color.rgb = RGBColor.from_string(color)
        return cell.paragraphs[0]

    for row in grid.rows:
        for cell in row.cells:
            pr = cell._tc.get_or_add_tcPr()
            margins = OxmlElement("w:tcMar")
            for name in ["top", "left", "bottom", "right"]:
                val = OxmlElement("w:" + name)
                val.set(qn("w:w"), "170")
                val.set(qn("w:type"), "dxa")
                margins.append(val)
            pr.append(margins)
            shade(cell, "939393")

    borders = OxmlElement("w:tblBorders")
    for edge in ["top", "left", "bottom", "right", "insideH", "insideV"]:
        node = OxmlElement("w:" + edge)
        node.set(qn("w:val"), "single")
        node.set(qn("w:sz"), "8")
        node.set(qn("w:color"), "FFFFFF")
        borders.append(node)
    grid._tbl.tblPr.append(borders)

    shade(top, "383838")
    write(top, ["INSTITUTO TECNOLÓGICO SUPERIOR DE LA MONTAÑA"], 24)

    p = write(main, list(doc_title_lines), 23, align=WD_ALIGN_PARAGRAPH.RIGHT)
    p.style = doc.styles["Title"]
    for run in p.runs:
        run.font.name = "Calibri"
        run.font.size = Pt(23)
        run.font.bold = False
        run.font.color.rgb = RGBColor(255, 255, 255)

    side = grid.cell(1, 3)
    shade(side, "F5F5F5")
    write(side, ["ISC-1205", "Verificación y Validación del Software"], 10, "404040", WD_ALIGN_PARAGRAPH.CENTER)
    banner = PILImage.open(ROOT / "docs/recursos/logotipos-institucionales.png")
    for bounds, width in [((490, 0, 840, 160), 1.25), ((1135, 0, 1300, 160), 0.92)]:
        logo = io.BytesIO()
        banner.crop(bounds).save(logo, format="PNG")
        logo.seek(0)
        lp = side.add_paragraph()
        lp.alignment = WD_ALIGN_PARAGRAPH.CENTER
        lp.paragraph_format.space_before = Pt(10)
        lp.add_run().add_picture(logo, width=Inches(width))

    for cell, label in zip(grid.rows[2].cells, [unit_short, activity_short, COMMON_META["grupo"], year_str]):
        shade(cell, "848484")
        write(cell, [label], 21 if label == year_str else 10, align=WD_ALIGN_PARAGRAPH.CENTER)

    shade(metadata, "B2B2B2")
    write(
        metadata,
        [
            subtitle_line,
            f"Alumno  {COMMON_META['alumno']}",
            f"Número de control  {COMMON_META['control']}",
            f"Docente  {COMMON_META['docente']}",
            f"Cliente  {COMMON_META['cliente']}  ·  Representante  {COMMON_META['representante']}",
            f"Sistema en vivo  {COMMON_META['prod_url']}",
            f"{COMMON_META['lugar']} · {date_str}",
        ],
        9.6,
        "202020",
    )

    shade(grid.cell(3, 3), "888888")
    write(grid.cell(3, 3), ["TIENDA", "ORTIZ"], 17, align=WD_ALIGN_PARAGRAPH.CENTER)

    shade(bottom, "848484")
    write(bottom, ["ING. SISTEMAS COMPUTACIONALES"], 10, align=WD_ALIGN_PARAGRAPH.RIGHT)
    doc.add_page_break()


def add_table(
    doc: Document,
    rows: Sequence[Sequence[str]],
    widths: Sequence[float],
    header: bool = True,
    font_size: float = 8.4,
    zebra: bool = True,
) -> None:
    t = doc.add_table(rows=0, cols=len(widths))
    t.autofit = False
    for col, width in zip(t.columns, widths):
        col.width = Inches(width)

    borders = OxmlElement("w:tblBorders")
    for edge in ["top", "left", "bottom", "right", "insideH", "insideV"]:
        b = OxmlElement("w:" + edge)
        for key, value in [("val", "single"), ("sz", "4"), ("color", "CBD5E1")]:
            b.set(qn("w:" + key), value)
        borders.append(b)
    t._tbl.tblPr.append(borders)

    for i, data in enumerate(rows):
        cells = t.add_row().cells
        for cell, width, text in zip(cells, widths, data):
            cell.width = Inches(width)
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.TOP
            cell.text = ""
            lines = str(text).split("\n")
            for li, line in enumerate(lines):
                p = cell.paragraphs[0] if li == 0 else cell.add_paragraph()
                p.paragraph_format.space_after = Pt(2.2)
                p.paragraph_format.space_before = Pt(2.2 if li == 0 else 0.5)
                p.paragraph_format.line_spacing = 1.07
                run = p.add_run(line)
                run.font.name = "Arial"
                run.font.size = Pt(font_size)
                if header and i == 0:
                    run.font.bold = True
                    run.font.color.rgb = RGBColor(17, 24, 39)
            fill = None
            if header and i == 0:
                fill = "E2E8F0"
            elif not header and cell is cells[0]:
                fill = "F1F5F9"
            elif zebra and i % 2 == 0:
                fill = "F8FAFC"
            if fill:
                sh = OxmlElement("w:shd")
                sh.set(qn("w:fill"), fill)
                cell._tc.get_or_add_tcPr().append(sh)
        pr = t.rows[-1]._tr.get_or_add_trPr()
        pr.append(OxmlElement("w:cantSplit"))
        if header and i == 0:
            pr.append(OxmlElement("w:tblHeader"))

    sp = doc.add_paragraph()
    sp.paragraph_format.space_after = Pt(3)


def add_callout(doc: Document, title: str, body: str, fill: str = "F1F5F9", border: str = "334155") -> None:
    t = doc.add_table(rows=1, cols=1)
    t.autofit = False
    t.columns[0].width = Inches(7.0)
    cell = t.cell(0, 0)
    cell.width = Inches(7.0)
    sh = OxmlElement("w:shd")
    sh.set(qn("w:fill"), fill)
    cell._tc.get_or_add_tcPr().append(sh)

    borders = OxmlElement("w:tblBorders")
    for edge, sz in [("top", "4"), ("bottom", "4"), ("right", "4"), ("left", "18")]:
        b = OxmlElement("w:" + edge)
        b.set(qn("w:val"), "single")
        b.set(qn("w:sz"), sz)
        b.set(qn("w:color"), border if edge == "left" else "CBD5E1")
        borders.append(b)
    t._tbl.tblPr.append(borders)

    cell.text = ""
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(2)
    r1 = p.add_run(title)
    r1.bold = True
    r1.font.name = "Arial"
    r1.font.size = Pt(9.5)
    r1.font.color.rgb = RGBColor(17, 24, 39)

    p2 = cell.add_paragraph()
    p2.paragraph_format.space_before = Pt(0)
    p2.paragraph_format.space_after = Pt(4)
    p2.paragraph_format.line_spacing = 1.12
    r2 = p2.add_run(body)
    r2.font.name = "Arial"
    r2.font.size = Pt(9.0)
    r2.font.color.rgb = RGBColor(38, 46, 58)

    t.rows[0]._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))
    sp = doc.add_paragraph()
    sp.paragraph_format.space_after = Pt(3)


def add_bullets(doc: Document, items: Iterable[tuple[str, str]]) -> None:
    for lead, body in items:
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(0.22)
        p.paragraph_format.space_after = Pt(3.2)
        p.paragraph_format.line_spacing = 1.12
        r_lead = p.add_run(f"• {lead}: " if lead else "• ")
        r_lead.bold = True
        r_lead.font.size = Pt(9.6)
        r_body = p.add_run(body)
        r_body.font.size = Pt(9.6)


def add_numbered(doc: Document, items: Iterable[tuple[str, str]]) -> None:
    for idx, (lead, body) in enumerate(items, start=1):
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(0.22)
        p.paragraph_format.space_after = Pt(3.4)
        p.paragraph_format.line_spacing = 1.12
        r_lead = p.add_run(f"{idx}. {lead}: " if lead else f"{idx}. ")
        r_lead.bold = True
        r_lead.font.size = Pt(9.6)
        r_body = p.add_run(body)
        r_body.font.size = Pt(9.6)


def add_code_box(doc: Document, title: str, code: str) -> None:
    h = doc.add_paragraph(title, style="Heading 3")
    h.paragraph_format.keep_with_next = True
    t = doc.add_table(rows=1, cols=1)
    t.autofit = False
    t.columns[0].width = Inches(7.0)
    cell = t.cell(0, 0)
    cell.width = Inches(7.0)
    sh = OxmlElement("w:shd")
    sh.set(qn("w:fill"), "F8FAFC")
    cell._tc.get_or_add_tcPr().append(sh)
    borders = OxmlElement("w:tblBorders")
    for edge in ["top", "left", "bottom", "right"]:
        b = OxmlElement("w:" + edge)
        b.set(qn("w:val"), "single")
        b.set(qn("w:sz"), "4")
        b.set(qn("w:color"), "CBD5E1")
        borders.append(b)
    t._tbl.tblPr.append(borders)
    cell.text = ""
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.line_spacing = 1.04
    run = p.add_run(code.strip())
    run.font.name = "Consolas"
    run.font.size = Pt(7.5)
    run.font.color.rgb = RGBColor(25, 35, 48)
    t.rows[0]._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))
    sp = doc.add_paragraph()
    sp.paragraph_format.space_after = Pt(3.5)


def make_strip(rel_paths: Sequence[str], target_height: int = 540, pad: int = 18) -> io.BytesIO:
    imgs = []
    for rp in rel_paths:
        p = ROOT / rp
        im = PILImage.open(p).convert("RGB")
        scale = target_height / im.height
        new_w = max(1, int(round(im.width * scale)))
        im = im.resize((new_w, target_height), PILImage.Resampling.LANCZOS)
        im = ImageOps.expand(im, border=2, fill=(203, 213, 225))
        imgs.append(im)

    total_w = sum(im.width for im in imgs) + pad * (len(imgs) - 1)
    canvas_im = PILImage.new("RGB", (total_w, imgs[0].height), (255, 255, 255))
    x = 0
    for im in imgs:
        canvas_im.paste(im, (x, 0))
        x += im.width + pad

    out = io.BytesIO()
    canvas_im.save(out, format="PNG", optimize=True)
    out.seek(0)
    return out


def add_figure(
    doc: Document,
    caption: str,
    img_source: io.BytesIO | Path | str,
    width_in: float = 6.5,
    max_height_in: float = 4.3,
) -> None:
    if isinstance(img_source, (Path, str)):
        raw_path = Path(img_source)
        if not raw_path.is_absolute():
            raw_path = ROOT / raw_path
        data = raw_path.read_bytes()
    else:
        pos = img_source.tell()
        img_source.seek(0)
        data = img_source.read()
        img_source.seek(pos)

    pil = PILImage.open(io.BytesIO(data))
    w_px, h_px = pil.size
    aspect = h_px / max(1, w_px)
    final_w = width_in
    if final_w * aspect > max_height_in:
        final_w = max_height_in / max(0.05, aspect)

    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.keep_with_next = True
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(2)
    p.add_run().add_picture(io.BytesIO(data), width=Inches(final_w))

    cap = doc.add_paragraph()
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cap.paragraph_format.space_after = Pt(7)
    r = cap.add_run(caption)
    r.font.name = "Arial"
    r.font.size = Pt(8.4)
    r.font.italic = True
    r.font.color.rgb = RGBColor(75, 85, 99)


def add_signature_block(doc: Document, signatories: Sequence[tuple[str, str, str]]) -> None:
    cols = len(signatories)
    col_w = 7.0 / cols
    t = doc.add_table(rows=1, cols=cols)
    t.autofit = False
    borders = OxmlElement("w:tblBorders")
    for edge in ["top", "left", "bottom", "right", "insideH", "insideV"]:
        b = OxmlElement("w:" + edge)
        b.set(qn("w:val"), "single")
        b.set(qn("w:sz"), "4")
        b.set(qn("w:color"), "CBD5E1")
        borders.append(b)
    t._tbl.tblPr.append(borders)

    row = t.rows[0]
    row.height = Pt(92)
    row.height_rule = WD_ROW_HEIGHT_RULE.AT_LEAST
    row._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))

    for idx, (role, name, org) in enumerate(signatories):
        cell = row.cells[idx]
        cell.width = Inches(col_w)
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.BOTTOM
        cell.text = ""
        p_role = cell.paragraphs[0]
        p_role.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_role.paragraph_format.space_after = Pt(26)
        rr = p_role.add_run(role)
        rr.bold = True
        rr.font.name = "Arial"
        rr.font.size = Pt(8.5)
        rr.font.color.rgb = RGBColor(51, 65, 85)

        p_line = cell.add_paragraph()
        p_line.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_line.paragraph_format.space_after = Pt(2)
        rl = p_line.add_run("___________________________")
        rl.font.size = Pt(8.5)

        p_name = cell.add_paragraph()
        p_name.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_name.paragraph_format.space_after = Pt(1)
        rn = p_name.add_run(name)
        rn.bold = True
        rn.font.size = Pt(8.5)

        p_org = cell.add_paragraph()
        p_org.alignment = WD_ALIGN_PARAGRAPH.CENTER
        p_org.paragraph_format.space_after = Pt(3)
        ro = p_org.add_run(org)
        ro.font.size = Pt(7.8)
        ro.font.color.rgb = RGBColor(90, 98, 110)

    sp = doc.add_paragraph()
    sp.paragraph_format.space_after = Pt(4)


def render_diagram_png(kind: str) -> io.BytesIO:
    """Genera diagramas vectoriales UML y de BD nítidos para Actividad 20."""
    buf = io.BytesIO()
    if kind in ("er", "relational", "sequence", "collaboration"):
        W, H = 760, 520
    else:
        W, H = 640, 440

    c = canvas.Canvas(buf, pagesize=(W, H))
    c.setFillColor(colors.white)
    c.rect(0, 0, W, H, fill=1, stroke=0)

    def txt(x, y, s, size=8.2, bold=False, color="#0F172A", align="center"):
        c.setFont("Helvetica-Bold" if bold else "Helvetica", size)
        c.setFillColor(colors.HexColor(color))
        if align == "center":
            c.drawCentredString(x, y, s)
        elif align == "left":
            c.drawString(x, y, s)
        else:
            c.drawRightString(x, y, s)

    def box(x, y, w, h, title, lines=None, fill="#F8FAFC", border="#334155", title_fill="#E2E8F0"):
        c.setStrokeColor(colors.HexColor(border))
        c.setFillColor(colors.HexColor(fill))
        c.roundRect(x, y, w, h, 4, fill=1, stroke=1)
        if lines is not None:
            c.setFillColor(colors.HexColor(title_fill))
            c.rect(x, y + h - 18, w, 18, fill=1, stroke=1)
            txt(x + w / 2, y + h - 12.5, title, 8.0, True)
            for idx, ln in enumerate(lines):
                txt(x + 7, y + h - 29 - idx * 10.5, ln, 7.0, False, "#1E293B", "left")
        else:
            txt(x + w / 2, y + h / 2 - 3, title, 8.3, True)

    def arrow(p1, p2, label="", dy=5, dashed=False, color="#334155"):
        c.saveState()
        c.setStrokeColor(colors.HexColor(color))
        c.setLineWidth(1.0)
        if dashed:
            c.setDash(4, 3)
        c.line(*p1, *p2)
        c.setDash()
        ang = math.atan2(p2[1] - p1[1], p2[0] - p1[0])
        for d in (-0.42, 0.42):
            c.line(*p2, p2[0] - 6.5 * math.cos(ang + d), p2[1] - 6.5 * math.sin(ang + d))
        c.restoreState()
        if label:
            mx, my = (p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 + dy
            tw = len(label) * 3.8 + 6
            c.saveState()
            c.setFillColor(colors.white)
            c.rect(mx - tw / 2, my - 2, tw, 9.5, fill=1, stroke=0)
            c.restoreState()
            txt(mx, my, label, 6.8, True, color)

    def actor(ax, ay, lbl):
        c.setStrokeColor(colors.HexColor("#1E293B"))
        c.setFillColor(colors.HexColor("#F8FAFC"))
        c.circle(ax, ay, 7.5, fill=1, stroke=1)
        c.line(ax, ay - 7.5, ax, ay - 26)
        c.line(ax - 11, ay - 16, ax + 11, ay - 16)
        c.line(ax, ay - 26, ax - 9, ay - 39)
        c.line(ax, ay - 26, ax + 9, ay - 39)
        for idx, part in enumerate(lbl.split("\n")):
            txt(ax, ay - 51 - idx * 10, part, 7.5, True)

    if kind == "use_case":
        txt(W / 2, H - 18, "Delfi Store · Diagrama de Casos de Uso (Sistema Omnicanal Completo)", 10.5, True)
        c.setStrokeColor(colors.HexColor("#334155"))
        c.roundRect(125, 16, 390, H - 44, 6, fill=0, stroke=1)
        actor(56, 320, "Cliente\n(Web/PWA/APK)")
        actor(584, 315, "Admin\nTienda Ortiz")
        actor(584, 120, "Stripe Test /\nSAT Sandbox")

        cases = [
            ("CU-01 · Explorar 9 categorías, filtros, favoritos y tallas", True, False, False),
            ("CU-02 · Gestionar cuenta, perfil, teléfono y contraseña", True, False, False),
            ("CU-03 · Fijar domicilio en mapa Tlapa / calle sin nombre", True, False, False),
            ("CU-04 · Aplicar cupón y confirmar compra (4 métodos)", True, False, True),
            ("CU-05 · Pagar en Stripe Test / Simulador (recibo/3DS)", True, False, True),
            ("CU-06 · Seguimiento en vivo (/status cada 2s) o cancelar", True, False, False),
            ("CU-07 · Autofacturar CFDI 4.0 XML y solicitar RMA", True, True, True),
            ("CU-08 · Operar Punto de Venta POS + Corte X + Ticket 80mm", False, True, False),
            ("CU-09 · Controlar Kardex por SKU/barras y cupones", False, True, False),
            ("CU-10 · Despachar pedidos (PREPARING->SHIPPED/PIN->DELIVERED)", False, True, False),
            ("CU-11 · CRUD Productos (PNG), Categorías y Factura Global", False, True, True),
            ("CU-12 · Consultar Dashboard, CSV y Respaldo JSON/SQL", False, True, False),
        ]
        for idx, (label, a_cli, a_adm, a_ext) in enumerate(cases):
            cy = H - 52 - idx * 31
            c.setFillColor(colors.HexColor("#F8FAFC"))
            c.setStrokeColor(colors.HexColor("#475569"))
            c.ellipse(145, cy - 11.5, 495, cy + 11.5, fill=1, stroke=1)
            txt(320, cy - 2.5, label, 7.4)
            c.setStrokeColor(colors.HexColor("#64748B"))
            if a_cli:
                c.line(70, 295, 145, cy)
            if a_adm:
                c.line(570, 292, 495, cy)
            if a_ext:
                c.line(570, 102, 495, cy)

    elif kind == "er":
        txt(W / 2, H - 18, "Diagrama Entidad-Relación (14 Entidades · Delfi Store)", 11, True)
        ents = [
            (24, 415, 130, 52, "Category", ["id (PK)", "name (UQ)"]),
            (196, 400, 152, 70, "Product", ["id (PK), slug (UQ)", "title, price, inStock", "sizes[], gender, isActive"]),
            (390, 415, 136, 52, "ProductImage", ["id (PK)", "url, productId (FK)"]),
            (566, 405, 168, 66, "ProductVariant", ["id (PK), sku (UQ), barcode", "size, stock, reserved"]),
            (566, 268, 168, 74, "StockMovement", ["id (PK), type, quantity", "previousStock, newStock", "createdBy, createdAt"]),
            (24, 275, 136, 68, "DeliveryZone", ["id (PK), name (UQ)", "deliveryFee"]),
            (24, 140, 140, 82, "UserAddress", ["id (PK), address", "postalCode?, noStreet", "latitude?, longitude?"]),
            (24, 24, 140, 74, "User", ["id (PK), email (UQ)", "name, phone?, role", "password (bcrypt)"]),
            (215, 185, 178, 128, "Order", ["id (PK), channel (WEB/POS)", "status, paymentMethod", "subTotal, discount, tax", "deliveryFee, total, isPaid", "idempotencyKey, receiptNo", "carrier, tracking, deliveryPin"]),
            (215, 24, 160, 76, "OrderAddress", ["id (PK), address", "postalCode?, noStreet", "latitude?, longitude?"]),
            (422, 274, 114, 76, "OrderItem", ["id (PK), size", "quantity, price", "sku?"]),
            (566, 150, 168, 76, "Coupon", ["code (UQ), type", "value, minOrderAmount", "maxUses, usedCount"]),
            (416, 24, 148, 84, "ReturnRequest", ["id (PK), reason", "resolution, status", "restockApproved"]),
            (590, 24, 148, 84, "InvoiceRequest", ["id (PK), folioFiscal (UQ)", "rfc, razonSocial, cp", "regimen, usoCfdi, xml"]),
        ]
        for x, y, w, h, title, lines in ents:
            box(x, y, w, h, title, lines, title_fill="#DBEAFE" if title in ("Order", "Product", "User") else "#E2E8F0")

        # Relaciones limpias sin cruzar cajas
        rels = [
            ((154, 441), (196, 441), "1 : N"),
            ((348, 441), (390, 441), "1 : N"),
            ((348, 412), (566, 412), "1 : N"),
            ((650, 405), (650, 342), "1 : N"),
            ((348, 400), (566, 330), "1 : N"),
            ((92, 275), (92, 222), "1 : N"),
            ((92, 140), (92, 98), "1 : 1"),
            ((164, 70), (215, 200), "1 : N"),
            ((295, 185), (295, 100), "1 : 1"),
            ((160, 285), (215, 62), "1 : N"),
            ((393, 290), (422, 300), "1 : N"),
            ((460, 350), (348, 405), "N : 1"),
            ((393, 238), (566, 280), "1 : N"),
            ((393, 202), (566, 188), "1 : N"),
            ((375, 185), (465, 108), "1 : N"),
            ((393, 190), (590, 96), "1 : 1"),
        ]
        for p1, p2, lbl in rels:
            arrow(p1, p2, lbl, dy=3, color="#475569")

    elif kind == "relational":
        txt(W / 2, H - 18, "Modelo Relacional PostgreSQL 17 (14 Tablas · prisma/schema.prisma)", 11, True)
        # 3 columnas x 5 filas organizadas
        tables = [
            ("Category", ["PK id (uuid)", "UQ name (varchar)"]),
            ("Product", ["PK id (uuid), FK categoryId", "title, slug (UQ), price, inStock", "sizes[], gender, isActive"]),
            ("ProductImage", ["PK id (serial int)", "FK productId -> Product", "url (text)"]),
            ("ProductVariant", ["PK id, FK productId", "size, UQ sku, UQ barcode", "stock, reserved, weightGrams"]),
            ("StockMovement", ["PK id, FK productId, FK variantId?", "FK orderId?, type, quantity", "previousStock, newStock, createdBy"]),
            ("User", ["PK id (uuid), UQ email", "name, phone?, password", "role (admin/user)"]),
            ("DeliveryZone", ["PK id (uuid), UQ name", "deliveryFee (float)"]),
            ("UserAddress", ["PK id, UQ/FK userId -> User", "FK zoneId -> DeliveryZone", "address, noStreetName, lat, lng"]),
            ("Order", ["PK id, FK userId -> User", "channel, status, paymentMethod", "total, discount, deliveryPin", "UQ(userId, idempotencyKey)"]),
            ("OrderItem", ["PK id, FK orderId -> Order", "FK productId -> Product", "quantity, price, size, sku?"]),
            ("OrderAddress", ["PK id, UQ/FK orderId -> Order", "FK zoneId -> DeliveryZone", "address, noStreetName, lat, lng"]),
            ("Coupon", ["PK id, UQ code", "type, value, minOrderAmount", "maxUses?, usedCount, isActive"]),
            ("ReturnRequest", ["PK id, FK orderId, FK userId", "reason, resolution, status", "restockApproved, adminNotes"]),
            ("InvoiceRequest", ["PK id, UQ/FK orderId?", "UQ folioFiscal, rfc, regimen", "usoCfdi, isGlobal, xmlContent"]),
        ]
        col_w, row_h = 228, 84
        for idx, (tname, cols) in enumerate(tables):
            col = idx % 3
            row = idx // 3
            x = 22 + col * 244
            y = H - 114 - row * 94
            box(x, y, col_w, row_h, tname, cols, title_fill="#E0E7FF" if "Order" in tname or "Product" in tname else "#E2E8F0")

        txt(W / 2, 18, "RLS (Row Level Security) habilitado en 14/14 tablas en Supabase Cloud · Backfill sin discrepancias de stock", 7.8, True, "#334155")

    elif kind == "state":
        txt(W / 2, H - 18, "Diagrama de Estados del Pedido y Subflujo Posventa (RMA)", 10.5, True)
        c.setFillColor(colors.HexColor("#0F172A"))
        c.circle(86, 360, 7, fill=1)
        box(18, 252, 152, 62, "PENDING_PAYMENT", ["Stock descontado (SKU)", "Efectivo/SPEI/Term./Online"], fill="#FEF3C7", border="#B45309", title_fill="#FDE68A")
        box(242, 252, 156, 62, "PREPARING", ["En preparación", "isPaid=true si Online/SPEI"], fill="#DBEAFE", border="#1D4ED8", title_fill="#BFDBFE")
        box(462, 252, 160, 62, "SHIPPED", ["En camino (Tlapa/guía)", "deliveryPin 4 dígitos"], fill="#E0E7FF", border="#4338CA", title_fill="#C7D2FE")
        box(462, 118, 160, 62, "DELIVERED", ["Entregado y cobrado", "isPaid=true, deliveredAt"], fill="#DCFCE7", border="#15803D", title_fill="#BBF7D0")
        box(18, 118, 152, 62, "CANCELLED", ["Orden cancelada", "stockRestored=true (1x)"], fill="#FEE2E2", border="#B91C1C", title_fill="#FECACA")

        arrow((86, 353), (86, 314), "placeOrder() / POS", 4)
        arrow((170, 283), (242, 283), "Pago / Prepara", 8)
        arrow((398, 283), (462, 283), "Despachar", 8)
        arrow((542, 252), (542, 180), "Entregar + PIN", 4)
        arrow((94, 252), (94, 180), "Cliente o Admin cancela", 4)
        arrow((242, 258), (170, 174), "Admin cancela", 6)
        arrow((462, 256), (170, 148), "Admin cancela en tránsito", 4)

        # Subflujo RMA + OrderLiveSync
        box(18, 20, 268, 62, "Sincronización en vivo (OrderLiveSync)", ["GET /api/orders/[id]/status (cada 2 s)", "Refresco automático en iPhone/Web sin recargar"], fill="#EFF6FF", border="#1D4ED8", title_fill="#DBEAFE")
        box(322, 20, 300, 62, "Subflujo RMA (ReturnRequest tras DELIVERED)", ["REQUESTED -> APPROVED / REJECTED -> COMPLETED", "Si restockApproved=true => Kardex RETURN_IN"], fill="#F3E8FF", border="#7E22CE", title_fill="#E9D5FF")
        arrow((542, 118), (500, 82), "Solicitar devolución", 4, dashed=True)

    elif kind == "collaboration":
        txt(W / 2, H - 18, "Diagrama de Colaboración UML · Compra Electrónica, Pago y Sincronización", 10.5, True)
        nodes = [
            (40, 350, 140, 52, "1: Cliente (iPhone/Web)", ["Usuario autenticado"]),
            (295, 350, 165, 52, "2: Checkout & Recibo UI", ["PlaceOrder / OnlineGateway"]),
            (555, 350, 165, 52, "3: placeOrder / CreateSession", ["Actions & API Routes"]),
            (555, 195, 165, 58, "4: Prisma + PostgreSQL", ["Order, ProductVariant", "StockMovement, Coupon"]),
            (295, 195, 165, 58, "5: Stripe Test / Simulador", ["Checkout Session + HMAC", "Validación Luhn / 3DS"]),
            (40, 195, 145, 58, "6: OrderLiveSync", ["Polling /api/.../status", "Cada 2 s sin recarga"]),
            (285, 34, 230, 56, "7: Admin Panel & Facturación CFDI", ["Despacho SHIPPED+PIN, DELIVERED, XML 4.0"]),
        ]
        for x, y, w, h, title, lines in nodes:
            box(x, y, w, h, title, lines, title_fill="#E0E7FF" if title.startswith(("1:", "7:")) else "#E2E8F0")

        arrow((180, 382), (295, 382), "1.1 Cupón + Confirmar", 7)
        arrow((460, 382), (555, 382), "1.2 placeOrder(idempKey)", 7)
        arrow((637, 350), (637, 253), "1.3 $transaction + Stock", 6)
        arrow((555, 232), (460, 232), "2.1 Sesión MXN (42612 c)", 7)
        arrow((377, 253), (377, 350), "2.2 Redirige / Recibo 4242", 6)
        arrow((295, 222), (185, 222), "3.1 Webhook/Verify PREPARING", 7)
        arrow((112, 253), (112, 350), "4.1 Actualiza estado en iPhone", 6)
        arrow((410, 90), (555, 200), "5.1 SHIPPED(PIN) -> DELIVERED", 8)
        arrow((285, 68), (112, 195), "6.1 Notifica envío / CFDI", 6)
        arrow((505, 90), (645, 195), "7.1 Guarda InvoiceRequest", -12, dashed=True)

    else:  # sequence
        txt(W / 2, H - 18, "Diagrama de Secuencia UML · Ciclo Completo Compra, Pago y Despacho", 10.5, True)
        cols = [
            (72, "Cliente\n(iPhone PWA)"),
            (218, "Next.js App\n(Actions/API)"),
            (378, "PostgreSQL\n(Prisma ACID)"),
            (538, "Stripe Test /\nSimulador"),
            (684, "Admin\nTienda Ortiz"),
        ]
        top_y, bot_y = H - 68, 36
        for cx, lbl in cols:
            box(cx - 54, top_y, 108, 34, lbl.split("\n")[0], [lbl.split("\n")[1]], title_fill="#DBEAFE")
            c.saveState()
            c.setStrokeColor(colors.HexColor("#94A3B8"))
            c.setDash(3, 3)
            c.line(cx, top_y, cx, bot_y)
            c.restoreState()

        # Mensajes secuenciales
        msgs = [
            (0, 1, 412, "1: Selecciona producto, cupón y pago en línea", False),
            (1, 2, 386, "2: $transaction (descuento + StockMovement WEB_SALE_OUT)", False),
            (2, 1, 362, "3: Retorna Order PENDING_PAYMENT (idempotencyKey)", True),
            (1, 3, 336, "4: POST /create-session (amount_off en MXN)", False),
        ]
        for i1, i2, y, lbl, d in msgs:
            arrow((cols[i1][0], y), (cols[i2][0], y), lbl, 4, dashed=d)

        # Bloque alt Pago aprobado vs rechazado
        c.setStrokeColor(colors.HexColor("#475569"))
        c.rect(48, 212, 540, 108, fill=0, stroke=1)
        box(48, 304, 68, 16, "alt [Pago]", fill="#E2E8F0")
        arrow((cols[3][0], 292), (cols[1][0], 292), "5a: Rechazada -> registra paymentFailureReason (sigue pendiente)", True, "#B91C1C")
        c.setStrokeColor(colors.HexColor("#CBD5E1"))
        c.setDash(4, 2)
        c.line(48, 270, 588, 270)
        c.setDash()
        arrow((cols[3][0], 250), (cols[1][0], 250), "5b: Aprobada (Webhook HMAC / verify-session)", True, "#15803D")
        arrow((cols[1][0], 226), (cols[2][0], 226), "6: UPDATE status=PREPARING, isPaid=true, receiptNumber", False)

        # Loop live sync y despacho admin
        c.setStrokeColor(colors.HexColor("#1D4ED8"))
        c.rect(48, 146, 360, 52, fill=0, stroke=1)
        box(48, 182, 82, 16, "loop [cada 2 s]", fill="#DBEAFE", border="#1D4ED8")
        arrow((cols[0][0], 168), (cols[1][0], 168), "7: GET /api/orders/[id]/status -> Recibo actualizado", False, "#1D4ED8")

        arrow((cols[4][0], 122), (cols[2][0], 122), "8: Despachar SHIPPED (PIN) -> DELIVERED", False)
        arrow((cols[0][0], 92), (cols[1][0], 92), "9: Solicitar factura CFDI 4.0 (/facturar)", False)
        arrow((cols[1][0], 68), (cols[2][0], 68), "10: Guarda InvoiceRequest + descarga XML 4.0", False)

    c.showPage()
    c.save()
    pdf = pypdfium2.PdfDocument(buf.getvalue())
    out_png = io.BytesIO()
    pdf[0].render(scale=2.4).to_pil().save(out_png, format="PNG", optimize=True)
    out_png.seek(0)
    return out_png


def export_docx_to_pdf(docx_paths: Sequence[Path]) -> list[Path]:
    """Exporta una lista de DOCX a PDF en la misma carpeta usando Word COM en PowerShell 5.1."""
    paths = [Path(p).resolve() for p in docx_paths]
    pdf_paths = [p.with_suffix(".pdf") for p in paths]
    ps_items = ", ".join(f"'{str(p)}'" for p in paths)
    ps_script = (
        "$ErrorActionPreference = 'Stop'; "
        f"$files = @({ps_items}); "
        "$word = New-Object -ComObject Word.Application; "
        "$word.Visible = $false; "
        "$word.DisplayAlerts = 0; "
        "try { "
        "  foreach ($f in $files) { "
        "    $pdf = [System.IO.Path]::ChangeExtension($f, '.pdf'); "
        "    $doc = $word.Documents.Open($f, $false, $true); "
        "    $doc.Fields.Update() | Out-Null; "
        "    $doc.ExportAsFixedFormat($pdf, 17); "
        "    $doc.Close(0); "
        "    Write-Host ('PDF_OK:' + $pdf); "
        "  } "
        "} finally { "
        "  $word.Quit(); "
        "  [System.Runtime.Interopservices.Marshal]::ReleaseComObject($word) | Out-Null; "
        "}"
    )
    res = subprocess.run(
        ["powershell", "-NoProfile", "-Command", ps_script],
        capture_output=True,
        text=True,
        check=False,
    )
    if res.returncode != 0:
        raise RuntimeError(f"Word COM export failed:\n{res.stdout}\n{res.stderr}")
    return pdf_paths


def render_pdf_previews(
    pdf_path: Path,
    preview_dir: Path,
    pages: Sequence[int] | None = None,
    scale: float = 1.4,
) -> list[Path]:
    preview_dir.mkdir(parents=True, exist_ok=True)
    pdf = pypdfium2.PdfDocument(str(pdf_path))
    out_files = []
    try:
        total = len(pdf)
        target_indices = [p - 1 for p in pages if 1 <= p <= total] if pages else list(range(total))
        for idx in target_indices:
            out_p = preview_dir / f"{pdf_path.stem}_p{idx + 1:02d}.png"
            pdf[idx].render(scale=scale).to_pil().save(out_p, format="PNG", optimize=True)
            out_files.append(out_p)
    finally:
        pdf.close()
    return out_files


def find_heading_pages(pdf_path: Path, prefixes: Sequence[str], start_page: int = 2) -> dict[str, int]:
    """Busca el número de página real (1-based) de cada encabezado ignorando la tabla del Índice."""
    pdf = pypdfium2.PdfDocument(str(pdf_path))
    found: dict[str, int] = {}
    try:
        index_page = None
        for page_idx in range(start_page - 1, len(pdf)):
            text = pdf[page_idx].get_textpage().get_text_range()
            lines = [" ".join(ln.strip().split()) for ln in text.splitlines() if ln.strip()]
            for pref in prefixes:
                if pref.startswith("3.") and any(ln.startswith(pref) for ln in lines):
                    index_page = page_idx + 1
                if pref in ("1. Portada",):
                    found[pref] = 1
                elif pref in ("2. Introducción", "3. Índice de contenido"):
                    if pref not in found and any(ln.startswith(pref) for ln in lines):
                        found[pref] = page_idx + 1
                else:
                    if index_page is not None and (page_idx + 1) <= index_page:
                        continue
                    if pref not in found and any(ln.startswith(pref) for ln in lines):
                        found[pref] = page_idx + 1
    finally:
        pdf.close()
    return found


def package_and_sync_onedrive() -> dict[str, object]:
    """Empaqueta el código y evidencias para MacBook (sin .env ni node_modules) y copia todo a OneDrive UNIDAD 6."""
    import shutil
    import zipfile

    ONEDRIVE_U6.mkdir(parents=True, exist_ok=True)
    zip_path = OUT_DIR / "DelfiStore_Codigo_y_Evidencias_Mac.zip"
    include_dirs = [
        "src",
        "prisma",
        "public",
        "scripts",
        "docs/evidencias",
        "docs/continuidad",
        "docs/recursos",
    ]
    include_files = [
        "package.json",
        "package-lock.json",
        "next.config.mjs",
        "capacitor.config.ts",
        "tailwind.config.ts",
        "tsconfig.json",
        "postcss.config.mjs",
        "AGENTS.md",
    ]
    skip_parts = {"node_modules", ".next", ".git", "__pycache__", ".DS_Store"}

    with zipfile.ZipFile(zip_path, "w", compression=zipfile.ZIP_DEFLATED) as zf:
        for f in include_files:
            fp = ROOT / f
            if fp.is_file():
                zf.write(fp, f)
        for d in include_dirs:
            dp = ROOT / d
            if not dp.exists():
                continue
            for fp in sorted(dp.rglob("*")):
                if not fp.is_file():
                    continue
                if any(p in skip_parts or p.startswith(".env") for p in fp.parts):
                    continue
                if fp.name.endswith(".pyc"):
                    continue
                zf.write(fp, str(fp.relative_to(ROOT)).replace("\\", "/"))

    with zipfile.ZipFile(zip_path, "r") as zf:
        names = zf.namelist()
    if any(".env" in n.lower() for n in names if not n.endswith(".template")):
        raise RuntimeError("Se detectó un archivo .env dentro del ZIP; abortando por seguridad.")

    shutil.rmtree(OUT_DIR / "preview", ignore_errors=True)

    deliverables = [
        "CHEK_LISK_Imprimir_Docente.docx",
        "CHEK_LISK_Imprimir_Docente.pdf",
        "Guia_Defensa_Presencial_50_Puntos.docx",
        "Guia_Defensa_Presencial_50_Puntos.pdf",
        "Casarez_JoseLuis_U6_Act_17.docx",
        "Casarez_JoseLuis_U6_Act_17.pdf",
        "Casarez_JoseLuis_U6_Act_18.docx",
        "Casarez_JoseLuis_U6_Act_18.pdf",
        "Casarez_JoseLuis_U6_Act_19.docx",
        "Casarez_JoseLuis_U6_Act_19.pdf",
        "Casarez_JoseLuis_U6_Act_20.docx",
        "Casarez_JoseLuis_U6_Act_20.pdf",
        "DelfiStore_Codigo_y_Evidencias_Mac.zip",
    ]
    copied = []
    for fname in deliverables:
        src = OUT_DIR / fname
        dst = ONEDRIVE_U6 / fname
        shutil.copy2(src, dst)
        copied.append((fname, dst.stat().st_size))

    apk = ROOT / "output" / "apk" / "TiendaRopa-android.apk"
    if apk.exists():
        dst_apk = ONEDRIVE_U6 / apk.name
        shutil.copy2(apk, dst_apk)
        copied.append((apk.name, dst_apk.stat().st_size))

    return {"zip_files": len(names), "zip_bytes": zip_path.stat().st_size, "onedrive_files": copied}
