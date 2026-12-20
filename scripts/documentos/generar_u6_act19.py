"""Generador reproducible de Actividad 19 · Software 100% verificado y validado + CHEK_LISK.pdf (40%).
Produce `output/unidad-06/Casarez_JoseLuis_U6_Act_19.docx` con portada oficial ITSM,
ficha de despliegue al 100%, capturas completas de los módulos web/móvil/POS/Kardex/CFDI y
los 50 criterios verbatim de CHEK_LISK.pdf con autoverificación y columna de validación docente.
"""

from __future__ import annotations

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import unidad06_common as c


def build_act19() -> Path:
    doc = c.new_document(
        title="Actividad 19 · Software 100% Verificado y Lista de Cotejo CHEK_LISK",
        footer_label="Unidad VI · Actividad 19 (40%)",
    )
    c.add_official_cover(
        doc,
        activity_short="ACTIVIDAD 19",
        subtitle_line="Tema VI · Presentación presencial del software al 100% + Lista CHEK_LISK.pdf (Valor 40%)",
        doc_title_lines=("Software 100% Verificado", "y Lista de Cotejo · Delfi Store"),
    )

    # 1. Ficha ejecutiva de verificación del software
    doc.add_heading("1. Ficha del software terminado al 100 % para presentación", level=1)
    doc.add_paragraph(
        "Delfi Store se encuentra desplegado al 100 % en entorno público productivo académico, accesible desde "
        "navegadores de escritorio (MacBook / Windows), iPhone 16/17 Pro Max como PWA instalable y teléfonos "
        "Android mediante su paquete APK nativo de Capacitor."
    )
    c.add_table(
        doc,
        [
            ("Elemento de presentación", "Detalle verificado en vivo"),
            ("URL pública de producción", "https://delfi-store-nine.vercel.app (Despliegue READY · HTTPS/HSTS)"),
            ("Endpoint de salud", "https://delfi-store-nine.vercel.app/api/health -> 200 {\"status\":\"ok\",\"database\":\"connected\"}"),
            ("Base de datos en la nube", "Supabase PostgreSQL 17 (14 tablas normalizadas + RLS activo · 69 productos · 253 SKUs)"),
            ("Aplicación móvil Android (APK)", "output/apk/TiendaRopa-android.apk (3,670,480 bytes · Capacitor 6 · Drive institucional)"),
            ("Aplicación móvil iOS (PWA)", "manifest.webmanifest + Service Worker seguro + Apple Touch Icon + safe-area Dynamic Island"),
            ("Roles listos para demostración", "Admin Tienda Ortiz (admin@delfistore.com) · Cliente Comprador (juan@gmail.com)"),
            ("Repositorio público GitHub", "https://github.com/LuisD6/delfi-store (rama main · accesible sin iniciar sesión)"),
            ("Manuales integrados en el sistema", "/manuales · /manuales/usuario · /manuales/tecnico (accesibles desde Menú y Footer)"),
            ("App nativa iOS 26 (Liquid Glass)", "ios-swiftui/DelfiStoreiOS (SwiftUI + API REST móvil /api/mobile/*)"),
            ("Módulos activos al 100 %", "Catálogo 9 categorías, Mapa Tlapa OSM, 4 Pagos + Stripe Test + Simulador 3DS, Sync 2s, POS, Kardex, Cupones, RMA, CFDI 4.0 XML, Reportes CSV/Backup JSON, Legales y Manuales integrados"),
        ],
        [2.05, 4.95],
        font_size=8.2,
    )

    # 2. Capturas completas de pantallas del sistema en funcionamiento
    doc.add_heading("2. Evidencia visual completa del software funcionando (sin recortes)", level=1)
    doc.add_paragraph(
        "Todas las capturas corresponden al funcionamiento real de Delfi Store en producción (Vercel + Supabase Cloud) "
        "y en vista responsiva 390×844 / 1366×900:"
    )

    c.add_figure(
        doc,
        "Pantalla 1 · Vista móvil cliente: Catálogo boutique, detalle sin recorte de producto y mapa gratuito en Tlapa de Comonfort.",
        c.make_strip([
            "docs/evidencias/inc7/02_mobile_390_home.png",
            "docs/evidencias/inc7/03_mobile_390_product_fixed.png",
            "docs/evidencias/inc5b/03_mobile_address_map.png",
        ]),
        width_in=6.7,
    )
    c.add_figure(
        doc,
        "Pantalla 2 · Flujo real en producción móvil: Checkout con cupón, Pago aprobado (Visa **** 4242) y Autofacturación CFDI 4.0 XML.",
        c.make_strip([
            "docs/evidencias/prod_live/01_mobile_order_checkout.png",
            "docs/evidencias/prod_live/02_mobile_receipt_paid.png",
            "docs/evidencias/prod_live/03_mobile_cfdi40.png",
        ]),
        width_in=6.7,
    )
    doc.add_page_break()
    c.add_figure(
        doc,
        "Pantalla 3 · Administración en la nube: Dashboard Ejecutivo de KPIs y Terminal POS con Ticket Térmico 80 mm.",
        c.make_strip([
            "docs/evidencias/prod_live/04_desktop_admin_dashboard.png",
            "docs/evidencias/prod_live/05_desktop_admin_pos_ticket.png",
        ], target_height=450),
        width_in=6.8,
    )
    c.add_figure(
        doc,
        "Pantalla 4 · Operación integral: Inventario Kardex por SKU, Reporte de órdenes (CSV/JSON) y Devoluciones RMA.",
        c.make_strip([
            "docs/evidencias/inc8a/02_admin_inventory_kardex.png",
            "docs/evidencias/inc7/01_admin_reporte_ordenes.png",
            "docs/evidencias/inc8b/03_admin_returns.png",
        ], target_height=420),
        width_in=6.8,
    )

    # 3. Capturas de las mejoras y módulos nuevos agregados (Manuales integrados)
    doc.add_page_break()
    doc.add_heading("3. Capturas de mejoras y módulos nuevos agregados al sistema", level=1)
    doc.add_paragraph(
        "Atendiendo la observación del docente, se incorporaron el Manual de Usuario y el Manual Técnico "
        "directamente dentro de la aplicación web en producción (enlaces disponibles en el menú lateral y en "
        "el pie de página), con vista optimizada para escritorio, celular y botón de impresión / guardado PDF:"
    )
    c.add_figure(
        doc,
        "Mejora 1 · Centro de Manuales integrado (/manuales) en producción con accesos a Usuario, Técnico, GitHub y /api/health.",
        "docs/evidencias/u6_final/01_manuales_hub_desktop.png",
        width_in=6.6,
        max_height_in=3.45,
    )
    c.add_figure(
        doc,
        "Mejora 2 · Manual de Usuario integrado (/manuales/usuario) en escritorio (1366×900) y vista móvil (500×900).",
        c.make_strip([
            "docs/evidencias/u6_final/02_manual_usuario_desktop.png",
            "docs/evidencias/u6_final/04_manual_usuario_mobile.png",
        ], target_height=460),
        width_in=6.7,
        max_height_in=3.45,
    )
    c.add_figure(
        doc,
        "Mejora 3 · Manual Técnico integrado (/manuales/tecnico) con arquitectura, 14 tablas, API REST, seguridad e instalación.",
        "docs/evidencias/u6_final/03_manual_tecnico_desktop.png",
        width_in=6.6,
        max_height_in=3.45,
    )

    # 4. Lista de Cotejo Oficial CHEK_LISK.pdf (50 criterios)
    doc.add_page_break()
    doc.add_heading("4. Lista de Cotejo Oficial para Evaluar el Sistema (CHEK_LISK.pdf · 50 criterios)", level=1)
    doc.add_paragraph(
        "A continuación se documenta el cumplimiento verificable de cada uno de los 50 reactivos del instrumento oficial "
        "CHEK_LISK.pdf (Bloques A a F). La columna derecha queda habilitada para la verificación presencial del docente."
    )
    c.add_table(
        doc,
        [
            ("Nombre del sistema", "Delfi Store (Tienda Ortiz)", "Fecha", c.COMMON_META["fecha"]),
            ("Tipo de sistema", "Web [X] · Escritorio [ ] · Móvil [X] (PWA + APK)", "Integrante", f"{c.COMMON_META['alumno']} ({c.COMMON_META['control']})"),
        ],
        [1.45, 2.75, 0.85, 1.95],
        header=False,
        font_size=8.2,
    )

    for sec_title, items in c.CHEK_LISK_SECTIONS:
        doc.add_heading(sec_title, level=2)
        rows = [("ID", "Criterio oficial (CHEK_LISK.pdf)", "Auto-eval.", "Evidencia técnica y trazabilidad en Delfi Store", "Eval. docente")]
        for item_id, text, explain, _, ref in items:
            rows.append((item_id, text, "Sí", f"{explain}\nRef.: {ref}", "Sí ○  No ○\nParcial ○"))
        c.add_table(doc, rows, [0.42, 1.88, 0.62, 3.18, 0.90], header=True, font_size=7.6)

    c.add_callout(
        doc,
        "Resumen de autoverificación previa a la defensa presencial:",
        "Total de reactivos oficiales evaluados: 50 de 50 (Bloques A: 10, B: 8, C: 8, D: 8, E: 8, F: 8). "
        "Criterios cumplidos en vivo: 50 (100 %). Criterios no cumplidos o parciales: 0.",
        fill="ECFDF5",
        border="15803D",
    )

    c.add_signature_block(
        doc,
        [
            ("Presentador (Alumno)", c.COMMON_META["alumno"], f"Matrícula {c.COMMON_META['control']} · {c.COMMON_META['grupo']}"),
            ("Evaluador Presencial (Docente)", c.COMMON_META["docente"], "ITSM · ISC-1205 Verificación y Validación"),
        ],
    )

    out_path = c.OUT_DIR / "Casarez_JoseLuis_U6_Act_19.docx"
    doc.save(out_path)
    return out_path


if __name__ == "__main__":
    p = build_act19()
    print("ACT19_OK:", p)
