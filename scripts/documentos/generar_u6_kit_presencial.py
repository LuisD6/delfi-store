"""Generador del Kit Presencial para las 7:00 AM (MacBook + 2 iPhones):
1) output/unidad-06/CHEK_LISK_Imprimir_Docente.docx (lista oficial de 50 criterios lista para imprimir)
2) output/unidad-06/Guia_Defensa_Presencial_50_Puntos.docx (guion de defensa en vivo + acordeón 50/50)
"""

from __future__ import annotations

import sys
from pathlib import Path
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_ROW_HEIGHT_RULE
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

sys.path.insert(0, str(Path(__file__).resolve().parent))
import unidad06_common as c


def _set_cell_shading(cell, fill_hex: str) -> None:
    sh = OxmlElement("w:shd")
    sh.set(qn("w:fill"), fill_hex)
    cell._tc.get_or_add_tcPr().append(sh)


def _set_table_borders(table, color: str = "64748B", sz: str = "4") -> None:
    borders = OxmlElement("w:tblBorders")
    for edge in ["top", "left", "bottom", "right", "insideH", "insideV"]:
        b = OxmlElement("w:" + edge)
        b.set(qn("w:val"), "single")
        b.set(qn("w:sz"), sz)
        b.set(qn("w:color"), color)
        borders.append(b)
    table._tbl.tblPr.append(borders)


def build_printable_checklist() -> Path:
    doc = c.new_document(
        title="Lista de Cotejo para Evaluar el Sistema · Delfi Store",
        footer_label="Lista de Cotejo Oficial · CHEK_LISK.pdf",
    )
    sec = doc.sections[0]
    sec.top_margin = Inches(0.45)
    sec.bottom_margin = Inches(0.50)
    sec.left_margin = sec.right_margin = Inches(0.65)
    sec.different_first_page_header_footer = False

    # Encabezado institucional completo idéntico al formato del docente
    p_ban = doc.add_paragraph()
    p_ban.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_ban.paragraph_format.space_before = Pt(0)
    p_ban.paragraph_format.space_after = Pt(4)
    p_ban.add_run().add_picture(str(c.ROOT / "docs/recursos/logotipos-institucionales.png"), width=Inches(7.0))

    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_title.paragraph_format.space_after = Pt(5)
    rt = p_title.add_run("LISTA DE COTEJO PARA EVALUAR EL SISTEMA")
    rt.font.name = "Arial"
    rt.font.size = Pt(13)
    rt.font.bold = True
    rt.font.color.rgb = RGBColor(15, 23, 42)

    # Ficha de identificación prellenada fiel a CHEK_LISK.pdf
    hdr = doc.add_table(rows=3, cols=4)
    hdr.autofit = False
    _set_table_borders(hdr, "475569", "6")
    widths = [1.25, 2.45, 1.05, 2.45]
    for col, w in zip(hdr.columns, widths):
        col.width = Inches(w)

    def fill_cell(r, col_i, txt, bold=False, shade=None):
        cell = hdr.cell(r, col_i)
        cell.width = Inches(widths[col_i])
        cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
        cell.text = ""
        p = cell.paragraphs[0]
        p.paragraph_format.space_before = Pt(2)
        p.paragraph_format.space_after = Pt(2)
        run = p.add_run(txt)
        run.font.name = "Arial"
        run.font.size = Pt(8.6)
        run.font.bold = bold
        if shade:
            _set_cell_shading(cell, shade)
        return cell

    fill_cell(0, 0, "Nombre del sistema:", True, "F1F5F9")
    fill_cell(0, 1, "Delfi Store (Tienda Ortiz)", True)
    fill_cell(0, 2, "Fecha:", True, "F1F5F9")
    fill_cell(0, 3, "15 de diciembre de 2026", False)

    fill_cell(1, 0, "Tipo de sistema:", True, "F1F5F9")
    m_type = hdr.cell(1, 1).merge(hdr.cell(1, 3))
    m_type.width = Inches(sum(widths[1:]))
    m_type.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
    m_type.text = ""
    pt = m_type.paragraphs[0]
    pt.paragraph_format.space_before = Pt(2)
    pt.paragraph_format.space_after = Pt(2)
    rt2 = pt.add_run("Web  [●]      Escritorio  [○]      Móvil  [●] (PWA iOS + APK Android)      URL: https://delfi-store-nine.vercel.app")
    rt2.font.name = "Arial"
    rt2.font.size = Pt(8.4)
    rt2.font.bold = True

    fill_cell(2, 0, "Integrantes:", True, "F1F5F9")
    m_int = hdr.cell(2, 1).merge(hdr.cell(2, 3))
    m_int.width = Inches(sum(widths[1:]))
    m_int.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER
    m_int.text = ""
    pi = m_int.paragraphs[0]
    pi.paragraph_format.space_before = Pt(2)
    pi.paragraph_format.space_after = Pt(2)
    ri = pi.add_run(f"{c.COMMON_META['alumno']} ({c.COMMON_META['control']})  ·  Grupo: {c.COMMON_META['grupo']}  ·  Evaluador: {c.COMMON_META['docente']}")
    ri.font.name = "Arial"
    ri.font.size = Pt(8.5)

    p_inst = doc.add_paragraph()
    p_inst.paragraph_format.space_before = Pt(4)
    p_inst.paragraph_format.space_after = Pt(2)
    r_i1 = p_inst.add_run("Instrucciones: ")
    r_i1.bold = True
    r_i1.font.size = Pt(8.5)
    r_i2 = p_inst.add_run(
        "El evaluador deberá revisar el sistema en funcionamiento, realizar pruebas y marcar la opción correspondiente:\n"
        "• Sí: La característica existe y funciona correctamente.   "
        "• No: La característica no existe o no funciona.   "
        "• Parcialmente: Existe, pero presenta errores o está incompleta.   "
        "• No aplica: No corresponde al sistema."
    )
    r_i2.font.size = Pt(8.2)
    p_inst.paragraph_format.line_spacing = 1.08

    # 50 criterios agrupados A-F en cajas compactas (cada reactivo indivisible con cantSplit)
    for sec_title, items in c.CHEK_LISK_SECTIONS:
        p_sec = doc.add_paragraph()
        p_sec.paragraph_format.space_before = Pt(5)
        p_sec.paragraph_format.space_after = Pt(2)
        p_sec.paragraph_format.keep_with_next = True
        rs = p_sec.add_run(sec_title)
        rs.font.name = "Arial"
        rs.font.size = Pt(9.5)
        rs.font.bold = True
        rs.font.color.rgb = RGBColor(17, 24, 39)

        for item_id, item_text, _, _, _ in items:
            tbl = doc.add_table(rows=3, cols=4)
            tbl.autofit = False
            _set_table_borders(tbl, "64748B", "4")
            col_w = [1.8, 1.8, 1.8, 1.8]
            for col, w in zip(tbl.columns, col_w):
                col.width = Inches(w)

            # Row 0: pregunta
            q_cell = tbl.cell(0, 0).merge(tbl.cell(0, 3))
            q_cell.width = Inches(7.2)
            _set_cell_shading(q_cell, "F1F5F9")
            q_cell.text = ""
            pq = q_cell.paragraphs[0]
            pq.paragraph_format.space_before = Pt(1.5)
            pq.paragraph_format.space_after = Pt(1.5)
            rq = pq.add_run(f"{item_id}  {item_text}")
            rq.font.name = "Arial"
            rq.font.size = Pt(8.4)
            rq.font.bold = True
            tbl.rows[0]._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))

            # Row 1: Sí / No / Parcial / N/A
            for ci, lbl in enumerate(["Sí   ○", "No   ○", "Parcial   ○", "N/A   ○"]):
                c_opt = tbl.cell(1, ci)
                c_opt.width = Inches(1.8)
                c_opt.text = ""
                po = c_opt.paragraphs[0]
                po.paragraph_format.space_before = Pt(1.2)
                po.paragraph_format.space_after = Pt(1.2)
                ro = po.add_run(lbl)
                ro.font.name = "Arial"
                ro.font.size = Pt(8.2)
            tbl.rows[1]._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))

            # Row 2: Observaciones
            obs = tbl.cell(2, 0).merge(tbl.cell(2, 3))
            obs.width = Inches(7.2)
            obs.text = ""
            pob = obs.paragraphs[0]
            pob.paragraph_format.space_before = Pt(1.5)
            pob.paragraph_format.space_after = Pt(2.5)
            rob = pob.add_run("Observaciones:")
            rob.font.name = "Arial"
            rob.font.size = Pt(8.0)
            rob.font.color.rgb = RGBColor(71, 85, 105)
            tbl.rows[2].height = Pt(15)
            tbl.rows[2].height_rule = WD_ROW_HEIGHT_RULE.AT_LEAST
            tbl.rows[2]._tr.get_or_add_trPr().append(OxmlElement("w:cantSplit"))

            sp = doc.add_paragraph()
            sp.paragraph_format.space_before = Pt(0)
            sp.paragraph_format.space_after = Pt(2)

    # Cierre de evaluación presencial
    p_end = doc.add_paragraph()
    p_end.paragraph_format.space_before = Pt(6)
    p_end.paragraph_format.space_after = Pt(3)
    p_end.paragraph_format.keep_with_next = True
    rend = p_end.add_run("VALIDACIÓN PRESENCIAL DEL EVALUADOR")
    rend.font.name = "Arial"
    rend.font.size = Pt(9.5)
    rend.font.bold = True

    c.add_signature_block(
        doc,
        [
            ("Docente Evaluador (Vo. Bo.)", c.COMMON_META["docente"], "ITSM · ISC-1205 Verificación y Validación"),
            ("Alumno Presentador", c.COMMON_META["alumno"], f"Matrícula {c.COMMON_META['control']} · {c.COMMON_META['grupo']}"),
        ],
    )

    out_path = c.OUT_DIR / "CHEK_LISK_Imprimir_Docente.docx"
    doc.save(out_path)
    return out_path


def build_defense_guide() -> Path:
    doc = c.new_document(
        title="Guía Rápida de Defensa Presencial · 50 Puntos CHEK_LISK",
        footer_label="Guía Presencial 7:00 AM · MacBook + 2 iPhones",
    )
    sec = doc.sections[0]
    sec.top_margin = Inches(0.50)
    sec.bottom_margin = Inches(0.55)
    sec.left_margin = sec.right_margin = Inches(0.65)
    sec.different_first_page_header_footer = False

    # Banner limpio superior legible también en pantalla de iPhone
    top = doc.add_table(rows=1, cols=1)
    top.autofit = False
    top.columns[0].width = Inches(7.2)
    cell = top.cell(0, 0)
    cell.width = Inches(7.2)
    _set_cell_shading(cell, "1E293B")
    cell.text = ""
    p1 = cell.paragraphs[0]
    p1.paragraph_format.space_before = Pt(4)
    p1.paragraph_format.space_after = Pt(2)
    r1 = p1.add_run("GUÍA DE DEFENSA PRESENCIAL · DELFI STORE (TIENDA ORTIZ)")
    r1.font.name = "Arial"
    r1.font.size = Pt(12.5)
    r1.font.bold = True
    r1.font.color.rgb = RGBColor(255, 255, 255)

    p2 = cell.add_paragraph()
    p2.paragraph_format.space_after = Pt(4)
    r2 = p2.add_run(
        "Presentación al MTI. Raúl Cruz Romero · 15 de diciembre de 2026 (ITSM)\n"
        "URL en vivo: https://delfi-store-nine.vercel.app  |  50 de 50 criterios CHEK_LISK.pdf"
    )
    r2.font.name = "Arial"
    r2.font.size = Pt(8.8)
    r2.font.color.rgb = RGBColor(226, 232, 240)

    sp = doc.add_paragraph()
    sp.paragraph_format.space_after = Pt(2)

    doc.add_heading("1. Preparación antes de salir a las 7:00 AM (MacBook + 2 iPhones)", level=1)
    doc.add_paragraph(
        "No necesitas instalar Node.js, PostgreSQL ni Vercel en tu MacBook: el sistema completo ya corre "
        "en la nube (Vercel + Supabase Cloud) y la salud del servidor (/api/health) ya está verificada en 200 OK."
    )
    c.add_table(
        doc,
        [
            ("Dispositivo", "Qué tener abierto", "Rol en la demostración"),
            ("Impreso en papel", "CHEK_LISK_Imprimir_Docente.pdf (5–6 páginas)", "Entregar en mano al Prof. Raúl para que marque Sí / No / Obs."),
            ("MacBook (Escritorio)", "1) Chrome/Safari en https://delfi-store-nine.vercel.app (Admin)\n2) Carpeta OneDrive UNIDAD 6 con Act. 17, 18, 19 y 20 + ZIP código", "Mostrar Dashboard, Pedidos en vivo, POS, Kardex, Facturas, CSV/Backup y Manuales."),
            ("iPhone 1 (Principal)", "PWA instalada / Safari en https://delfi-store-nine.vercel.app (Cliente)", "Hacer la compra real, mapa Tlapa, rechazo/aprobación de tarjeta y ver Sync en vivo."),
            ("iPhone 2 (Apoyo)", "Este archivo Guia_Defensa_Presencial_50_Puntos.pdf en Archivos/OneDrive", "Leer tu acordeón 50/50 discreto y tener a la mano cupones y tarjetas de prueba."),
        ],
        [1.35, 3.0, 2.85],
        font_size=8.2,
    )

    c.add_callout(
        doc,
        "Datos exactos de prueba para usar en vivo sin exponer datos personales reales:",
        "• Cuentas de demostración (tus credenciales habituales): Cliente (juan@gmail.com) en iPhone 1 · Admin (admin@delfistore.com) en MacBook.\n"
        "• Cupón activo de prueba: BIENVENIDO10 (10% de descuento; envío gratis automático desde $899 MXN).\n"
        "• Tarjetas Stripe Test / Simulador: Aprobada Visa -> chip 'Pago aprobado' (4242 4242 4242 4242, cualquier vigencia futura y CVV 3 dígitos) | "
        "Rechazada -> chip 'Tarjeta rechazada' (4000 0000 0000 0002) | 3D Secure Simulador -> chip '3D Secure' + OTP 123456 | SPEI -> botón Confirmar SPEI.\n"
        "• Facturación CFDI 4.0 Sandbox (/facturar): botón 'Autocompletar datos SAT de prueba' (RFC CAOJ010101ABC, CP 41304, Régimen 626).",
    )

    doc.add_heading("2. Guión de demostración de pruebas reales en vivo (12 minutos · 7 actos)", level=1)
    c.add_numbered(
        doc,
        [
            ("Acto 1 · Catálogo mobile-first y Salud en nube (1 min)", "En Mac abrir /api/health (200 OK conectado) y mostrar el catálogo responsivo lado a lado en MacBook e iPhone 1. Probar búsqueda 'bolsa', filtro 'Calzado y Tenis' y tallas MX."),
            ("Acto 2 · Compra móvil + Mapa Tlapa sin código postal (2 min)", "En iPhone 1 agregar producto, aplicar cupón BIENVENIDO10, marcar 'Mi calle no tiene nombre' con referencias, tocar un punto del mapa OSM en Tlapa (CP opcional), elegir Pago en línea y confirmar orden (descuento atómico en BD)."),
            ("Acto 3 · Prueba negativa + Prueba positiva de Pago (2 min)", "En el pedido recién creado en iPhone 1: primero probar tarjeta rechazada (muestra mensaje claro, guarda motivo de fallo y mantiene orden pendiente) -> luego pagar con tarjeta de prueba aprobada (Stripe Test o Simulador 4242) -> mostrar Recibo con folio DS-... y últimos 4 dígitos."),
            ("Acto 4 · Sincronización en tiempo real MacBook <-> iPhone 1 (2 min)", "Poner iPhone 1 junto a MacBook SIN recargar Safari: en Mac (/admin/orders) pasar la orden a 'Enviar / En camino' (genera PIN de 4 dígitos y guía DS-TLP-...) y luego a 'Entregado y cobrado'. Mostrar cómo iPhone 1 cambia solo en ~2 segundos."),
            ("Acto 5 · Posventa empresarial: CFDI 4.0 XML y Devolución RMA (2 min)", "En el recibo tocar 'Facturar (CFDI 4.0)', pulsar 'Autocompletar datos SAT de prueba', emitir y descargar el XML 4.0 real. Después abrir la orden entregada y mostrar el formulario RMA (y en Mac /admin/returns cómo reingresa al Kardex)."),
            ("Acto 6 · Terminal POS, Kardex, Respaldo JSON y CSV (2 min)", "En Mac abrir /admin/pos: escanear/agregar un SKU, cobrar en efectivo mostrando cálculo de cambio, ticket térmico de 80 mm y Corte X del día. Luego en /admin/orders descargar 'Exportar CSV' y 'Respaldo JSON' (sin contraseñas) y en /admin enseñar Dashboard Ejecutivo."),
            ("Acto 7 · Seguridad RBAC y Evidencias Tema VI (1 min)", "Con sesión Cliente en iPhone 1 intentar abrir /admin (redirige a '/'). Cerrar mostrando en Mac la carpeta UNIDAD 6 con Casarez_JoseLuis_U6_Act_17.pdf (pruebas reales + ZAP + estrés + BD), Act_18 (Acta), Act_19 (50/50) y Act_20 (Manuales + 6 diagramas)."),
        ],
    )

    doc.add_page_break()
    doc.add_heading("3. Explicación punto por punto de los 50 criterios (CHEK_LISK.pdf)", level=1)
    doc.add_paragraph(
        "Usa esta tabla cuando el profesor te pregunte por un reactivo específico de la hoja impresa:"
    )

    for sec_title, items in c.CHEK_LISK_SECTIONS:
        doc.add_heading(sec_title, level=2)
        rows = [("ID", "Criterio oficial", "Qué decirle al Prof. Raúl (resumen)", "Cómo demostrarlo en vivo")]
        for item_id, text, explain, demo, _ in items:
            rows.append((item_id, text, explain, demo))
        c.add_table(doc, rows, [0.45, 1.85, 2.55, 2.35], header=True, font_size=7.9)

    doc.add_heading("4. Respuestas rápidas a posibles preguntas del evaluador", level=2)
    c.add_bullets(
        doc,
        [
            ("¿Por qué Stripe y CFDI dicen Prueba / Sandbox?", "Porque el entorno es académico-práctico (sin cobro bancario real ni PAC fiscal SAT pagado), pero la arquitectura calcula totales reales en servidor, verifica firma HMAC en webhooks Stripe y genera estructura XML CFDI 4.0 auténtica."),
            ("¿Cómo evitas que un atacante modifique el precio desde el navegador?", "place-order.ts y create-session/route.ts ignoran los precios del navegador; recalculan todo desde PostgreSQL en centavos y validan el stock condicionalmente dentro de una transacción Prisma ($transaction)."),
            ("¿Por qué el código y los manuales cumplen el Bloque F?", "Act. 20 contiene los 6 diagramas actualizados (incluyendo Colaboración y Secuencia), el código clave real comentado, el Manual Técnico (Sec. 17) y el Manual de Usuario (Sec. 18), además del ZIP de código para la MacBook."),
        ],
    )

    out_path = c.OUT_DIR / "Guia_Defensa_Presencial_50_Puntos.docx"
    doc.save(out_path)
    return out_path


def main() -> None:
    p1 = build_printable_checklist()
    p2 = build_defense_guide()
    print("KIT_OK:", p1)
    print("KIT_OK:", p2)


if __name__ == "__main__":
    main()
