"""Generador reproducible de Actividad 16 (Proyecto, 40%) · Delfi Store.

Produce `output/unidad-05/Casarez_JoseLuis_U5_Act_16.docx` usando la portada oficial
ITSM/TecNM (`scripts/documentos/generar_docx.py`), diagramas vectoriales renderizados a PNG,
tablas nativas editables, bloques de código clave, trazabilidad RQ-01..RQ-12, matriz de
pruebas CP-001..CP-018 y composiciones de evidencias móviles, escritorio y seguridad.
"""

from pathlib import Path
import io
import math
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
OUT = ROOT / "output" / "unidad-05"
OUT.mkdir(parents=True, exist_ok=True)
OUT_DOCX = OUT / "Casarez_JoseLuis_U5_Act_16.docx"

# Números de página reales del PDF exportado vía Word (verificados sobre exportación final)
INDEX_ROWS = [
    ("1. Introducción", "3"),
    ("2. Planteamiento del problema, Objetivos y Justificación", "3"),
    ("3. Arquitectura técnica, stack y mapa de rutas (25 rutas)", "4"),
    ("4. Modelos actualizados del sistema", "5"),
    ("5. Implementación clave y medidas de seguridad", "7"),
    ("6. Trazabilidad de requisitos (RQ-01 a RQ-12) y casos CP-001 a CP-018", "9"),
    ("7. Evidencias visuales del sistema (Móvil, Escritorio y Seguridad)", "11"),
    ("8. Cronograma ejecutado, estimación de costos y preparación para nube", "16"),
    ("9. Conclusiones, limitaciones abiertas y referencias", "16"),
]


def new_document() -> Document:
    doc = Document()
    s = doc.sections[0]
    s.page_width, s.page_height = Inches(8.5), Inches(11)
    s.top_margin, s.bottom_margin = Inches(0.65), Inches(0.65)
    s.left_margin = s.right_margin = Inches(0.75)

    for name in ["Normal", "Title", "Heading 1", "Heading 2"]:
        style = doc.styles[name]
        style.font.name = "Arial"
        style.font.color.rgb = RGBColor(20, 20, 20)

    for border in doc.styles.element.xpath(".//w:pBdr"):
        border.getparent().remove(border)

    doc.styles["Title"].font.bold = True
    doc.styles["Title"].font.size = Pt(18)
    doc.styles["Normal"].font.size = Pt(10)
    doc.styles["Normal"].paragraph_format.space_after = Pt(5.5)
    doc.styles["Normal"].paragraph_format.line_spacing = 1.14
    doc.styles["Heading 1"].font.size = Pt(13.5)
    doc.styles["Heading 1"].font.bold = True
    doc.styles["Heading 1"].paragraph_format.space_before = Pt(10)
    doc.styles["Heading 1"].paragraph_format.space_after = Pt(5)
    doc.styles["Heading 1"].paragraph_format.keep_with_next = True
    doc.styles["Heading 2"].font.size = Pt(11)
    doc.styles["Heading 2"].font.bold = True
    doc.styles["Heading 2"].paragraph_format.space_before = Pt(7)
    doc.styles["Heading 2"].paragraph_format.space_after = Pt(3.5)
    doc.styles["Heading 2"].paragraph_format.keep_with_next = True

    footer = s.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    r1 = footer.add_run("Delfi Store    ISC-1205    Unidad V · Actividad 16    |    Página ")
    r1.font.size = Pt(8)
    r1.font.color.rgb = RGBColor(90, 90, 90)
    fld = OxmlElement("w:fldSimple")
    fld.set(qn("w:instr"), "PAGE")
    footer._p.append(fld)

    doc.core_properties.author = "José Luis Casarez Ortiz"
    doc.core_properties.title = "Actividad 16 · Proyecto Integrador Delfi Store"
    return doc


def build_official_cover(doc: Document) -> None:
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
            p.paragraph_format.space_after = Pt(4)
            p.paragraph_format.space_before = Pt(2)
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

    p = write(main, ["Proyecto de Software", "Delfi Store"], 24, align=WD_ALIGN_PARAGRAPH.RIGHT)
    p.style = doc.styles["Title"]
    for run in p.runs:
        run.font.name = "Calibri"
        run.font.size = Pt(24)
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

    for cell, label in zip(grid.rows[2].cells, ["UNIDAD V", "ACTIVIDAD 16", "9.º A", "2026"]):
        shade(cell, "848484")
        write(cell, [label], 22 if label == "2026" else 10, align=WD_ALIGN_PARAGRAPH.CENTER)

    shade(metadata, "B2B2B2")
    write(
        metadata,
        [
            "Tema V. Implementación · Proyecto Integrador (Valor 40%)",
            "Alumno  José Luis Casarez Ortiz",
            "Número de control  S22120015",
            "Docente  MTI. Raúl Cruz Romero",
            "Cliente  Tienda Ortiz",
            "Representante  Zoila Ortiz",
            "Tlapa de Comonfort, Guerrero · 26 de noviembre de 2026",
        ],
        10,
        "202020",
    )

    shade(grid.cell(3, 3), "888888")
    write(grid.cell(3, 3), ["TIENDA", "ORTIZ"], 17, align=WD_ALIGN_PARAGRAPH.CENTER)

    shade(bottom, "848484")
    write(bottom, ["ING. SISTEMAS COMPUTACIONALES"], 10, align=WD_ALIGN_PARAGRAPH.RIGHT)
    doc.add_page_break()


def add_table(doc: Document, rows, widths, header=True, font_size=8.8) -> None:
    t = doc.add_table(rows=0, cols=len(widths))
    t.autofit = False
    for col, width in zip(t.columns, widths):
        col.width = Inches(width)

    borders = OxmlElement("w:tblBorders")
    for edge in ["top", "left", "bottom", "right", "insideH", "insideV"]:
        b = OxmlElement("w:" + edge)
        for key, value in [("val", "single"), ("sz", "4"), ("color", "D9D9D9")]:
            b.set(qn("w:" + key), value)
        borders.append(b)
    t._tbl.tblPr.append(borders)

    for i, data in enumerate(rows):
        cells = t.add_row().cells
        for cell, width, text in zip(cells, widths, data):
            cell.width = Inches(width)
            cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.TOP
            cell.text = text
            for p in cell.paragraphs:
                p.paragraph_format.space_after = Pt(3)
                p.paragraph_format.space_before = Pt(3)
                p.paragraph_format.line_spacing = 1.08
                for run in p.runs:
                    run.font.name = "Arial"
                    run.font.size = Pt(font_size)
                    if header and i == 0:
                        run.font.bold = True
            if (header and i == 0) or (not header and cell is cells[0]):
                sh = OxmlElement("w:shd")
                sh.set(qn("w:fill"), "EDF0F3")
                cell._tc.get_or_add_tcPr().append(sh)
        pr = t.rows[-1]._tr.get_or_add_trPr()
        pr.append(OxmlElement("w:cantSplit"))
        if header and i == 0:
            pr.append(OxmlElement("w:tblHeader"))
    p_sp = doc.add_paragraph()
    p_sp.paragraph_format.space_after = Pt(4)


def add_bullets(doc: Document, items) -> None:
    for lead, body in items:
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Inches(0.22)
        p.paragraph_format.space_after = Pt(3.5)
        r_lead = p.add_run(f"• {lead}: ")
        r_lead.bold = True
        r_body = p.add_run(body)
        r_body.bold = False


def add_code_box(doc: Document, title: str, code: str) -> None:
    h = doc.add_paragraph(title, style="Heading 2")
    h.paragraph_format.keep_with_next = True
    t = doc.add_table(rows=1, cols=1)
    t.autofit = False
    t.columns[0].width = Inches(7.0)
    cell = t.cell(0, 0)
    cell.width = Inches(7.0)
    sh = OxmlElement("w:shd")
    sh.set(qn("w:fill"), "F5F7FA")
    cell._tc.get_or_add_tcPr().append(sh)
    borders = OxmlElement("w:tblBorders")
    for edge in ["top", "left", "bottom", "right"]:
        b = OxmlElement("w:" + edge)
        for key, value in [("val", "single"), ("sz", "4"), ("color", "CBD5E1")]:
            b.set(qn("w:" + key), value)
        borders.append(b)
    t._tbl.tblPr.append(borders)
    cell.text = ""
    p = cell.paragraphs[0]
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.line_spacing = 1.05
    run = p.add_run(code.strip())
    run.font.name = "Consolas"
    run.font.size = Pt(7.8)
    run.font.color.rgb = RGBColor(25, 35, 48)
    t.rows[0]._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))
    sp = doc.add_paragraph()
    sp.paragraph_format.space_after = Pt(4)


def render_diagram_png(kind: str) -> io.BytesIO:
    buf = io.BytesIO()
    W, H = 560, 410
    c = canvas.Canvas(buf, pagesize=(W, H))
    c.setStrokeColor(colors.HexColor("#475569"))

    def txt(x, y, s, size=8.5, bold=False, color="#111827"):
        c.setFont("Helvetica-Bold" if bold else "Helvetica", size)
        c.setFillColor(colors.HexColor(color))
        c.drawCentredString(x, y, s)

    def box(x, y, w, h, title, lines=None, fill="#F8FAFC", border="#475569"):
        c.setStrokeColor(colors.HexColor(border))
        c.setFillColor(colors.HexColor(fill))
        c.roundRect(x, y, w, h, 5, fill=1, stroke=1)
        if lines:
            txt(x + w / 2, y + h - 14, title, 8.5, True)
            c.line(x, y + h - 20, x + w, y + h - 20)
            for idx, ln in enumerate(lines):
                txt(x + w / 2, y + h - 32 - idx * 11, ln, 7.3)
        else:
            txt(x + w / 2, y + h / 2 - 3, title, 8.5, True)

    def arrow(p1, p2, label="", dy=5):
        c.setStrokeColor(colors.HexColor("#475569"))
        c.line(*p1, *p2)
        ang = math.atan2(p2[1] - p1[1], p2[0] - p1[0])
        for d in (-0.42, 0.42):
            c.line(*p2, p2[0] - 6 * math.cos(ang + d), p2[1] - 6 * math.sin(ang + d))
        if label:
            txt((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2 + dy, label, 7.0, False, "#334155")

    if kind == "use_case":
        c.setFillColor(colors.white)
        c.rect(0, 0, W, H, fill=1, stroke=0)
        c.setStrokeColor(colors.HexColor("#334155"))
        c.roundRect(115, 16, 330, 378, 6, fill=0, stroke=1)
        txt(280, 378, "Delfi Store · Casos de Uso Implementados", 10.5, True)

        def actor(ax, ay, lbl):
            c.circle(ax, ay, 8)
            c.line(ax, ay - 8, ax, ay - 30)
            c.line(ax - 12, ay - 18, ax + 12, ay - 18)
            c.line(ax, ay - 30, ax - 10, ay - 44)
            c.line(ax, ay - 30, ax + 10, ay - 44)
            txt(ax, ay - 56, lbl, 8, True)

        actor(46, 285, "Cliente")
        actor(512, 160, "Admin Tienda Ortiz")

        cases = [
            "CU-01 · Explorar 9 categorías, filtros y favoritos",
            "CU-02 · Gestionar perfil, teléfono y contraseña",
            "CU-03 · Fijar mapa Tlapa / calle sin nombre / GPS",
            "CU-04 · Confirmar compra (4 métodos + idempotencia)",
            "CU-05 · Ver estado en vivo o cancelar (pendiente)",
            "CU-06 · CRUD Productos (PNG) y Categorías",
            "CU-07 · Confirmar SPEI e iniciar preparación",
            "CU-08 · Entregar, cobrar y cancelar con reposición",
        ]
        for idx, label in enumerate(cases):
            cy = 345 - idx * 41
            c.setFillColor(colors.HexColor("#F8FAFC"))
            c.setStrokeColor(colors.HexColor("#475569"))
            c.ellipse(145, cy - 13, 415, cy + 13, fill=1, stroke=1)
            txt(280, cy - 3, label, 7.6)
            if idx < 5:
                c.line(60, 260, 145, cy)
            if idx in (0, 6, 7) or idx == 5:
                c.line(498, 138, 415, cy)

    elif kind == "relational":
        c.setFillColor(colors.white)
        c.rect(0, 0, W, H, fill=1, stroke=0)
        tables = [
            ("Category", ["PK id", "UQ name (9 activas)"]),
            ("Product", ["PK id, FK categoryId", "title, slug UQ, price", "inStock, sizes[], isActive"]),
            ("ProductImage", ["PK id (int)", "FK productId", "url (local PNG / Cloud)"]),
            ("User", ["PK id, UQ email", "name, phone?", "passwordHash, role"]),
            ("UserAddress", ["PK id, UQ userId", "FK zoneId -> DeliveryZone", "address, noStreetName", "postalCode?, lat?, lng?"]),
            ("DeliveryZone", ["PK id, UQ name", "deliveryFee (16 zonas)"]),
            ("Order", ["PK id, FK userId", "status, paymentMethod", "isPaid, paidAt, deliveredAt", "stockRestored, UQ idempKey"]),
            ("OrderItem", ["PK id, FK orderId", "FK productId -> Product", "quantity, size, price"]),
            ("OrderAddress", ["PK id, UQ orderId", "FK zoneId -> DeliveryZone", "address, noStreetName", "postalCode?, lat?, lng?"]),
        ]
        for i, (tname, cols) in enumerate(tables):
            col = i % 3
            row = i // 3
            box(10 + col * 183, 290 - row * 135, 173, 112, tname, cols)

    else:
        c.setFillColor(colors.white)
        c.rect(0, 0, W, H, fill=1, stroke=0)
        txt(280, 388, "Ciclo de Estados del Pedido y Sincronización (/api/orders/[id]/status)", 10, True)
        c.setFillColor(colors.HexColor("#111827"))
        c.circle(130, 355, 6, fill=1)
        box(45, 250, 175, 58, "PENDING_PAYMENT", ["Recibido (stock descontado)", "Efectivo/SPEI/Terminal/Online"])
        box(325, 250, 195, 58, "PREPARING", ["En preparación", "isPaid=true si SPEI u Online"])
        box(325, 70, 195, 58, "DELIVERED", ["Entregado y cobrado", "isPaid=true, deliveredAt"])
        box(45, 70, 175, 58, "CANCELLED", ["Cancelado", "stockRestored=true (1 vez)"])

        arrow((130, 349), (130, 308), "placeOrder (idempotente)", 4)
        arrow((220, 279), (325, 279), "Admin prepara / SPEI / Sandbox", 8)
        arrow((422, 250), (422, 128), "Entregar y cobrar", 4)
        arrow((130, 250), (130, 128), "Cliente o Admin cancela", 4)
        arrow((325, 256), (220, 122), "")
        txt(250, 204, "Admin cancela", 7.0, False, "#334155")
        box(180, 12, 200, 36, "OrderLiveSync (cada 2 s)", ["GET /api/orders/[id]/status (401/403/200)"], fill="#EFF6FF", border="#1D4ED8")

    c.showPage()
    c.save()
    pdf = pypdfium2.PdfDocument(buf.getvalue())
    out_png = io.BytesIO()
    pdf[0].render(scale=2.2).to_pil().save(out_png, format="PNG", optimize=True)
    out_png.seek(0)
    return out_png


def make_strip(rel_paths, target_height=560) -> io.BytesIO:
    imgs = []
    for rp in rel_paths:
        im = PILImage.open(ROOT / rp).convert("RGB")
        scale = target_height / im.height
        new_w = max(1, int(round(im.width * scale)))
        im = im.resize((new_w, target_height), PILImage.Resampling.LANCZOS)
        im = ImageOps.expand(im, border=2, fill=(210, 214, 220))
        imgs.append(im)

    gap = 18
    total_w = sum(im.width for im in imgs) + gap * (len(imgs) - 1)
    canvas_im = PILImage.new("RGB", (total_w, imgs[0].height), (255, 255, 255))
    x = 0
    for im in imgs:
        canvas_im.paste(im, (x, 0))
        x += im.width + gap

    out = io.BytesIO()
    canvas_im.save(out, format="PNG", optimize=True)
    out.seek(0)
    return out


def add_figure(doc: Document, caption: str, img_buf: io.BytesIO, width_in=6.8) -> None:
    p = doc.add_paragraph()
    p.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p.paragraph_format.keep_with_next = True
    p.paragraph_format.space_before = Pt(4)
    p.paragraph_format.space_after = Pt(2)
    p.add_run().add_picture(img_buf, width=Inches(width_in))
    cap = doc.add_paragraph()
    cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    cap.paragraph_format.space_after = Pt(8)
    r = cap.add_run(caption)
    r.font.size = Pt(8.5)
    r.font.italic = True
    r.font.color.rgb = RGBColor(75, 85, 99)


def build_document():
    doc = new_document()
    build_official_cover(doc)

    # Página 2: Índice
    doc.add_heading("Índice de contenido", level=1)
    add_table(doc, [("Sección", "Página")] + INDEX_ROWS, [5.85, 1.15], header=True, font_size=9.2)

    doc.add_page_break()

    # 1. Introducción
    doc.add_heading("1. Introducción", level=1)
    doc.add_paragraph(
        "El presente proyecto integrador consolida el desarrollo, endurecimiento, verificación funcional y "
        "auditoría de seguridad de Delfi Store (04-tienda-ropa), una plataforma web de comercio electrónico "
        "local diseñada para Tienda Ortiz en Tlapa de Comonfort, Guerrero. El sistema retoma los antecedentes "
        "académicos de Gestión de Proyectos de Software (SCG-1009) e integra las etapas de diseño, pruebas "
        "estructurales, validación móvil-primero y análisis de vulnerabilidades dentro de Verificación y Validación "
        "del Software (ISC-1205)."
    )
    doc.add_paragraph(
        "La solución opera sobre Next.js 14 (App Router), React 18, TypeScript 5, NextAuth.js 4, Prisma ORM 6.5 y "
        "PostgreSQL 17, bajo una infraestructura inicial de costo cero en licencias y servicios externos. "
        "Durante el ciclo final se cubrió todo el catálogo físico proyectado (ropa para hombre, mujer y niños, "
        "calzado y tenis, bolsas y mochilas, accesorios, cosméticos y cinturones), geolocalización gratuita en "
        "Tlapa de Comonfort con Leaflet/OpenStreetMap, cuatro métodos de pago adaptados al comercio local y "
        "sincronización automática en tiempo real entre el panel administrativo y la vista del comprador."
    )

    # 2. Planteamiento del problema, Objetivos y Justificación
    doc.add_heading("2. Planteamiento del problema, Objetivos y Justificación", level=1)
    doc.add_heading("2.1 Planteamiento del problema", level=2)
    doc.add_paragraph(
        "Tienda Ortiz (representada por Zoila Ortiz) gestionaba sus pedidos locales de ropa y artículos "
        "personales mediante mensajes dispersos de WhatsApp y notas en libretas, lo que dificultaba calcular "
        "totales con precisión, saber qué inventario seguía disponible por artículo, ubicar domicilios en "
        "calles sin nomenclatura oficial de Tlapa de Comonfort y confirmar el estado real de entrega y cobro. "
        "La auditoría técnica inicial sobre la base heredada reveló además riesgos críticos: cálculo de precios "
        "confiado al navegador, ausencia de idempotencia ante doble clic, falta de acciones operativas para "
        "entregar o cancelar pedidos con reposición única de stock, carencia de eliminación/archivado en el "
        "catálogo administrativo y ausencia de cabeceras de seguridad HTTP."
    )
    doc.add_heading("2.2 Objetivo general", level=2)
    doc.add_paragraph(
        "Implementar, verificar y validar una aplicación web full-stack mobile-first para Tienda Ortiz en "
        "Tlapa de Comonfort, Guerrero, que garantice integridad transaccional de precios e inventario en servidor, "
        "geolocalización local gratuita, seguimiento de pedidos en tiempo real, administración CRUD completa y "
        "controles de seguridad comprobados mediante pruebas automatizadas y análisis OWASP ZAP."
    )
    doc.add_heading("2.3 Objetivos específicos", level=2)
    add_bullets(
        doc,
        [
            ("Catálogo integral móvil-primero", "Ofrecer navegación limpia por 9 categorías (69 productos activos), búsqueda, filtros por disponibilidad/precio, tallas internacionales/calzado MX y lista de favoritos."),
            ("Ubicación adaptada a Tlapa", "Permitir mapa interactivo gratuito (Leaflet/OSM), GPS, 16 colonias/localidades, casilla 'Mi calle no tiene nombre', código postal opcional y enlace directo a Google Maps."),
            ("Pagos locales flexibles e idempotentes", "Soportar efectivo al recibir, transferencia SPEI, tarjeta de débito con terminal al entregar y pago Sandbox, validando importes y stock atómicamente en servidor."),
            ("Sincronización y control operativo", "Sincronizar estados en tiempo real sin recargar (/api/orders/[id]/status) y asegurar reposición única de stock al cancelar tanto por cliente pendiente como por administrador."),
            ("Seguridad y evidencia verificable", "Proteger autenticación JWT, control de acceso por rol/propietario (401/403), CSP, mitigación OWASP ZAP y trazabilidad documental completa."),
        ],
    )
    doc.add_heading("2.4 Justificación", level=2)
    doc.add_paragraph(
        "Para un comercio local en Tlapa, exigir tarjetas de crédito en línea o código postal obligatorio frena las "
        "ventas reales desde teléfono móvil. Integrar efectivo contraentrega, SPEI, débito con terminal física y "
        "un mapa abierto sin costo de API de Google Maps resuelve la operación diaria con inversión inicial nula. "
        "En el plano académico, cada regla de negocio produce invariantes medibles y reproducibles en PostgreSQL "
        "(centavos exactos, concurrencia por última unidad, idempotencia y aislamiento entre cuentas)."
    )

    # 3. Arquitectura técnica, stack y mapa de rutas
    doc.add_heading("3. Arquitectura técnica, stack y mapa de rutas", level=1)
    doc.add_paragraph(
        "La compilación de producción (`npm run build`) genera 25 rutas dentro de Next.js App Router, divididas "
        "entre catálogo público, flujo autenticado de compra, panel administrativo protegido en middleware y servidor, "
        "y endpoints REST de salud y sincronización."
    )
    add_table(
        doc,
        [
            ("Capa / Área", "Tecnologías y módulos principales", "Responsabilidad verificada"),
            ("Interfaz web y estado cliente", "Next.js 14.2.24, React 18, Tailwind CSS 3.4, Zustand 5, Swiper, Leaflet 1.9", "Diseño minimalista responsivo (390px+ y escritorio), carrito, wishlist y selector geográfico."),
            ("Autenticación y control de acceso", "NextAuth.js 4.24 (JWT), bcryptjs 3, middleware.ts y admin/layout.tsx", "Inicio de sesión, actualización de perfil/contraseña y bloqueo estricto de /admin/* y rutas privadas."),
            ("Lógica de negocio (Server Actions)", "src/actions/{order,product,category,address,user,auth}/*.ts", "Cálculo de totales en centavos, idempotencia P2002, stock atómico y CRUD con archivado seguro."),
            ("APIs dinámicas", "GET /api/health, /api/auth/[...nextauth], GET /api/orders/[id]/status", "Salud de BD y polling en tiempo real con Cache-Control: no-store y validación 401/403."),
            ("Persistencia", "Prisma ORM 6.5.0 + PostgreSQL 17 (9 modelos, 5 enums)", "Integridad referencial de usuarios, direcciones con coordenadas, zonas, productos y órdenes."),
            ("Seguridad HTTP", "next.config.mjs (CSP, X-Frame-Options: DENY, nosniff, Permissions-Policy)", "Restricción de scripts/objetos, geolocalización self y carga segura de tiles OpenStreetMap."),
        ],
        [1.55, 2.55, 2.9],
    )

    doc.add_heading("3.1 Mapa de rutas de aplicación verificadas en producción (25 rutas)", level=2)
    add_table(
        doc,
        [
            ("Grupo", "Rutas compiladas"),
            ("Públicas", "/, /products, /category/[id], /product/[slug], /search, /cart, /empty, /favorites, /auth/login, /auth/new-account"),
            ("Cliente autenticado", "/profile, /checkout/address, /checkout, /orders, /orders/[id]"),
            ("Administración (rol admin)", "/admin, /admin/products, /admin/product/[slug], /admin/categories, /admin/orders, /admin/users"),
            ("Endpoints API", "/api/health (200), /api/auth/[...nextauth], /api/orders/[id]/status (force-dynamic)"),
        ],
        [1.75, 5.25],
    )

    # 4. Modelos actualizados del sistema
    doc.add_page_break()
    doc.add_heading("4. Modelos actualizados del sistema", level=1)
    doc.add_paragraph(
        "A diferencia de los bocetos preliminares de Unidad II, los diagramas siguientes representan la "
        "arquitectura efectivamente construida y probada en Incremento 5B sobre PostgreSQL 17 y Next.js 14."
    )
    add_figure(
        doc,
        "Diagrama 4.1 · Casos de uso implementados en Delfi Store (Cliente y Administrador de Tienda Ortiz).",
        render_diagram_png("use_case"),
        width_in=6.4,
    )
    add_figure(
        doc,
        "Diagrama 4.2 · Modelo relacional vigente en Prisma 6.5 y PostgreSQL 17 (9 tablas con claves y restricciones reales).",
        render_diagram_png("relational"),
        width_in=6.5,
    )
    doc.add_page_break()
    add_figure(
        doc,
        "Diagrama 4.3 · Máquina de estados de la orden, métodos de pago locales y sincronización en tiempo real.",
        render_diagram_png("lifecycle"),
        width_in=6.4,
    )

    # 5. Implementación clave y medidas de seguridad
    doc.add_heading("5. Implementación clave y medidas de seguridad", level=1)
    doc.add_paragraph(
        "Las reglas críticas de negocio nunca confían en cálculos o permisos provenientes del navegador. "
        "Toda mutación revalida sesión activa, verifica propiedad o rol administrador, y ejecuta decrementos o "
        "reposiciones dentro de transacciones ACID de PostgreSQL."
    )

    add_code_box(
        doc,
        "5.1 Recálculo en centavos, validación de stock e idempotencia (src/actions/order/place-order.ts)",
        """
const updated = await tx.product.updateMany({
  where: { id: item.productId, inStock: { gte: item.quantity } },
  data: { inStock: { decrement: item.quantity } },
});
if (updated.count !== 1) throw new OrderValidationError("Inventario insuficiente");

const subTotal = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
const tax = Math.round(subTotal * 0.16);
const deliveryFee = Math.round(zone.deliveryFee * 100);
const total = subTotal + tax + deliveryFee;
if (Math.round(expectedTotal * 100) !== total) {
  throw new OrderValidationError("El total cambió. Revisa el importe antes de confirmar.");
}""",
    )

    add_code_box(
        doc,
        "5.2 Cancelación atómica única y reposición segura (src/actions/order/update-order-status.ts)",
        """
const cancelled = await tx.order.updateMany({
  where: { id: cleanOrderId, status: { in: ["PENDING_PAYMENT", "PREPARING"] }, stockRestored: false },
  data: {
    status: "CANCELLED",
    stockRestored: true,
    cancelledAt: now,
    cancellationReason: cleanReason || "Cancelado por administrador",
  },
});
if (cancelled.count !== 1) throw new OrderTransitionError("Orden ya finalizada o modificada");""",
    )

    add_code_box(
        doc,
        "5.3 Control de acceso 401/403 en tiempo real (src/app/api/orders/[id]/status/route.ts)",
        """
const session = await getServerSession(authOptions);
if (!session?.user) return NextResponse.json({ error: "No autenticado" }, { status: 401 });
if (order.userId !== sessionUser.id && sessionUser.role !== "admin") {
  return NextResponse.json({ error: "No autorizado" }, { status: 403 });
}
return NextResponse.json({ status: order.status, isPaid: order.isPaid, updatedAt: order.updatedAt },
  { status: 200, headers: { "Cache-Control": "no-store, max-age=0" } });""",
    )

    # 6. Trazabilidad y resultados de verificación
    doc.add_page_break()
    doc.add_heading("6. Trazabilidad de requisitos y matriz de verificación", level=1)
    doc.add_paragraph(
        "Todos los requisitos históricos RQ-01 a RQ-12 fueron trazados contra casos ejecutados sobre PostgreSQL "
        "y navegador real. Se distingue explícitamente lo verificado en entorno local de lo pendiente para nube."
    )

    rq_rows = [
        ("Requisito", "Implementación actual verificada", "Casos / Evidencia", "Estado"),
        ("RQ-01 · Catálogo", "69 productos en 9 categorías, filtros y disponibilidad.", "CP-002 / Inc. 5B", "Cumplido"),
        ("RQ-02 · Búsqueda y detalle", "Búsqueda insensible, galería sin recortes y relacionados.", "CP-002 / Inc. 5A", "Cumplido"),
        ("RQ-03 · Carrito", "Persistencia Zustand, cantidades y cálculo en centavos.", "CP-001, CP-003", "Cumplido"),
        ("RQ-04 · Checkout Tlapa", "16 colonias/localidades, mapa OSM, GPS, calle sin nombre y C.P. opcional.", "CP-004, CP-015", "Cumplido"),
        ("RQ-05 · Pagos locales", "Efectivo, SPEI, débito con terminal y pago Sandbox.", "CP-005, CP-016", "Cumplido"),
        ("RQ-06 · Registro e idempotencia", "Clave única (userId, idempotencyKey) y rechazo de total manipulado.", "CP-001, CP-012", "Cumplido"),
        ("RQ-07 · Estados y sync en vivo", "Preparar, SPEI, entregar, cancelar y actualización automática sin recargar.", "CP-010, CP-017", "Cumplido"),
        ("RQ-08 · CRUD Productos y Categorías", "Alta, edición, PNG/Cloudinary, eliminación y archivado si hay órdenes.", "CP-013, CP-018", "Cumplido"),
        ("RQ-09 · Concurrencia e inventario", "Decremento condicional y cancelación concurrente con reposición única.", "CP-006, CP-011", "Cumplido"),
        ("RQ-10 · Seguridad y OWASP ZAP", "Sesión JWT, admin/layout, 401/403 API, CSP y ZAP re-escaneado.", "CP-008, CP-009, Act.15", "Cumplido"),
        ("RQ-11 · Despliegue público", "/api/health (200) y guía cloud listos; falta conectar GitHub/Vercel del alumno.", "Inc. 4A (docs)", "Parcial (local)"),
        ("RQ-12 · Documentación y aceptación", "Expediente U2, Act. 15 y Act. 16 DOCX/PDF; falta firma de Zoila Ortiz.", "U2, Act. 15, Act. 16", "En cierre"),
    ]
    add_table(doc, rq_rows, [1.55, 2.95, 1.45, 1.05], font_size=8.3)

    doc.add_heading("6.1 Consolidado de casos de prueba ejecutados (CP-001 a CP-018)", level=2)
    cp_rows = [
        ("ID", "Escenario verificado", "Nivel / Herramienta", "Resultado real observado"),
        ("CP-001", "Total manipulado ($1) rechazado vs. control exacto", "Integración PostgreSQL", "APROBADO (rollback y cálculo servidor)"),
        ("CP-002 / 003", "Catálogo 9 categorías, filtros, búsqueda y carrito móvil", "E2E Edge Headless", "APROBADO (0 errores de red/consola)"),
        ("CP-004 / 015", "Dirección Tlapa: calle sin nombre, C.P. vacío y pin OSM", "E2E Edge + Servidor", "APROBADO (rechaza si falta referencia)"),
        ("CP-005 / 016", "4 pagos: Efectivo, SPEI confirmado, Terminal y Sandbox", "E2E Edge + Servidor", "APROBADO (paidAt y estados válidos)"),
        ("CP-006 / 011", "Última unidad y 2 cancelaciones concurrentes (Promise.all)", "Integración concurrencia", "APROBADO (1 gana; stock repuesto 1 vez)"),
        ("CP-008 / 009", "IDOR /api/orders/[id]/status (401/403) y bloqueo /admin/*", "Seguridad API + Edge", "APROBADO (401 unauth, 403 otro usuario)"),
        ("CP-010 / 017", "Sync en vivo cliente-admin en 2 navegadores sin recargar", "E2E Dual Browser CDP", "APROBADO (~3 s de latencia automática)"),
        ("CP-012 / 013", "Idempotencia P2002, CRUD categorías/productos y archivado", "E2E Edge + PostgreSQL", "APROBADO (sin duplicados; preserva historial)"),
        ("CP-018", "Modern Web Guidance legacy-scan + lint + tsc + build", "Análisis estático", "APROBADO (0 hallazgos / 0 errores / 25 rutas)"),
        ("ZAP-15", "OWASP ZAP 2.17.0 post-hardening + cabeceras HTTP", "Seguridad dinámica", "APROBADO (0 críticas; 6 cabeceras activas)"),
    ]
    add_table(doc, cp_rows, [1.0, 2.45, 1.45, 2.1], font_size=8.2)

    # 7. Evidencias visuales
    doc.add_page_break()
    doc.add_heading("7. Evidencias visuales del sistema en funcionamiento", level=1)
    doc.add_paragraph(
        "Las siguientes capturas fueron tomadas directamente durante las ejecuciones de verificación sobre "
        "el build de producción (npm run start + PostgreSQL 17) en vista móvil (390×844) y escritorio (1366×900)."
    )

    add_figure(
        doc,
        "Figura 7.1 · Móvil (390×844): Catálogo minimalista completo (9 categorías) y filtro activo en Calzado y Tenis.",
        make_strip(["docs/evidencias/inc5b/01_mobile_home_full_catalog.png", "docs/evidencias/inc5b/02_mobile_calzado_category.png"]),
        width_in=5.5,
    )
    add_figure(
        doc,
        "Figura 7.2 · Móvil (390×844): Galería completa sin recortes, selector de tallas, WhatsApp local y Favoritos (/favorites).",
        make_strip(["docs/evidencias/inc5a/04_mobile_product_fixed.png", "docs/evidencias/inc5a/05_mobile_favorites.png"]),
        width_in=5.5,
    )
    doc.add_page_break()
    add_figure(
        doc,
        "Figura 7.3 · Móvil (390×844): Captura con 'Mi calle no tiene nombre' + C.P. opcional + mapa Tlapa, y Checkout con 4 pagos y botones de retroceso.",
        make_strip(["docs/evidencias/inc5b/03_mobile_address_map.png", "docs/evidencias/inc5b/04_mobile_checkout_4_payments.png"]),
        width_in=5.5,
    )
    add_figure(
        doc,
        "Figura 7.4 · Móvil (390×844): Sincronización automática sin recarga manual desde Recibido -> En preparación -> Entregado y cobrado.",
        make_strip(
            [
                "docs/evidencias/inc5b/05_mobile_order_pending_live.png",
                "docs/evidencias/inc5b/06_mobile_order_synced_preparing.png",
                "docs/evidencias/inc5b/07_mobile_order_synced_delivered.png",
            ]
        ),
        width_in=6.7,
    )
    doc.add_page_break()
    add_figure(
        doc,
        "Figura 7.5 · Escritorio (1366×900): Vista de producto proporcionada (sin recortes) y gestión editable de perfil/contraseña.",
        make_strip(["docs/evidencias/inc5a/02_desktop_product_fixed.png", "docs/evidencias/inc5a/06_desktop_profile.png"], target_height=460),
        width_in=6.8,
    )
    add_figure(
        doc,
        "Figura 7.6 · Escritorio (1366×900): Panel administrativo CRUD con filtros, gestión de categorías, activar/ocultar y eliminar/archivar.",
        make_strip(["docs/evidencias/inc5b/08_desktop_admin_products.png"], target_height=480),
        width_in=6.0,
    )
    doc.add_page_break()
    add_figure(
        doc,
        "Figura 7.7 · Validación de seguridad (Actividad 15): Re-escaneo en OWASP ZAP 2.17.0 y comparación de cabeceras HTTP.",
        make_strip(["docs/evidencias/act15/06_zap_scan_after.png", "docs/evidencias/act15/07_headers_comparison.png"], target_height=460),
        width_in=6.8,
    )

    # 8. Cronograma, costos y preparación cloud
    doc.add_heading("8. Cronograma ejecutado, costos y preparación para despliegue", level=1)
    add_table(
        doc,
        [
            ("Fase / Incremento", "Actividad principal realizada", "Fecha", "Estado"),
            ("Unidad II · Base", "Plan maestro de pruebas (CP-001 a CP-014) y modelado UML inicial", "04–17 nov 2026", "Completado"),
            ("Act. 15 · Seguridad", "Auditoría OWASP ZAP 2.17.0, cabeceras HTTP y endurecimiento inicial", "13 nov 2026", "Completado"),
            ("Incrementos 1–3", "Lint/TS/Build limpio, ciclo contraentrega atómico y ajuste responsive", "26 nov 2026", "Completado"),
            ("Incremento 4 · Fase A", "Endpoint /api/health, scripts Prisma de build y guía de despliegue Vercel+Neon", "26 nov 2026", "Completado"),
            ("Incremento 5A–5B", "Rediseño SHEIN, perfil editable, 69 productos, mapa OSM Tlapa, 4 pagos y sync live", "26 nov 2026", "Completado"),
            ("Incremento 4 · Fase B", "Publicación en Vercel + PostgreSQL gestionado al conectar cuenta del alumno", "Pendiente externo", "Listo p/ publicar"),
        ],
        [1.45, 3.35, 1.15, 1.05],
        font_size=8.4,
    )

    doc.add_heading("8.1 Estimación de costos de operación (modelo 100% gratuito inicial)", level=2)
    add_table(
        doc,
        [
            ("Recurso / Servicio", "Proveedor / Tecnología elegida", "Costo mensual inicial", "Observación operativa"),
            ("Aplicación Next.js", "Vercel Hobby (despliegue serverless)", "$0 MXN", "Incluye SSL automático y vista previa por rama."),
            ("Base de datos", "PostgreSQL 17 local / Neon o Supabase Free", "$0 MXN", "Cubre catálogo actual y pruebas académicas sin costo."),
            ("Mapas y geocodificación", "Leaflet + OpenStreetMap + Nominatim", "$0 MXN", "Sin tarjeta ni facturación requerida frente a Google Maps API."),
            ("Mensajería de confirmación", "Enlace directo WhatsApp (wa.me/522227584482)", "$0 MXN", "Sin cuotas de WhatsApp Business Cloud API."),
            ("Almacenamiento de imágenes", "Disco local public/products o Cloudinary Free", "$0 MXN", "Soporte nativo PNG/JPG/WEBP/AVIF hasta 5 MB."),
        ],
        [1.6, 2.05, 1.15, 2.2],
        font_size=8.3,
    )

    # 9. Conclusiones, limitaciones y referencias
    doc.add_heading("9. Conclusiones, limitaciones abiertas y referencias", level=1)
    doc.add_paragraph(
        "Delfi Store alcanzó un estado funcional integral tanto en dispositivos móviles como en computadora, "
        "alineado con la realidad operativa de Tlapa de Comonfort y respaldado por verificaciones automatizadas "
        "de integridad transaccional, concurrencia, seguridad y sincronización en tiempo real. La separación "
        "entre validación de interfaz y validación estricta en servidor garantiza que la manipulación del cliente "
        "no pueda alterar precios, inventario ni acceder a pedidos de otros usuarios."
    )
    add_bullets(
        doc,
        [
            ("Despliegue público en nube (Incremento 4 · Fase B)", "La compilación en local, el endpoint /api/health y la guía docs/despliegue-produccion.md están verificados; publicar una URL externa en Vercel y Neon queda sujeto a que el alumno conecte sus credenciales."),
            ("Stock global vs. variantes", "Por compatibilidad con el catálogo base (decisión D-03), las tallas disponibles se validan como arreglo por producto y las existencias globales se descuentan atómicamente."),
            ("Aceptación formal de Tienda Ortiz", "Las pruebas realizadas usaron datos ficticios y usuarios de prueba; la firma del acta de cierre con Zoila Ortiz se recabará en la presentación al cliente y al docente."),
        ],
    )

    doc.add_heading("Referencias", level=2)
    refs = [
        "Instituto Tecnológico Superior de la Montaña (ITSM). (2026). Consignas del curso ISC-1205 Verificación y Validación del Software (Actividades 05, 06, 15 y 16). Plataforma Moodle ITSM Tlapa.",
        "Next.js Documentation. (2026). App Router, Server Actions, Route Handlers and Security Headers. Vercel.",
        "OWASP Foundation. (2026). OWASP Zed Attack Proxy (ZAP) 2.17.0 & Top 10 Web Application Security Risks.",
        "Prisma Labs. (2026). Prisma Client Transactions, Optimistic Concurrency and PostgreSQL Schema Guide (v6.5).",
        "OpenStreetMap & Leaflet Contributors. (2026). Leaflet JS Interactive Maps & Nominatim Usage Policy.",
    ]
    for r_txt in refs:
        rp = doc.add_paragraph(r_txt)
        rp.paragraph_format.left_indent = Inches(0.3)
        rp.paragraph_format.first_line_indent = Inches(-0.3)
        rp.paragraph_format.space_after = Pt(3.5)
        for run in rp.runs:
            run.font.size = Pt(9.2)

    doc.save(OUT_DOCX)
    print("DOCX_SAVED:", OUT_DOCX)


if __name__ == "__main__":
    build_document()
