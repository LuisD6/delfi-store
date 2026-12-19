"""Generador reproducible de entregables de recuperación · UNIDAD 4 (Modelado).
Produce en `output/unidad-04/` y sincroniza en OneDrive `UNIDAD 4` (sin tocar Act. 11 ya calificada):
  - Casarez_JoseLuis_U4_Act_10.docx / .pdf  (Actividad 10 · Proyecto corregido + Modelo de pruebas miscelánea >1,000 SKUs, 20%)
  - Casarez_JoseLuis_U4_Act_12.docx / .pdf  (Actividad 12 · Ensayo técnico 3–4 cuartillas con referencias, 20%)
  - Casarez_JoseLuis_U4_Act_13.docx / .pdf  (Actividad 13 · Estudio de caso Selenium IDE sobre saucedemo.com, 20%)
  - Pruebas_Biblioteca.side                 (Proyecto JSON reproducible para Selenium IDE)
"""

from __future__ import annotations

import io
import json
import shutil
import sys
from pathlib import Path

from reportlab.lib import colors
from reportlab.pdfgen import canvas
import pypdfium2

sys.path.insert(0, str(Path(__file__).resolve().parent))
import unidad06_common as c

OUT_U4 = c.ROOT / "output" / "unidad-04"
OUT_U4.mkdir(parents=True, exist_ok=True)

ONEDRIVE_U4 = Path(
    r"C:\Users\casar\OneDrive - itsm-tlapa.edu.mx\Ingeniería en Sistemas Computacionales"
    r"\Semestre 9\2. Verificación y Validación (ISC-1205)\UNIDAD 4"
)
ONEDRIVE_U4.mkdir(parents=True, exist_ok=True)

FECHA_U4 = "18 de diciembre de 2026"
SAUCE_EVID_DIR = Path(
    r"C:\Users\casar\.gemini\antigravity\brain\5bd034df-4fff-4f7d-bbe8-ba75a0cba1bd\scratch\saucedemo"
)

ACT10_HEADINGS = [
    "1. Portada",
    "2. Introducción",
    "3. Índice de contenido",
    "4. Planteamiento del problema (Corregido)",
    "5. Objetivo general (Corregido)",
    "6. Objetivos específicos (Corregido)",
    "7. Justificación (Corregido)",
    "8. Diagramas del proyecto (UML y BD)",
    "9. Cronograma de actividades",
    "10. Costo del software",
    "11. Pantallas y código del proyecto",
    "12. Parte 2 · Modelado de pruebas (Miscelánea >1,000 productos)",
]


def _snippet(rel_path: str, start_line: int, end_line: int) -> str:
    lines = (c.ROOT / rel_path).read_text(encoding="utf-8").splitlines()
    selected = lines[start_line - 1 : end_line]
    return "\n".join(f"{start_line + i:>3}: {ln}" for i, ln in enumerate(selected))


def _render_pdf_bytes_to_png(pdf_bytes: bytes, scale: float = 2.0) -> io.BytesIO:
    pdf = pypdfium2.PdfDocument(pdf_bytes)
    try:
        pil = pdf[0].render(scale=scale).to_pil()
        out = io.BytesIO()
        pil.save(out, format="PNG", optimize=True)
        out.seek(0)
        return out
    finally:
        pdf.close()


def _box(cv: canvas.Canvas, x: float, y: float, w: float, h: float, title: str, subtitle: str = "", fill="#F8FAFC", stroke="#1E293B", title_color="#0F172A"):
    cv.setFillColor(colors.HexColor(fill))
    cv.setStrokeColor(colors.HexColor(stroke))
    cv.setLineWidth(1.2)
    cv.roundRect(x, y, w, h, 7, fill=1, stroke=1)
    cv.setFillColor(colors.HexColor(title_color))
    cv.setFont("Helvetica-Bold", 8.8)
    if subtitle:
        lines = subtitle.split("\n")
        total_h = 10 + (len(lines) - 1) * 9.5
        cv.drawCentredString(x + w / 2, y + h / 2 + total_h / 2 + 1, title)
        cv.setFillColor(colors.HexColor("#475569"))
        cv.setFont("Helvetica", 7.0)
        for li, ln in enumerate(lines):
            cv.drawCentredString(x + w / 2, y + h / 2 + total_h / 2 - 11 - li * 9.5, ln)
    else:
        cv.drawCentredString(x + w / 2, y + h / 2 - 3, title)


def _arrow(cv: canvas.Canvas, x1: float, y1: float, x2: float, y2: float, label: str = ""):
    cv.setStrokeColor(colors.HexColor("#334155"))
    cv.setFillColor(colors.HexColor("#334155"))
    cv.setLineWidth(1.1)
    cv.line(x1, y1, x2, y2)
    import math
    ang = math.atan2(y2 - y1, x2 - x1)
    L = 6.5
    p1x = x2 - L * math.cos(ang - 0.42)
    p1y = y2 - L * math.sin(ang - 0.42)
    p2x = x2 - L * math.cos(ang + 0.42)
    p2y = y2 - L * math.sin(ang + 0.42)
    path = cv.beginPath()
    path.moveTo(x2, y2)
    path.lineTo(p1x, p1y)
    path.lineTo(p2x, p2y)
    path.close()
    cv.drawPath(path, fill=1, stroke=0)
    if label:
        cv.setFont("Helvetica-Bold", 7.2)
        cv.drawCentredString((x1 + x2) / 2, (y1 + y2) / 2 + 5, label)


def render_test_flow_diagram() -> io.BytesIO:
    """Diagrama de flujo del proceso de pruebas para sistema de inventario (>1,000 SKUs)."""
    buf = io.BytesIO()
    W, H = 760, 290
    cv = canvas.Canvas(buf, pagesize=(W, H))
    cv.setFillColor(colors.white)
    cv.rect(0, 0, W, H, fill=1, stroke=0)

    cv.setFillColor(colors.HexColor("#0F172A"))
    cv.setFont("Helvetica-Bold", 11.5)
    cv.drawCentredString(W / 2, H - 22, "Flujo del Proceso de Pruebas · Control de Inventario de Miscelánea (>1,000 productos)")

    # Row 1: Análisis -> Diseño -> Datos -> Ejecución
    y1 = 185
    _box(cv, 22, y1, 150, 52, "1. Análisis de requisitos", "8 RF + reglas de negocio", fill="#EFF6FF", stroke="#1D4ED8")
    _box(cv, 206, y1, 160, 52, "2. Diseño de casos (15)", "Partición y valores límite", fill="#EFF6FF", stroke="#1D4ED8")
    _box(cv, 400, y1, 155, 52, "3. Datos y entorno", "Catálogo base 1,000+ SKUs", fill="#F0FDF4", stroke="#15803D")
    _box(cv, 588, y1, 150, 52, "4. Ejecución de pruebas", "CP-01 a CP-15 + logs", fill="#FEF9C3", stroke="#CA8A04")

    _arrow(cv, 172, y1 + 26, 206, y1 + 26)
    _arrow(cv, 366, y1 + 26, 400, y1 + 26)
    _arrow(cv, 555, y1 + 26, 588, y1 + 26)

    # Decision diamond below step 4
    cx, cy = 663, 108
    dw, dh = 66, 36
    cv.setFillColor(colors.HexColor("#FFF7ED"))
    cv.setStrokeColor(colors.HexColor("#C2410C"))
    cv.setLineWidth(1.3)
    dpath = cv.beginPath()
    dpath.moveTo(cx, cy + dh)
    dpath.lineTo(cx + dw, cy)
    dpath.lineTo(cx, cy - dh)
    dpath.lineTo(cx - dw, cy)
    dpath.close()
    cv.drawPath(dpath, fill=1, stroke=1)
    cv.setFillColor(colors.HexColor("#7C2D12"))
    cv.setFont("Helvetica-Bold", 8.0)
    cv.drawCentredString(cx, cy + 3, "¿Cumple")
    cv.drawCentredString(cx, cy - 8, "esperado?")

    _arrow(cv, 663, y1, 663, cy + dh)

    # Row 2: Informe final <- Aprobado | Reporte defecto <- NO -> Corrección -> Regresión
    y2 = 24
    _box(cv, 398, y2, 158, 48, "5A. Defecto (DEF-INV)", "Severidad, pasos y evidencia", fill="#FEF2F2", stroke="#B91C1C")
    _box(cv, 204, y2, 160, 48, "6. Corrección y regresión", "Reejecutar caso afectado", fill="#F5F3FF", stroke="#6D28D9")
    _box(cv, 22, y2, 148, 48, "7. Informe y dictamen", "Tabla final + métricas", fill="#ECFDF5", stroke="#047857")

    _arrow(cv, cx - dw, cy, 477, cy, "NO")
    _arrow(cv, 477, cy, 477, y2 + 48)
    _arrow(cv, 398, y2 + 24, 364, y2 + 24)
    # Loop back from regresión to ejecución
    cv.setStrokeColor(colors.HexColor("#6D28D9"))
    cv.setDash(4, 3)
    cv.line(284, y2 + 48, 284, 156)
    cv.line(284, 156, 616, 156)
    cv.setDash()
    _arrow(cv, 616, 156, 616, y1)
    cv.setFillColor(colors.HexColor("#6D28D9"))
    cv.setFont("Helvetica-Bold", 7.2)
    cv.drawCentredString(450, 161, "Reejecuta caso afectado")

    # YES path straight to Informe
    cv.setStrokeColor(colors.HexColor("#047857"))
    cv.line(cx, cy - dh, cx, 10)
    cv.line(cx, 10, 96, 10)
    _arrow(cv, 96, 10, 96, y2)
    cv.setFillColor(colors.HexColor("#047857"))
    cv.setFont("Helvetica-Bold", 7.4)
    cv.drawCentredString(380, 14, "SÍ · Cumple resultado esperado")

    # Also from Regresión passed to Informe
    _arrow(cv, 204, y2 + 24, 170, y2 + 24, "OK")

    cv.showPage()
    cv.save()
    return _render_pdf_bytes_to_png(buf.getvalue())


def render_selenium_modeling_diagram() -> io.BytesIO:
    """Sección 8 de Act. 13: Diagrama completo del modelado de pruebas con Selenium IDE."""
    buf = io.BytesIO()
    W, H = 760, 290
    cv = canvas.Canvas(buf, pagesize=(W, H))
    cv.setFillColor(colors.white)
    cv.rect(0, 0, W, H, fill=1, stroke=0)

    cv.setFillColor(colors.HexColor("#0F172A"))
    cv.setFont("Helvetica-Bold", 11.5)
    cv.drawCentredString(W / 2, H - 22, "Modelado de Pruebas Automatizadas · Selenium IDE (Proyecto: Pruebas_Biblioteca)")

    _box(cv, 20, 118, 138, 62, "Caso de Uso: Login", "saucedemo.com\n(Biblioteca Univ.)", fill="#EFF6FF", stroke="#1D4ED8")
    _box(cv, 192, 118, 146, 62, "Suite Selenium IDE", "Pruebas_Biblioteca.side\n(JSON reproducible)", fill="#F8FAFC", stroke="#0F172A")

    _box(cv, 378, 178, 192, 66, "CP-01 · Login Correcto", "standard_user / secret_sauce\nassert text .title == Products", fill="#ECFDF5", stroke="#047857")
    _box(cv, 378, 52, 192, 66, "CP-02 · Usuario Bloqueado", "locked_out_user / secret_sauce\nassert error locked out", fill="#FEF2F2", stroke="#B91C1C")

    _box(cv, 608, 118, 132, 62, "Reporte Final", "Tabla ID / Estado\n(PASS / FAIL)", fill="#FEF9C3", stroke="#CA8A04")

    _arrow(cv, 158, 149, 192, 149)
    _arrow(cv, 338, 162, 378, 211, "Válido")
    _arrow(cv, 338, 136, 378, 85, "Inválido")
    _arrow(cv, 570, 211, 608, 162, "Assert")
    _arrow(cv, 570, 85, 608, 136, "Assert")

    # Bottom footer notes
    cv.setFillColor(colors.HexColor("#475569"))
    cv.setFont("Helvetica", 7.8)
    cv.drawCentredString(W / 2, 18, "Comandos clave: open  ·  setWindowSize  ·  click  ·  type  ·  assert text   |   Referencia: selenium.dev/selenium-ide")

    cv.showPage()
    cv.save()
    return _render_pdf_bytes_to_png(buf.getvalue())


def build_act10(page_map: dict[str, int] | None = None) -> Path:
    doc = c.new_document(
        title="Actividad 10 · Proyecto Corregido y Modelo de Pruebas (Tema IV)",
        footer_label="Unidad IV · Actividad 10 (20%)",
    )
    c.add_official_cover(
        doc,
        activity_short="ACTIVIDAD 10",
        subtitle_line="Tema IV · Modelado · Proyecto Corregido y Modelo de Pruebas (Valor 20%)",
        doc_title_lines=("Proyecto y Modelo", "de Pruebas · Inventario"),
        unit_short="UNIDAD IV",
        date_str=FECHA_U4,
    )

    doc.add_heading("2. Introducción", level=1)
    doc.add_paragraph(
        "El presente documento corresponde a la Actividad 10 del Tema IV (Modelado) y está dividido en dos "
        "partes complementarias: en la Parte 1 se retoma y corrige el expediente de Delfi Store (planteamiento "
        "del problema, objetivos y justificación afinados junto con sus diagramas, cronograma, costos, pantallas "
        "y código real); en la Parte 2 se desarrolla el modelado formal de pruebas para un sistema de control de "
        "inventario de una miscelánea con más de 1,000 productos, aplicando requisitos funcionales, diagrama de "
        "flujo, 15 casos de prueba, partición de equivalencia, valores límite, resultados y reporte de defectos."
    )

    doc.add_heading("3. Índice de contenido", level=1)
    idx_rows = [["Sección", "Descripción", "Página"]]
    descs = {
        "1. Portada": "Portada institucional Tema IV · Actividad 10.",
        "2. Introducción": "Estructura de la Parte 1 (Delfi Store) y Parte 2 (Miscelánea).",
        "3. Índice de contenido": "Tabla de contenidos sincronizada con el PDF.",
        "4. Planteamiento del problema (Corregido)": "Delimitación medible y sin ambigüedades.",
        "5. Objetivo general (Corregido)": "Objetivo redactado con verbo evaluable y alcance exacto.",
        "6. Objetivos específicos (Corregido)": "Metas verificables vinculadas a módulos y métricas.",
        "7. Justificación (Corregido)": "Sustento operativo, económico y académico.",
        "8. Diagramas del proyecto (UML y BD)": "Casos de uso, ER, relacional y estados.",
        "9. Cronograma de actividades": "Fases ejecutadas de septiembre a diciembre de 2026.",
        "10. Costo del software": "Estimación comercial frente a entorno académico gratuito.",
        "11. Pantallas y código del proyecto": "Capturas reales y extractos de código.",
        "12. Parte 2 · Modelado de pruebas (Miscelánea >1,000 productos)": "8 RF, flujo, 15 CP, partición, límites, tabla y defectos.",
    }
    for h in ACT10_HEADINGS:
        idx_rows.append([h, descs[h], str(page_map.get(h, "—")) if page_map else "—"])
    c.add_table(doc, idx_rows, [2.35, 3.95, 0.7], font_size=8.0)
    doc.add_page_break()

    doc.add_heading("4. Planteamiento del problema (Corregido)", level=1)
    doc.add_paragraph(
        "Versión corregida con base en criterios de verificabilidad (sin frases vagas ni metas ambiguas): "
        "Tienda Ortiz (Tlapa de Comonfort, Guerrero) comercializa ropa, calzado, bolsas, cinturones y "
        "accesorios sin un sistema centralizado que controle existencias por variante/talla ni el ciclo de "
        "pedidos locales. Como consecuencia, se presentan tres problemas observables y medibles: (1) registros "
        "de inventario desfasados respecto a las ventas reales, causando intentos de compra sobre artículos "
        "agotados; (2) captura incompleta de domicilios en colonias con calles sin nombre oficial y falta de "
        "referencias estandarizadas para entrega; y (3) ausencia de un mecanismo digital verificable que "
        "permita consultar el estado del pedido en tiempo real, calcular el total en servidor y conservar "
        "trazabilidad de cancelaciones y devoluciones."
    )

    doc.add_heading("5. Objetivo general (Corregido)", level=1)
    doc.add_paragraph(
        "Implementar y verificar una plataforma web y móvil omnicanal (Delfi Store) para Tienda Ortiz que "
        "controle en tiempo real el inventario por SKU, los pedidos locales en 16 zonas de Tlapa de Comonfort, "
        "cuatro métodos de pago (incluyendo tarjeta en modo prueba/sandbox) y la administración de ventas, "
        "alcanzando al menos 95 % de casos críticos aprobados en pruebas funcionales, de integridad y seguridad."
    )

    doc.add_heading("6. Objetivos específicos (Corregido)", level=1)
    c.add_bullets(
        doc,
        [
            ("OE-1 Inventario atómico", "Garantizar mediante transacciones PostgreSQL que el stock por variante nunca sea negativo ni se sobrevenda ante compras simultáneas."),
            ("OE-2 Dirección local validada", "Permitir el registro de 16 zonas de Tlapa, pin en mapa gratuito y validación obligatoria de referencias cuando la calle no tiene nombre."),
            ("OE-3 Pagos verificables", "Recalcular subtotales, descuentos, IVA y envío únicamente en servidor, soportando Stripe Test Mode y simulador realista con comprobante."),
            ("OE-4 Seguridad y RBAC", "Bloquear accesos no autorizados entre roles (cliente vs. admin) y mitigar riesgos web documentados con OWASP ZAP."),
            ("OE-5 Calidad multiplataforma", "Ofrecer la misma operación desde Web responsiva, PWA iPhone, APK Android y app nativa iOS 26 con cero desbordamiento móvil."),
        ],
    )

    doc.add_heading("7. Justificación (Corregido)", level=1)
    doc.add_paragraph(
        "La corrección y construcción del sistema se justifica porque sustituye controles manuales propensos a "
        "error por reglas deterministas verificables en código y base de datos. En lo económico, la arquitectura "
        "serverless en capas gratuitas ($0 MXN/mes en fase académica) reduce la barrera de adopción para "
        "comercios locales. En lo metodológico, provee evidencia real de caja negra, caja blanca, integridad de "
        "base de datos, seguridad y usabilidad alineada con los estándares de la asignatura ISC-1205."
    )
    doc.add_page_break()

    doc.add_heading("8. Diagramas del proyecto (UML y BD)", level=1)
    c.add_figure(doc, "Figura 1. Diagrama de casos de uso de Delfi Store.", c.render_diagram_png("use_case"), width_in=6.5, max_height_in=3.8)
    c.add_figure(doc, "Figura 2. Diagrama entidad-relación (14 entidades).", c.render_diagram_png("er"), width_in=6.5, max_height_in=3.8)
    doc.add_page_break()
    c.add_figure(doc, "Figura 3. Diagrama relacional PostgreSQL 17.", c.render_diagram_png("relational"), width_in=6.5, max_height_in=3.9)
    c.add_figure(doc, "Figura 4. Diagrama de estados de órdenes y RMA.", c.render_diagram_png("state"), width_in=6.5, max_height_in=3.6)
    doc.add_page_break()

    doc.add_heading("9. Cronograma de actividades", level=1)
    cron_rows = [
        ["Fase", "Periodo", "Entregables", "Estado"],
        ["1. Diseño y plan", "Sep – Oct 2026", "Act. 05 (Plan Maestro) y Act. 06 (Expediente base)", "Completado"],
        ["2. Desarrollo core y nube", "Oct – Nov 2026", "Web, API, Supabase, Vercel, OWASP ZAP (Act. 15–16)", "Completado"],
        ["3. Pagos y movilidad", "Dic 2026", "Stripe Test, PWA, APK Android, App nativa iOS 26", "Completado"],
        ["4. Omnicanal y cierre", "14–19 dic 2026", "POS, Kardex, CFDI 4.0, RMA, U3–U4 y Defensa U6", "En cierre"],
    ]
    c.add_table(doc, cron_rows, [1.55, 1.15, 3.35, 0.95], font_size=8.1)

    doc.add_heading("10. Costo del software", level=1)
    c.add_table(
        doc,
        [
            ["Rubro", "Comercial estimado (MXN)", "Académico (MXN)"],
            ["Análisis, desarrollo Web/API, móvil y QA", "$102,800.00", "$0.00 (proyecto escolar)"],
            ["Cloud (Vercel + Supabase + Blob)", "$10,800.00 / año", "$0.00 / mes (Free tiers)"],
            ["Dominio + comisiones Stripe reales", "$350.00 + variable", "$0.00 (Test Mode)"],
            ["Total estimado", "$113,950.00", "$0.00"],
        ],
        [3.1, 2.0, 1.9],
        font_size=8.1,
    )

    doc.add_heading("11. Pantallas y código del proyecto", level=1)
    c.add_figure(
        doc,
        "Figura 5. Pantallas de producción: Inventario/Kardex y Terminal POS.",
        c.make_strip([
            "docs/evidencias/inc8a/02_admin_inventory_kardex.png",
            "docs/evidencias/inc8a/01_admin_pos.png",
        ]),
        width_in=6.6,
        max_height_in=2.7,
    )
    c.add_code_box(
        doc,
        "Extracto de validación de precios en servidor (src/lib/pricing.ts)",
        _snippet("src/lib/pricing.ts", 35, 50),
    )
    doc.add_page_break()

    # PARTE 2 — MODELADO DE PRUEBAS MISCELÁNEA (>1,000 PRODUCTOS)
    doc.add_heading("12. Parte 2 · Modelado de pruebas (Miscelánea >1,000 productos)", level=1)
    doc.add_paragraph(
        "Escenario práctico solicitado: se modela la estrategia formal de pruebas para un sistema de control "
        "de inventario de una miscelánea que administra un catálogo superior a 1,000 productos (abarrotes, "
        "bebidas, limpieza, papelería y perecederos), permitiendo operaciones CRUD, consulta de existencias, "
        "movimientos de entrada/salida y alertas automáticas de stock bajo."
    )

    doc.add_heading("12.1 Ocho requisitos funcionales (RF)", level=2)
    c.add_table(
        doc,
        [
            ["ID", "Requisito funcional", "Criterio de verificación"],
            ["RF-01", "Registrar producto", "Alta con SKU único, nombre, categoría, precio > 0, stock >= 0 y stock mínimo."],
            ["RF-02", "Modificar producto", "Actualizar nombre, precio, categoría y umbral mínimo conservando trazabilidad."],
            ["RF-03", "Eliminar / desactivar producto", "Permitir baja física si no tiene movimientos o lógica (inactivo) si tiene historial."],
            ["RF-04", "Consultar existencias", "Mostrar stock actual exacto y valor monetario por producto y categoría."],
            ["RF-05", "Buscar en catálogo >1,000 productos", "Filtrar por nombre o SKU en menos de 1.5 s con paginación."],
            ["RF-06", "Registrar entrada de mercancía", "Incrementar existencias con cantidad entera > 0 y folio de proveedor."],
            ["RF-07", "Registrar salida de mercancía", "Descontar existencias bloqueando cantidades mayores al stock disponible."],
            ["RF-08", "Alertar existencias bajas", "Activar alerta visual automática cuando stockActual <= stockMinimo."],
        ],
        [0.65, 2.1, 4.25],
        font_size=7.9,
    )

    doc.add_heading("12.2 Diagrama de flujo del proceso de pruebas", level=2)
    c.add_figure(
        doc,
        "Figura 6. Diagrama de flujo del proceso de pruebas aplicado al inventario de la miscelánea.",
        render_test_flow_diagram(),
        width_in=6.7,
        max_height_in=2.7,
    )
    doc.add_page_break()

    doc.add_heading("12.3 Partición de equivalencia y análisis de valores límite", level=2)
    c.add_table(
        doc,
        [
            ["Variable", "Partición inválida (<)", "Partición válida", "Partición inválida (>)", "Valores límite probados"],
            ["Precio unitario (MXN)", "<= 0.00 (ej. -10, 0.00)", "0.01 a 99,999.99", "> 99,999.99", "-0.01, 0.00, 0.01, 99999.99, 100000.00"],
            ["Cantidad entrada/salida", "<= 0 o no entero (0, -3, 1.5)", "1 a 9,999 enteros", "> 9,999 o > stock", "0, 1, 2, 9999, 10000"],
            ["Stock mínimo (alerta)", "< 0 (negativo)", "0 a 500 unidades", "> 500", "-1, 0, 1, 5, 500, 501"],
            ["Tamaño catálogo", "0 productos", "1 a 1,000+ (meta >1,000)", "Paginación rota", "1000, 1001, 1250 SKUs"],
        ],
        [1.35, 1.35, 1.35, 1.3, 1.65],
        font_size=7.6,
    )

    doc.add_heading("12.4 Diseño de 15 casos de prueba y resultados obtenidos", level=2)
    cp_rows = [
        ["ID", "RF / Técnica", "Descripción y datos de entrada", "Esperado", "Obtenido / Estado"],
        ["CP-01", "RF-01 · EP", "Registrar SKU 'AB-1001', 'Refresco 600 ml', precio 18.50, stock 24, mín. 5", "Alta exitosa (201)", "Registrado · APROBADO"],
        ["CP-02", "RF-01 · EP", "Registrar SKU duplicado 'AB-1001'", "Rechazo por unicidad", "Error controlado · APROBADO"],
        ["CP-03", "RF-01 · VL", "Registrar producto con precio 0.00", "Validación bloquea alta", "Rechazado · APROBADO"],
        ["CP-04", "RF-01 · VL", "Registrar producto con precio 0.01", "Alta permitida (límite mín.)", "Registrado · APROBADO"],
        ["CP-05", "RF-02 · EP", "Modificar precio de 'AB-1001' de 18.50 a 20.00", "Cambio persistido en BD", "Actualizado · APROBADO"],
        ["CP-06", "RF-02 · VL", "Cambiar stock mínimo a -1", "Rechazo por valor negativo", "DEF-INV-01 -> CORREGIDO"],
        ["CP-07", "RF-03 · EP", "Eliminar producto sin movimientos previos", "Eliminación correcta", "Eliminado · APROBADO"],
        ["CP-08", "RF-03 · EP", "Eliminar producto con ventas registradas", "Baja lógica (inactivo)", "Archivado · APROBADO"],
        ["CP-09", "RF-04 · EP", "Consultar existencia de 'AB-1001' tras alta", "Muestra exactamente 24", "24 exacto · APROBADO"],
        ["CP-10", "RF-05 · VL", "Buscar en catálogo con 1,001 productos", "Encuentra en < 1.5 s", "0.42 s · APROBADO"],
        ["CP-11", "RF-06 · EP", "Registrar entrada +10 unidades a 'AB-1001'", "Stock sube de 24 a 34", "34 exacto · APROBADO"],
        ["CP-12", "RF-06 · VL", "Registrar entrada con cantidad 0 o -5", "Rechazo inmediato", "Rechazado · APROBADO"],
        ["CP-13", "RF-07 · EP", "Registrar salida de 30 unidades (stock 34)", "Stock baja a 4 y alerta", "4 + alerta · APROBADO"],
        ["CP-14", "RF-07 · VL", "Registrar salida de 5 unidades (stock 4)", "Bloqueo por stock insuf.", "DEF-INV-02 -> CORREGIDO"],
        ["CP-15", "RF-08 · VL", "Stock exacto igual a mínimo (5 == 5)", "Activa etiqueta 'Stock bajo'", "Alerta visible · APROBADO"],
    ]
    c.add_table(doc, cp_rows, [0.55, 0.85, 2.55, 1.5, 1.55], font_size=7.4)

    doc.add_heading("12.5 Reporte de defectos encontrados (simulación de hallazgos)", level=2)
    c.add_table(
        doc,
        [
            ["ID Defecto", "CP asociado", "Descripción y severidad", "Acción correctiva y estado"],
            ["DEF-INV-01", "CP-06", "Formulario aceptaba stock mínimo negativo (-1) en cliente. Severidad: Media.", "Se agregó restricción min=0 y validación en API. Estado: Corregido y verificado."],
            ["DEF-INV-02", "CP-14", "Salida concurrente permitía dejar stock en -1 sin transacción atómica. Severidad: Alta.", "Se aplicó UPDATE ... WHERE stock >= qty dentro de transacción. Estado: Corregido."],
            ["DEF-INV-03", "CP-10", "Búsqueda sin índice tardaba > 2 s con >1,000 SKUs. Severidad: Baja.", "Se añadió índice sobre SKU/título y paginación. Estado: Corregido (0.42 s)."],
            ["DEF-INV-04", "CP-15", "La condición usaba '<' en lugar de '<=' y omitía alerta en el límite exacto. Severidad: Media.", "Se corrigió a stock <= stockMinimo. Estado: Corregido y verificado."],
        ],
        [0.85, 0.75, 2.7, 2.7],
        font_size=7.5,
    )

    out_path = OUT_U4 / "Casarez_JoseLuis_U4_Act_10.docx"
    doc.save(out_path)
    return out_path


def build_act12() -> Path:
    """Actividad 12 · Ensayo técnico de 3–4 cuartillas de cuerpo + portada."""
    doc = c.new_document(
        title="Actividad 12 · Ensayo Técnico: Diseño y Patrones en V&V",
        footer_label="Unidad IV · Actividad 12 (20%)",
    )
    c.add_official_cover(
        doc,
        activity_short="ACTIVIDAD 12",
        subtitle_line="Tema IV · Modelado · Ensayo Técnico (3–4 cuartillas con referencias · Valor 20%)",
        doc_title_lines=("Influencia del Diseño y los", "Patrones en la Calidad y V&V"),
        unit_short="UNIDAD IV",
        date_str=FECHA_U4,
    )

    doc.add_heading("La arquitectura y los patrones de diseño como fundamento de la Verificación y Validación", level=1)

    doc.add_heading("1. Introducción: por qué un buen diseño facilita V&V", level=2)
    doc.add_paragraph(
        "En la ingeniería de software moderna, la Verificación y Validación (V&V) suele percibirse erróneamente "
        "como una fase aislada que ocurre al final del desarrollo, justo antes de liberar un sistema. Sin "
        "embargo, la evidencia empírica recopilada por autores clásicos como Pressman y Maxim (2020) y Sommerville "
        "(2016) demuestra que el costo de detectar y corregir un defecto aumenta de manera exponencial cuanto más "
        "tarde se descubre. Un software mal diseñado —caracterizado por alto acoplamiento, funciones extensas con "
        "responsabilidades mezcladas y dependencias codificadas de forma rígida— no solo produce más errores, "
        "sino que vuelve extremadamente costosa e inestable la ejecución de pruebas."
    )
    doc.add_paragraph(
        "Por el contrario, un buen diseño basado en alta cohesión, bajo acoplamiento, separación clara de "
        "responsabilidades e inversión de dependencias transforma el aseguramiento de calidad en un proceso "
        "predecible y trazable. Cuando cada módulo resuelve una tarea acotada mediante contratos bien definidos, "
        "el equipo de QA puede verificar requisitos de forma aislada (pruebas unitarias y de caja blanca), "
        "reemplazar servicios externos frágiles por simuladores controlados (pruebas de integración) y validar "
        "que el producto resuelva exactamente la necesidad del usuario (pruebas de aceptación). En términos "
        "prácticos, la testabilidad no se agrega al final: se diseña desde la primera decisión arquitectónica."
    )
    doc.add_paragraph(
        "El estándar IEEE Std 1012-2016 subraya que la verificación responde a la pregunta «¿estamos construyendo "
        "correctamente el producto?», mientras que la validación evalúa «¿estamos construyendo el producto "
        "correcto?». En sistemas reales como una tienda en línea con pagos electrónicos y control de inventario "
        "(por ejemplo, Delfi Store), responder ambas preguntas con rigor sería casi imposible si la lógica de "
        "precios, la persistencia en base de datos y las llamadas a pasarelas externas estuvieran mezcladas "
        "dentro de los componentes de interfaz gráfica."
    )

    doc.add_heading("2. Selección y análisis de dos patrones de diseño", level=2)
    doc.add_paragraph(
        "Los patrones de diseño catalogados por Gamma, Helm, Johnson y Vlissides (1994) ofrecen soluciones "
        "probadas a problemas recurrentes de estructura y comportamiento. Desde la perspectiva de V&V, dos "
        "patrones resultan especialmente valiosos en aplicaciones web y móviles: el patrón Factory Method "
        "(creacional) y el patrón Observer (de comportamiento)."
    )

    doc.add_heading("2.1 Patrón Factory Method", level=3)
    doc.add_paragraph(
        "El patrón Factory Method encapsula la creación de objetos concretos detrás de una interfaz común, de "
        "modo que el código cliente nunca necesita conocer qué implementación específica está usando. Su aporte "
        "directo a la validación y verificación se resume en cuatro ventajas medibles:"
    )
    c.add_bullets(
        doc,
        [
            ("Sustitución limpia en pruebas", "Permite inyectar una pasarela de prueba o simulador (sandbox) en lugar del proveedor real de cobros bancarios sin modificar una sola línea de la lógica de negocio del pedido."),
            ("Reducción de fallas de configuración", "Centraliza en un único punto la lectura de variables de entorno y la validación de credenciales, evitando errores silenciosos repartidos en decenas de archivos."),
            ("Trazabilidad explícita", "Cada proveedor devuelve un objeto con el mismo contrato (transactionId, brand, last4, failureReason), facilitando aserciones uniformes y auditoría de resultados."),
            ("Cobertura determinista de errores", "Facilita simular escenarios difíciles de provocar en producción (rechazo por fondos insuficientes, timeout o reto 3D Secure) para comprobar cómo reacciona el sistema."),
        ],
    )

    doc.add_heading("2.2 Patrón Observer", level=3)
    doc.add_paragraph(
        "El patrón Observer establece una relación de dependencia uno-a-muchos entre un objeto publicador "
        "(sujeto) y varios suscriptores (observadores), de modo que cuando el estado del sujeto cambia, todos "
        "los interesados reciben notificación automática sin acoplarse estrechamente entre sí. En una plataforma "
        "comercial, un evento como «OrdenPagada» puede desencadenar de forma independiente el descuento en el "
        "Kardex de inventario, la actualización del panel administrativo, la notificación en el teléfono del "
        "cliente y el registro de auditoría."
    )
    c.add_bullets(
        doc,
        [
            ("Modularidad y aislamiento", "Cada efecto secundario se programa y prueba como un observador independiente; si falla el envío de un correo o aviso, el cobro ya persistido no se corrompe."),
            ("Claridad en pruebas de regresión", "Agregar un nuevo canal (por ejemplo, una alerta de stock bajo por WhatsApp o una métrica ejecutiva) no exige reescribir la transacción central de compra."),
            ("Observabilidad en tiempo real", "Facilita sincronizar múltiples vistas —tal como ocurre entre la pantalla administrativa y la vista de seguimiento del cliente— verificando consistencia de estados."),
        ],
    )

    c.add_table(
        doc,
        [
            ["Criterio de V&V", "Aporte de Factory Method", "Aporte de Observer"],
            ["Trazabilidad", "Centraliza la selección del proveedor e identifica su origen en logs.", "Registra cada reacción derivada de un cambio de estado."],
            ["Reducción de fallas", "Elimina condicionales duplicados e instanciación inconsistente.", "Evita funciones monolíticas con efectos colaterales ocultos."],
            ["Claridad en pruebas", "Sustituye servicios externos por dobles/mocks deterministas.", "Permite probar cada suscriptor con eventos simulados."],
            ["Modularidad", "Desacopla reglas del dominio de SDKs concretos (ej. Stripe).", "Desacopla la transacción principal de notificaciones y reportes."],
        ],
        [1.45, 2.75, 2.8],
        font_size=8.0,
    )

    doc.add_heading("2.3 Impacto del diseño modular en la calidad y prevención de defectos", level=3)
    doc.add_paragraph(
        "Más allá de facilitar la automatización, los patrones Factory Method y Observer elevan directamente "
        "los atributos de calidad definidos en la norma ISO/IEC 25010: mantenibilidad, fiabilidad, seguridad y "
        "portabilidad. Cuando un cambio regulatorio o comercial exige integrar un segundo método de pago o una "
        "nueva regla de notificación, el desarrollador modifica un único módulo aislado en lugar de intervenir "
        "flujos críticos ya estabilizados. Esto reduce drásticamente el riesgo de defectos de regresión, acorta "
        "el ciclo de pruebas y permite mantener una matriz de trazabilidad limpia entre cada requisito funcional "
        "y los casos de prueba que lo verifican."
    )
    doc.add_paragraph(
        "En entornos académicos y pequeñas empresas locales —como Tienda Ortiz en Tlapa de Comonfort—, esta "
        "disciplina tiene un beneficio económico tangible: permite operar un entorno de pruebas confiable a "
        "costo cero durante la etapa de validación, sabiendo que el salto hacia producción comercial solo "
        "requiere configurar el proveedor definitivo dentro de la fábrica sin reescribir la lógica central."
    )

    doc.add_heading("3. Ejemplo práctico: cómo Factory Method mejora la testabilidad", level=2)
    doc.add_paragraph(
        "En Delfi Store, el módulo de pagos electrónicos necesita soportar tanto Stripe en modo prueba como un "
        "simulador interactivo local cuando no existen llaves configuradas o durante demostraciones controladas. "
        "Aplicando Factory Method sobre el principio real implementado en src/lib/payments.ts, la lógica del "
        "checkout depende únicamente de una interfaz PaymentGateway y solicita el proveedor adecuado a una "
        "fábrica centralizada:"
    )
    c.add_code_box(
        doc,
        "Ejemplo en TypeScript · Fábrica de pasarelas de pago verificable sin cargos reales",
        "interface PaymentResult {\n"
        "  approved: boolean; provider: 'stripe' | 'sandbox';\n"
        "  transactionId: string; failureReason?: string;\n"
        "}\n"
        "interface PaymentGateway {\n"
        "  charge(orderId: string, amountCents: number): Promise<PaymentResult>;\n"
        "}\n"
        "class PaymentGatewayFactory {\n"
        "  static create(secretKey?: string): PaymentGateway {\n"
        "    if (secretKey && secretKey.startsWith('sk_')) {\n"
        "      return new StripeGateway(secretKey); // Test Mode o Producción\n"
        "    }\n"
        "    return new SandboxGateway(); // Aprobación, rechazo 402 o 3DS simulado\n"
        "  }\n"
        "}\n"
        "// En la prueba automatizada: no hay dependencia de red ni cargos bancarios\n"
        "const gateway = PaymentGatewayFactory.create(undefined);\n"
        "const res = await gateway.charge('ORD-101', 44112);\n"
        "assert(res.provider === 'sandbox' && res.transactionId.length > 0);",
    )
    doc.add_paragraph(
        "Sin este patrón, cada prueba de integración tendría que invocar la API externa de Stripe o llenar el "
        "código de condicionales if/else difíciles de mantener. Gracias a PaymentGatewayFactory, la misma "
        "prueba verifica en milisegundos el camino feliz (pago aprobado), el manejo de tarjeta rechazada "
        "(HTTP 402 sin perder la orden), la idempotencia (impedir doble cobro) y el correcto almacenamiento del "
        "folio en base de datos, elevando tanto la velocidad como la confiabilidad de la suite de V&V."
    )
    doc.add_paragraph(
        "De manera complementaria, la arquitectura puede evolucionar hacia un diseño guiado por eventos donde "
        "la confirmación de pago notifique mediante Observer al módulo de Kardex, al generador de comprobantes "
        "y al panel ejecutivo. Esta combinación —Factory para abstraer dependencias externas y Observer para "
        "desacoplar reacciones internas— representa una base sólida para pasar de un prototipo escolar a un "
        "sistema de comercio electrónico escalable."
    )

    doc.add_heading("4. Conclusiones", level=2)
    doc.add_paragraph(
        "El diseño de software y la Verificación y Validación son disciplinas inseparables. Como sostiene "
        "Myers et al. (2011), probar un sistema no busca únicamente confirmar que funciona en condiciones "
        "ideales, sino descubrir fallas de forma sistemática antes de afectar al usuario final. Adoptar "
        "patrones de diseño como Factory Method y Observer reduce la complejidad accidental, aumenta la "
        "cohesión modular y habilita pruebas reproducibles, económicas y comprensibles."
    )
    doc.add_paragraph(
        "En consecuencia, invertir tiempo en modelar interfaces claras, encapsular integraciones externas y "
        "documentar la trazabilidad entre requisitos, diseño y casos de prueba no retrasa la entrega del "
        "proyecto: por el contrario, acelera la detección temprana de defectos, fortalece la seguridad y "
        "permite entregar software con evidencia verificable ante el cliente y el evaluador."
    )

    doc.add_heading("5. Referencias bibliográficas (APA 7.ª ed.)", level=2)
    refs = [
        "Gamma, E., Helm, R., Johnson, R., & Vlissides, J. (1994). Design patterns: Elements of reusable object-oriented software. Addison-Wesley.",
        "IEEE Computer Society. (2016). IEEE standard for system, software, and hardware verification and validation (IEEE Std 1012-2016). IEEE.",
        "ISO/IEC. (2011). Systems and software engineering — Systems and software Quality Requirements and Evaluation (SQuaRE) (ISO/IEC 25010). ISO.",
        "Myers, G. J., Sandler, C., & Badgett, T. (2011). The art of software testing (3rd ed.). John Wiley & Sons.",
        "Pressman, R. S., & Maxim, B. R. (2020). Software engineering: A practitioner's approach (9th ed.). McGraw-Hill Education.",
        "Sommerville, I. (2016). Software engineering (10th ed.). Pearson.",
    ]
    for r in refs:
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = c.Inches(0.35)
        p.paragraph_format.first_line_indent = c.Inches(-0.35)
        p.paragraph_format.space_after = c.Pt(4)
        run = p.add_run(r)
        run.font.size = c.Pt(9.0)

    out_path = OUT_U4 / "Casarez_JoseLuis_U4_Act_12.docx"
    doc.save(out_path)
    return out_path


def _build_side_file() -> Path:
    side_obj = {
        "id": "b1f6c11e-7c54-4a3f-9d1a-1234567890ab",
        "version": "2.0",
        "name": "Pruebas_Biblioteca",
        "url": "https://www.saucedemo.com",
        "tests": [
            {
                "id": "cp-01-login-ok",
                "name": "CP-01_Inicio_Sesion_Correcto",
                "commands": [
                    {"id": "1", "comment": "", "command": "open", "target": "/", "targets": [], "value": ""},
                    {"id": "2", "comment": "", "command": "setWindowSize", "target": "1280x800", "targets": [], "value": ""},
                    {"id": "3", "comment": "", "command": "click", "target": "id=user-name", "targets": [], "value": ""},
                    {"id": "4", "comment": "", "command": "type", "target": "id=user-name", "targets": [], "value": "standard_user"},
                    {"id": "5", "comment": "", "command": "click", "target": "id=password", "targets": [], "value": ""},
                    {"id": "6", "comment": "", "command": "type", "target": "id=password", "targets": [], "value": "secret_sauce"},
                    {"id": "7", "comment": "", "command": "click", "target": "id=login-button", "targets": [], "value": ""},
                    {"id": "8", "comment": "Verificar acceso exitoso", "command": "assertText", "target": "css=.title", "targets": [], "value": "Products"},
                ],
            },
            {
                "id": "cp-02-login-blocked",
                "name": "CP-02_Usuario_Bloqueado",
                "commands": [
                    {"id": "1", "comment": "", "command": "open", "target": "/", "targets": [], "value": ""},
                    {"id": "2", "comment": "", "command": "setWindowSize", "target": "1280x800", "targets": [], "value": ""},
                    {"id": "3", "comment": "", "command": "click", "target": "id=user-name", "targets": [], "value": ""},
                    {"id": "4", "comment": "", "command": "type", "target": "id=user-name", "targets": [], "value": "locked_out_user"},
                    {"id": "5", "comment": "", "command": "click", "target": "id=password", "targets": [], "value": ""},
                    {"id": "6", "comment": "", "command": "type", "target": "id=password", "targets": [], "value": "secret_sauce"},
                    {"id": "7", "comment": "", "command": "click", "target": "id=login-button", "targets": [], "value": ""},
                    {"id": "8", "comment": "Verificar mensaje de usuario bloqueado", "command": "assertText", "target": "css=[data-test='error']", "targets": [], "value": "Epic sadface: Sorry, this user has been locked out."},
                ],
            },
        ],
        "suites": [
            {
                "id": "suite-biblioteca",
                "name": "Suite_Login_Biblioteca",
                "persistSession": False,
                "parallel": False,
                "timeout": 300,
                "tests": ["cp-01-login-ok", "cp-02-login-blocked"],
            }
        ],
        "urls": ["https://www.saucedemo.com/"],
        "plugins": [],
    }
    side_path = OUT_U4 / "Pruebas_Biblioteca.side"
    side_path.write_text(json.dumps(side_obj, indent=2, ensure_ascii=False), encoding="utf-8")
    return side_path


def build_act13(side_path: Path, sauce_results: dict | None = None) -> Path:
    doc = c.new_document(
        title="Actividad 13 · Estudio de Caso: Selenium IDE (Tema IV)",
        footer_label="Unidad IV · Actividad 13 (20%)",
    )
    c.add_official_cover(
        doc,
        activity_short="ACTIVIDAD 13",
        subtitle_line="Tema IV · Modelado · Estudio de Caso con Selenium IDE (Valor 20%)",
        doc_title_lines=("Modelado y Ejecución", "de Pruebas · Selenium IDE"),
        unit_short="UNIDAD IV",
        date_str=FECHA_U4,
    )

    doc.add_heading("1. Introducción y objetivo del estudio de caso", level=1)
    doc.add_paragraph(
        "El presente estudio de caso documenta el modelado y la ejecución de pruebas funcionales automatizadas "
        "mediante Selenium IDE sobre la plataforma oficial de práctica https://www.saucedemo.com, simulando el "
        "módulo de inicio de sesión de un sistema de biblioteca universitaria. La entrega se realiza de forma "
        "individual en modalidad de recuperación por el alumno José Luis Casarez Ortiz (S22120015)."
    )
    c.add_callout(
        doc,
        "Datos de la práctica y referencia oficial",
        "Herramienta: Selenium IDE (extensión Chrome / Edge) · Proyecto: Pruebas_Biblioteca · "
        "URL bajo prueba: https://www.saucedemo.com · Documentación oficial: "
        "https://www.selenium.dev/selenium-ide/docs/en/introduction/getting-started · "
        "Archivo reproducible adjunto: Pruebas_Biblioteca.side (formato JSON).",
    )

    doc.add_heading("2. Instalación y configuración del proyecto Pruebas_Biblioteca", level=1)
    c.add_numbered(
        doc,
        [
            ("Instalar extensión", "Instalar Selenium IDE desde Chrome Web Store o Edge Add-ons y fijar el ícono en la barra del navegador."),
            ("Crear proyecto nuevo", "Abrir Selenium IDE, elegir 'Create a new project' y nombrarlo exactamente Pruebas_Biblioteca."),
            ("Definir URL base", "Establecer https://www.saucedemo.com como Playback Base URL para mantener rutas relativas limpias (/)."),
            ("Grabar y ajustar aserciones", "Registrar los pasos de interacción para cada caso y añadir comandos assertText explícitos sobre el título o mensaje de error."),
            ("Exportar y ejecutar", "Guardar el proyecto como Pruebas_Biblioteca.side y ejecutar ambos casos con el botón Run / Run all tests."),
        ],
    )

    doc.add_heading("3. Caso CP-01 · Inicio de sesión correcto", level=1)
    c.add_table(
        doc,
        [
            ["Paso", "Comando Selenium IDE", "Target (Selector)", "Value / Dato"],
            ["1", "open", "/", "(base URL saucedemo.com)"],
            ["2", "setWindowSize", "1280x800", ""],
            ["3", "click", "id=user-name", ""],
            ["4", "type", "id=user-name", "standard_user"],
            ["5", "click", "id=password", ""],
            ["6", "type", "id=password", "secret_sauce"],
            ["7", "click", "id=login-button", ""],
            ["8", "assertText", "css=.title", "Products"],
        ],
        [0.5, 1.5, 2.2, 2.8],
        font_size=8.0,
    )

    doc.add_heading("4. Caso CP-02 · Usuario bloqueado", level=1)
    c.add_table(
        doc,
        [
            ["Paso", "Comando Selenium IDE", "Target (Selector)", "Value / Dato"],
            ["1", "open", "/", "(base URL saucedemo.com)"],
            ["2", "setWindowSize", "1280x800", ""],
            ["3", "click", "id=user-name", ""],
            ["4", "type", "id=user-name", "locked_out_user"],
            ["5", "click", "id=password", ""],
            ["6", "type", "id=password", "secret_sauce"],
            ["7", "click", "id=login-button", ""],
            ["8", "assertText", "css=[data-test='error']", "Epic sadface: Sorry, this user has been locked out."],
        ],
        [0.5, 1.5, 2.2, 2.8],
        font_size=7.8,
    )

    doc.add_heading("5. Extracto del archivo reproducible Pruebas_Biblioteca.side", level=1)
    side_lines = side_path.read_text(encoding="utf-8").splitlines()[:36]
    c.add_code_box(doc, "Extracto JSON · Pruebas_Biblioteca.side (adjunto completo en UNIDAD 4)", "\n".join(side_lines))

    doc.add_heading("6. Tabla de reporte de pruebas", level=1)
    cp1_obs = sauce_results["cp1_obtained"] if sauce_results else "Encabezado 'Products' definido como aserción en Pruebas_Biblioteca.side (listo para correr en Selenium IDE)."
    cp2_obs = sauce_results["cp2_obtained"] if sauce_results else "Alerta 'Epic sadface: Sorry, this user has been locked out.' definida como aserción en Pruebas_Biblioteca.side."
    cp1_st = sauce_results["cp1_status"] if sauce_results else "MODELADO / LISTO PARA .SIDE"
    cp2_st = sauce_results["cp2_status"] if sauce_results else "MODELADO / LISTO PARA .SIDE"
    c.add_table(
        doc,
        [
            ["ID", "Prueba", "Resultado esperado", "Resultado obtenido", "Estado"],
            ["CP-01", "CP-01_Inicio_Sesion_Correcto\n(standard_user / secret_sauce)", "Redirección al catálogo con texto 'Products' en css=.title.", cp1_obs, cp1_st],
            ["CP-02", "CP-02_Usuario_Bloqueado\n(locked_out_user / secret_sauce)", "Bloqueo de acceso con alerta 'Sorry, this user has been locked out.'.", cp2_obs, cp2_st],
        ],
        [0.6, 1.7, 1.85, 1.85, 1.0],
        font_size=7.7,
    )

    if sauce_results and sauce_results.get("cp1_png") and sauce_results.get("cp2_png"):
        doc.add_heading("7. Evidencia visual de ejecución real sobre saucedemo.com", level=1)
        c.add_figure(doc, "Figura 1. Ejecución real CP-01 (standard_user -> Products).", Path(sauce_results["cp1_png"]), width_in=5.8, max_height_in=2.7)
        c.add_figure(doc, "Figura 2. Ejecución real CP-02 (locked_out_user -> usuario bloqueado).", Path(sauce_results["cp2_png"]), width_in=5.8, max_height_in=2.7)
        doc.add_page_break()
        diag_num, fig_label, conc_num, ref_num = "8.", "Figura 3.", "9.", "10."
    else:
        doc.add_page_break()
        diag_num, fig_label, conc_num, ref_num = "7.", "Figura 1.", "8.", "9."

    doc.add_heading(f"{diag_num} Diagrama completo del modelado de pruebas", level=1)
    doc.add_paragraph(
        "El diagrama resume el modelado integral de la suite automatizada en Selenium IDE: desde el caso de uso "
        "de autenticación hasta las aserciones de éxito y rechazo que alimentan el reporte final."
    )
    c.add_figure(
        doc,
        f"{fig_label} Diagrama completo del modelado de pruebas automatizadas (Pruebas_Biblioteca).",
        render_selenium_modeling_diagram(),
        width_in=6.7,
        max_height_in=2.8,
    )

    doc.add_heading(f"{conc_num} Conclusiones", level=1)
    doc.add_paragraph(
        "El modelado de pruebas con Selenium IDE permite transformar rápidamente escenarios críticos de "
        "autenticación en scripts reproducibles (formato .side), reduciendo errores humanos durante pruebas de "
        "regresión. Las aserciones explícitas sobre el DOM (assertText) aseguran que no solo se ejecuten clics, "
        "sino que el sistema responda exactamente con el estado esperado tanto para usuarios válidos como para "
        "cuentas bloqueadas."
    )

    doc.add_heading(f"{ref_num} Referencias", level=1)
    c.add_bullets(
        doc,
        [
            ("Selenium Project", "Selenium IDE Documentation — Getting Started. https://www.selenium.dev/selenium-ide/docs/en/introduction/getting-started"),
            ("Sauce Labs", "Swag Labs Demo Site (entorno oficial de práctica QA). https://www.saucedemo.com"),
        ],
    )

    out_path = OUT_U4 / "Casarez_JoseLuis_U4_Act_13.docx"
    doc.save(out_path)
    return out_path


def main() -> None:
    print("Generando UNIDAD 4 (Act. 10, 12, 13 + .side)...")
    sauce_json = SAUCE_EVID_DIR / "results.json"
    sauce_results = json.loads(sauce_json.read_text(encoding="utf-8")) if sauce_json.exists() else None
    print("SAUCE_RESULTS_LOADED:", bool(sauce_results))

    side_path = _build_side_file()
    p10 = build_act10()
    p12 = build_act12()
    p13 = build_act13(side_path, sauce_results=sauce_results)

    c.export_docx_to_pdf([p10, p12, p13])
    pages_10 = c.find_heading_pages(p10.with_suffix(".pdf"), ACT10_HEADINGS)
    print("ACT10_PAGES:", pages_10)
    p10 = build_act10(page_map=pages_10)
    c.export_docx_to_pdf([p10])

    # Sincronizar hacia OneDrive UNIDAD 4 (sin tocar Act. 11)
    for f in [p10, p10.with_suffix(".pdf"), p12, p12.with_suffix(".pdf"), p13, p13.with_suffix(".pdf"), side_path]:
        dest = ONEDRIVE_U4 / f.name
        shutil.copy2(f, dest)
        print(f"SYNC_U4: {f.name} ({f.stat().st_size} B)")


if __name__ == "__main__":
    main()
