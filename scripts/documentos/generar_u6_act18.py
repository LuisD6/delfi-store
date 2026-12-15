"""Generador reproducible de Actividad 18 · Plan de entrega del proceso de pruebas y cierre formal (30%).
Produce `output/unidad-06/Casarez_JoseLuis_U6_Act_18.docx` con portada oficial ITSM,
plan de entrega, métricas consolidadas, sección de cierre del proyecto y Acta de Cierre Formal editable.
"""

from __future__ import annotations

import sys
from pathlib import Path
from docx.shared import Pt

sys.path.insert(0, str(Path(__file__).resolve().parent))
import unidad06_common as c


def build_act18() -> Path:
    doc = c.new_document(
        title="Actividad 18 · Plan de entrega del proceso de pruebas y cierre formal",
        footer_label="Unidad VI · Actividad 18 (30%)",
    )
    c.add_official_cover(
        doc,
        activity_short="ACTIVIDAD 18",
        subtitle_line="Tema VI · Plan de entrega del proceso de pruebas y cierre formal (Valor 30%)",
        doc_title_lines=("Plan de Entrega de Pruebas", "y Cierre Formal · Delfi Store"),
    )

    # 1. Plan de entrega del proceso de pruebas
    doc.add_heading("1. Plan de entrega del proceso de pruebas", level=1)
    doc.add_heading("1.1 Propósito y objetivos de la entrega", level=2)
    doc.add_paragraph(
        "Establecer de forma ordenada, verificable y auditable la entrega oficial de los resultados, "
        "artefactos ejecutables, evidencias de prueba y documentación técnica del sistema Delfi Store "
        "(Tienda Ortiz), concluyendo formalmente el ciclo de Verificación y Validación del Software (ISC-1205)."
    )
    c.add_bullets(
        doc,
        [
            ("Objetivo 1 · Trazabilidad documental", "Entregar en formato editable (DOCX) y lectura fija (PDF) las matrices de pruebas, defectos cerrados, manuales técnico y de usuario, diagramas actualizados y lista de cotejo 50/50."),
            ("Objetivo 2 · Evidencia ejecutable en vivo", "Garantizar acceso público continuo al software desplegado en https://delfi-store-nine.vercel.app (Web y PWA iOS) y al paquete Android instalable TiendaRopa-android.apk."),
            ("Objetivo 3 · Cierre formal y conformidad", "Dejar registradas las métricas finales, el alcance exacto de entorno de práctica (Sandbox) y el Acta de Cierre lista para firma del alumno, cliente y docente."),
        ],
    )

    doc.add_heading("1.2 Alcance probado y delimitaciones de operación", level=2)
    c.add_table(
        doc,
        [
            ("Componente / Módulo", "Alcance verificado en la entrega", "Entorno / Delimitación"),
            ("Catálogo Web, PWA iOS y APK Android", "69 productos en 9 categorías, 253 variantes SKU, búsqueda, filtros y favoritos", "Producción Vercel + Supabase Cloud"),
            ("Geolocalización y Envíos Tlapa", "16 zonas locales, pin en mapa OSM, calle sin nombre, envío gratis >= $899 y PIN entrega", "100 % funcional ($0 MXN/mes)"),
            ("Pagos Locales y Pasarela Electrónica", "Efectivo, SPEI, Terminal al recibir, Stripe Test Mode (coupons + webhook) y Simulador 3DS", "Stripe en Test Mode (sin cargo bancario real)"),
            ("POS Mostrador y Control de Inventario", "Venta en mostrador, lector SKU/barras, Corte X, ticket 80 mm y Kardex StockMovement", "Operativo conectado al mismo inventario web"),
            ("Posventa: CFDI 4.0, RMA y Cupones", "Autofacturación XML 4.0, Factura Global XAXX010101000, devoluciones con retorno a Kardex", "CFDI Sandbox (sin timbrado PAC ante el SAT)"),
            ("Seguridad, Reportes y Respaldos", "RBAC, IDOR 403, Rate Limit 429, OWASP ZAP limpio, CSV UTF-8 BOM, JSON y SQL pg_dump", "14/14 tablas con RLS en Supabase Cloud"),
        ],
        [1.75, 3.25, 2.0],
        font_size=8.1,
    )

    doc.add_heading("1.3 Inventario oficial de evidencias y artefactos entregados", level=2)
    c.add_table(
        doc,
        [
            ("Clave", "Artefacto entregado", "Ubicación / Formato", "Estado"),
            ("ENT-01", "Aplicación Web y PWA en producción", "https://delfi-store-nine.vercel.app", "Activa (HTTP 200)"),
            ("ENT-02", "Aplicación Android instalable (Capacitor)", "output/apk/TiendaRopa-android.apk (3.67 MB) + Drive", "Compilada y verificada"),
            ("ENT-03", "Expediente técnico de pruebas (Act. 17)", "Casarez_JoseLuis_U6_Act_17.docx / .pdf", "Completo y auditado"),
            ("ENT-04", "Plan de entrega y Acta de cierre (Act. 18)", "Casarez_JoseLuis_U6_Act_18.docx / .pdf", "Completo y auditado"),
            ("ENT-05", "Software 100 % + Lista CHEK_LISK 50/50 (Act. 19)", "Casarez_JoseLuis_U6_Act_19.docx / .pdf + hoja impresión", "50/50 cubiertos"),
            ("ENT-06", "Proyecto completo 18 secciones y Manuales (Act. 20)", "Casarez_JoseLuis_U6_Act_20.docx / .pdf", "6 diagramas + Manuales"),
            ("ENT-07", "Evidencias crudas (JSONs + capturas + backup SQL)", "docs/evidencias/ (act15..prod_live) y output/backups/", "Respaldadas"),
            ("ENT-08", "Paquete portátil MacBook / USB / Google Drive", "OneDrive UNIDAD 6 + DelfiStore_Codigo_y_Evidencias_Mac.zip", "Sincronizado"),
        ],
        [0.7, 2.3, 2.75, 1.25],
        font_size=8.1,
    )

    doc.add_heading("1.4 Métricas consolidadas del proceso de verificación y validación", level=2)
    c.add_table(
        doc,
        [
            ("Indicador de calidad", "Valor medido", "Meta requerida", "Resultado"),
            ("Tasa de aprobación en pruebas funcionales y E2E", "100 % (PROD_LIVE_PASS + BN 11/11)", ">= 95 %", "SUPERADO"),
            ("Cobertura estructural de ramas (Caja Blanca)", "100 % (19/19 casos críticos)", ">= 85 %", "SUPERADO"),
            ("Cumplimiento de Lista de Cotejo oficial (CHEK_LISK.pdf)", "50 / 50 criterios (100 %)", "100 %", "CUMPLIDO"),
            ("Tasa de cierre de defectos detectados", "8 / 8 cerrados (0 abiertos)", "100 % críticos", "CUMPLIDO"),
            ("Errores HTTP 5xx / consola / hidratación en producción", "0 / 0 / 0", "0 errores", "CUMPLIDO"),
            ("Disponibilidad bajo estrés (590 peticiones)", "100 % respuestas válidas", ">= 99 %", "SUPERADO"),
            ("Paridad en restauración de base de datos", "9 / 9 tablas (100 %)", "100 %", "CUMPLIDO"),
        ],
        [2.75, 1.85, 1.2, 1.2],
        font_size=8.2,
    )

    doc.add_heading("1.5 Logística de entrega y criterios de conformidad", level=2)
    c.add_bullets(
        doc,
        [
            ("Modalidad de entrega acordada", "Demostración presencial en aula ante el docente MTI. Raúl Cruz Romero (MacBook como administrador + iPhone como comprador + hoja impresa CHEK_LISK.pdf), entrega digital en plataforma Moodle ITSM y respaldo íntegro en memoria USB / Google Drive institucional."),
            ("Criterio de aceptación de la entrega", "El evaluador constata en vivo los flujos cliente-servidor, verifica la inexistencia de errores de ejecución o desbordamiento móvil y valida la correspondencia de los documentos DOCX/PDF con el sistema real."),
        ],
    )

    # 2. Cierre del proyecto
    doc.add_page_break()
    doc.add_heading("2. Cierre del proyecto", level=1)
    doc.add_heading("2.1 Resultados clave alcanzados", level=2)
    c.add_bullets(
        doc,
        [
            ("Transformación omnicanal real", "Delfi Store evolucionó de un catálogo inicial básico a una solución integral que conecta Tienda Web/PWA/APK con Caja Mostrador (POS), Kardex por talla/SKU, logística con PIN de entrega, devoluciones RMA y autofacturación CFDI 4.0 Sandbox."),
            ("Despliegue público estable a costo cero", "La infraestructura gratuita seleccionada (Vercel Hobby, Supabase Cloud, Leaflet/OSM y enlaces directos WhatsApp) opera en vivo sin cargos mensuales recurrentes durante toda la etapa académica y piloto inicial."),
            ("Madurez de calidad comprobada", "Las fallas de producción identificadas en auditoría real (cupones en Stripe y desfase horario de hidratación SSR) fueron diagnosticadas, corregidas y verificadas en un nuevo despliegue antes del cierre."),
        ],
    )

    doc.add_heading("2.2 Matriz de cumplimiento de criterios de éxito", level=2)
    c.add_table(
        doc,
        [
            ("Criterio de éxito definido", "Evidencia de cumplimiento verificable", "Estatus"),
            ("Operar al 100 % en dispositivos móviles (iPhone y Android)", "PWA verificada en 390×844 sin traslapes + APK Capacitor compilado (3.67 MB)", "Cumplido"),
            ("Proteger integridad de precios, stock y acceso por rol", "Recálculo en BD, stock por SKU atómico, RBAC/IDOR 403, RLS 14/14 y OWASP ZAP", "Cumplido"),
            ("Incorporar pago electrónico con pruebas reales y simulador", "Stripe Checkout Session en Test Mode + Webhook HMAC + Simulador Luhn/3DS/SPEI", "Cumplido"),
            ("Entregar documentación oficial completa (Tema VI Act. 17–20)", "4 expedientes DOCX+PDF validados en Word COM con 6 diagramas y manuales", "Cumplido"),
        ],
        [2.3, 3.65, 1.05],
        font_size=8.2,
    )

    doc.add_heading("2.3 Lecciones aprendidas y ruta de continuidad", level=2)
    c.add_bullets(
        doc,
        [
            ("Lecciones técnicas", "Las pruebas E2E ejecutadas directamente contra el despliegue productivo en Vercel detectaron diferencias reales entre localhost y SSR en la nube (zona horaria UTC), demostrando el valor de validar el ambiente final antes del cierre."),
            ("Lecciones metodológicas", "Trabajar por incrementos acotados con bitácora compartida (ESTADO.md y BITACORA.md) y scripts reproducibles permitió conservar 100 % la integridad de los datos existentes y acelerar la generación documental sin inconsistencias."),
            ("Continuidad futura (Residencia Profesional / Piloto real)", "Si el alumno selecciona este ecosistema para Residencias Profesionales o adopción comercial, la base ya cuenta con inventario, POS y pasarela preparados para incorporar un cliente comercial real o habilitar llaves productivas de cobro y timbrado."),
        ],
    )

    # 3. Acta de Cierre Formal
    doc.add_page_break()
    doc.add_heading("3. Acta de Cierre Formal del Proyecto", level=1)
    c.add_table(
        doc,
        [
            ("Campo del Acta", "Dato oficial registrado"),
            ("Folio de cierre", "ACTA-CIERRE-ISC1205-2026-DS01"),
            ("Lugar y fecha", "Tlapa de Comonfort, Guerrero · 15 de diciembre de 2026"),
            ("Proyecto / Sistema", "Delfi Store — Plataforma de Comercio Electrónico Omnicanal Mobile-First"),
            ("Institución / Asignatura", "Instituto Tecnológico Superior de la Montaña (ITSM) · ISC-1205 Verificación y Validación del Software"),
            ("Cliente / Organización", "Tienda Ortiz (Representante: Zoila Ortiz) · Entorno de práctica académica realista"),
            ("Alumno responsable", "José Luis Casarez Ortiz · Número de control: S22120015 · Grupo: 9.º A"),
            ("Docente evaluador", "MTI. Raúl Cruz Romero"),
        ],
        [2.05, 4.95],
        font_size=8.5,
    )

    doc.add_heading("Declaraciones de entrega y conformidad", level=2)
    doc.add_paragraph(
        "Por medio de la presente Acta de Cierre Formal se hace constar que el alumno responsable "
        "José Luis Casarez Ortiz concluyó el desarrollo, despliegue público, batería de pruebas reales "
        "(funcionales, estructurales, base de datos, seguridad, estrés, usabilidad y recuperación) y "
        "la documentación completa del sistema Delfi Store en su versión v1.0-ISC1205."
    )
    doc.add_paragraph(
        "Se hace entrega de: (1) acceso al sistema en producción https://delfi-store-nine.vercel.app; "
        "(2) paquete instalable Android TiendaRopa-android.apk; (3) código fuente y scripts de respaldo en "
        "medio digital (USB / Google Drive / OneDrive); (4) Manual Técnico y Manual de Usuario incluidos en "
        "la Actividad 20; y (5) expediente de pruebas y lista de cotejo CHEK_LISK.pdf con el 100 % de los "
        "criterios verificados. Queda expresamente asentado que las integraciones de pago con tarjeta "
        "(Stripe Test Mode) y facturación (CFDI 4.0 XML) operan en modo académico de pruebas/sandbox."
    )

    c.add_table(
        doc,
        [("Observaciones finales del cliente o evaluador al momento del cierre:", ""), ("\n\n", "")],
        [5.5, 1.5],
        header=False,
        font_size=8.6,
        zebra=False,
    )

    p_f = doc.add_paragraph()
    p_f.paragraph_format.space_before = Pt(6)
    p_f.paragraph_format.keep_with_next = True
    r = p_f.add_run("Estando las partes de acuerdo en el alcance y evidencia presentada, firman de conformidad al calce:")
    r.font.size = Pt(9.5)

    c.add_signature_block(
        doc,
        [
            ("Entrega (Alumno Responsable)", c.COMMON_META["alumno"], f"Matrícula {c.COMMON_META['control']} · {c.COMMON_META['grupo']}"),
            ("Recibe (Cliente Representante)", c.COMMON_META["representante"], c.COMMON_META["cliente"]),
            ("Valida (Docente Evaluador)", c.COMMON_META["docente"], "ITSM · ISC-1205"),
        ],
    )

    out_path = c.OUT_DIR / "Casarez_JoseLuis_U6_Act_18.docx"
    doc.save(out_path)
    return out_path


if __name__ == "__main__":
    p = build_act18()
    print("ACT18_OK:", p)
