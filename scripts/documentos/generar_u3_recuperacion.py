"""Generador reproducible de entregables de recuperación · UNIDAD 3 (Verificación).
Produce en `output/unidad-03/` y sincroniza en OneDrive `UNIDAD 3`:
  - Casarez_JoseLuis_U3_Act_07.docx / .pdf  (Actividad 07 · Proyecto · 14 secciones, 20%)
  - Casarez_JoseLuis_U3_Act_08.docx / .pdf  (Actividad 08 · Software · Pantallas completas sin recortes, 20%)
  - Casarez_JoseLuis_U3_Act_09.docx / .pdf  (Actividad 09 · Prácticas · Solicitud formal de requerimientos, 20%)
"""

from __future__ import annotations

import shutil
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import unidad06_common as c

OUT_U3 = c.ROOT / "output" / "unidad-03"
OUT_U3.mkdir(parents=True, exist_ok=True)

ONEDRIVE_U3 = Path(
    r"C:\Users\casar\OneDrive - itsm-tlapa.edu.mx\Ingeniería en Sistemas Computacionales"
    r"\Semestre 9\2. Verificación y Validación (ISC-1205)\UNIDAD 3"
)
ONEDRIVE_U3.mkdir(parents=True, exist_ok=True)

FECHA_U3 = "18 de diciembre de 2026"

ACT07_HEADINGS = [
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
    "12. Cronograma de actividades",
    "13. Costo del software",
    "14. Pantallas y código del proyecto",
]


def _snippet(rel_path: str, start_line: int, end_line: int) -> str:
    lines = (c.ROOT / rel_path).read_text(encoding="utf-8").splitlines()
    selected = lines[start_line - 1 : end_line]
    return "\n".join(f"{start_line + i:>3}: {ln}" for i, ln in enumerate(selected))


def build_act07(page_map: dict[str, int] | None = None) -> Path:
    doc = c.new_document(
        title="Actividad 07 · Proyecto Delfi Store (Tema III · Verificación)",
        footer_label="Unidad III · Actividad 07 (20%)",
    )

    c.add_official_cover(
        doc,
        activity_short="ACTIVIDAD 07",
        subtitle_line="Tema III · Verificación · Documentación de Proyecto (Valor 20%)",
        doc_title_lines=("Proyecto de Software", "Delfi Store · Tienda Ortiz"),
        unit_short="UNIDAD III",
        date_str=FECHA_U3,
    )

    doc.add_heading("2. Introducción", level=1)
    doc.add_paragraph(
        "El presente documento integra la documentación técnica actualizada de Delfi Store (04-tienda-ropa) "
        "correspondiente al Tema III (Verificación) de la asignatura Verificación y Validación del Software "
        "(ISC-1205) en el Instituto Tecnológico Superior de la Montaña (ITSM). Retoma la base formal de la "
        "Actividad 06 y añade el cronograma de trabajo, la estructura de costos del software, las capturas "
        "reales del sistema y extractos verificables del código fuente."
    )
    doc.add_paragraph(
        "Delfi Store es una tienda en línea mobile-first y punto de venta omnicanal orientada a Tienda Ortiz "
        "(representada por Zoila Ortiz) en Tlapa de Comonfort, Guerrero. El sistema permite comercializar "
        "ropa, calzado, bolsas, cinturones, accesorios y cosméticos con catálogo de 69 productos y 253 variantes "
        "SKU, direcciones locales sobre mapa de Tlapa, cuatro métodos de pago (efectivo contraentrega, "
        "transferencia SPEI, terminal al recibir y pago electrónico con tarjeta en modo prueba/sandbox), "
        "sincronización en tiempo real entre cliente y administrador, PWA para iPhone, APK Android y app nativa "
        "SwiftUI para iOS 26."
    )
    c.add_callout(
        doc,
        "Alcance académico y entorno operativo",
        "La aplicación opera en vivo en https://delfi-store-nine.vercel.app sobre infraestructura gratuita "
        "(Vercel + Supabase PostgreSQL 17 + Vercel Blob). Tanto Stripe Checkout como la emisión CFDI 4.0 "
        "se ejecutan en modo prueba / sandbox sin cargos bancarios reales ni timbrado fiscal ante el SAT.",
    )
    doc.add_page_break()

    doc.add_heading("3. Índice de contenido", level=1)
    idx_rows = [["Sección", "Descripción", "Página"]]
    descs = {
        "1. Portada": "Portada institucional con datos de alumno, docente y asignatura.",
        "2. Introducción": "Propósito del expediente, alcance de Delfi Store y entorno cloud.",
        "3. Índice de contenido": "Tabla de contenidos sincronizada con la paginación del PDF.",
        "4. Planteamiento del problema": "Situación actual de ventas locales en Tienda Ortiz.",
        "5. Objetivo general": "Propósito global del desarrollo y verificación del sistema.",
        "6. Objetivos específicos": "Metas técnicas, funcionales y de aseguramiento de calidad.",
        "7. Justificación": "Impacto operativo, económico, académico y tecnológico.",
        "8. Diagrama de caso de uso": "Actores y procesos clave del cliente y administrador.",
        "9. Diagrama entidad-relación": "Entidades de negocio y cardinalidades (14 entidades).",
        "10. Diagrama relacional": "Esquema normalizado en PostgreSQL con llaves PK/FK.",
        "11. Diagrama de estado": "Ciclo de vida de órdenes y devoluciones RMA.",
        "12. Cronograma de actividades": "Planificación por fases e incrementos de ingeniería.",
        "13. Costo del software": "Comparativa de costos académicos ($0 cloud) vs. referencia comercial.",
        "14. Pantallas y código del proyecto": "Evidencia visual de módulos y extractos de código real.",
    }
    for h in ACT07_HEADINGS:
        pg = str(page_map.get(h, "—")) if page_map else "—"
        idx_rows.append([h, descs[h], pg])
    c.add_table(doc, idx_rows, [2.15, 4.15, 0.7], font_size=8.2)
    doc.add_page_break()

    doc.add_heading("4. Planteamiento del problema", level=1)
    doc.add_paragraph(
        "En Tlapa de Comonfort, Guerrero, la mayoría de los comercios locales de ropa y accesorios gestionan "
        "sus pedidos mediante mensajes dispersos de WhatsApp, libretas o fotografías sueltas en redes sociales. "
        "Esta operación informal ocasiona cinco fallas recurrentes para Tienda Ortiz: (1) falta de control "
        "real de existencias por talla, provocando sobreventa de prendas agotadas; (2) demora al calcular "
        "envíos hacia colonias locales o calles sin nombre oficial; (3) imposibilidad de consultar el historial "
        "de pedidos y su estatus sin reiniciar o preguntar manualmente; (4) ausencia de trazabilidad entre "
        "ventas de mostrador y pedidos digitales; y (5) falta de comprobantes claros y mecanismos verificables "
        "de cancelación o devolución."
    )
    doc.add_paragraph(
        "Además, sin una arquitectura verificada con reglas de servidor (validación de precios desde base de "
        "datos, control de acceso por rol y transacciones atómicas de inventario), una tienda digital queda "
        "expuesta a errores de cobro, pérdida de datos y vulnerabilidades de seguridad."
    )

    doc.add_heading("5. Objetivo general", level=1)
    doc.add_paragraph(
        "Diseñar, desarrollar, verificar y desplegar una plataforma web y móvil omnicanal (Delfi Store) para "
        "Tienda Ortiz que centralice la gestión de catálogo, existencias por variante, pedidos locales con "
        "geolocalización en Tlapa de Comonfort, múltiples métodos de pago (incluyendo tarjeta en modo prueba) y "
        "administración en tiempo real, garantizando integridad transaccional, seguridad y usabilidad móvil."
    )

    doc.add_heading("6. Objetivos específicos", level=1)
    c.add_bullets(
        doc,
        [
            ("Catálogo e inventario SKU", "Implementar CRUD completo para productos, categorías e imágenes PNG con control de variantes por talla y Kardex de movimientos."),
            ("Experiencia mobile-first", "Construir una interfaz limpia adaptable a iPhone y Android, complementada con PWA, APK Android (Capacitor) y app nativa iOS 26 Liquid Glass."),
            ("Operación local en Tlapa", "Integrar 16 zonas de entrega, mapa interactivo gratuito (Leaflet/OSM), soporte de calles sin nombre con referencias y C.P. opcional."),
            ("Seguridad e integridad", "Aplicar autenticación JWT (NextAuth y Bearer HS256 móvil), contraseñas con bcryptjs, RBAC estricto y cálculo de totales únicamente en servidor."),
            ("Verificación y pruebas", "Documentar y ejecutar pruebas funcionales, de integridad de BD, seguridad (OWASP ZAP) y recuperación ante fallos."),
        ],
    )

    doc.add_heading("7. Justificación", level=1)
    doc.add_paragraph(
        "El proyecto se justifica en tres planos complementarios. En lo operativo, reduce el tiempo de atención "
        "de pedidos en Tienda Ortiz al automatizar disponibilidad por talla, cálculo de envío, folio único y "
        "seguimiento en vivo cada 2 segundos. En lo económico, aprovecha capas gratuitas de computación en la "
        "nube (Vercel, Supabase PostgreSQL y Vercel Blob) para demostrar que un comercio regional puede "
        "digitalizarse con inversión mensual nula en fase de prueba. En lo académico, materializa el ciclo "
        "completo de ingeniería y verificación exigido en ISC-1205, integrando trazabilidad de requisitos, "
        "diagramas UML/ER, control de cambios en Git y pruebas reproducibles."
    )
    doc.add_page_break()

    doc.add_heading("8. Diagrama de caso de uso", level=1)
    doc.add_paragraph(
        "El diagrama de casos de uso representa las interacciones principales entre el Cliente local, el "
        "Administrador de Tienda Ortiz y los servicios externos (Stripe Test Mode y almacenamiento Blob)."
    )
    c.add_figure(
        doc,
        "Figura 1. Diagrama de casos de uso de Delfi Store (Cliente, Administrador y servicios externos).",
        c.render_diagram_png("use_case"),
        width_in=6.7,
        max_height_in=4.3,
    )

    doc.add_heading("9. Diagrama entidad-relación", level=1)
    doc.add_paragraph(
        "El modelo conceptual abarca 14 entidades principales del negocio: usuarios, direcciones, zonas de "
        "entrega, categorías, productos, imágenes, variantes SKU, movimientos Kardex, cupones, órdenes, "
        "partidas, direcciones de envío, solicitudes de devolución RMA y solicitudes de factura CFDI 4.0."
    )
    c.add_figure(
        doc,
        "Figura 2. Diagrama entidad-relación (ER) del dominio comercial de Delfi Store.",
        c.render_diagram_png("er"),
        width_in=6.7,
        max_height_in=4.4,
    )
    doc.add_page_break()

    doc.add_heading("10. Diagrama relacional", level=1)
    doc.add_paragraph(
        "El esquema físico está implementado en PostgreSQL 17 mediante Prisma ORM con claves primarias UUID, "
        "restricciones de unicidad (slug, SKU, idempotencyKey), integridad referencial y políticas RLS."
    )
    c.add_figure(
        doc,
        "Figura 3. Diagrama relacional normalizado de Delfi Store en PostgreSQL 17.",
        c.render_diagram_png("relational"),
        width_in=6.7,
        max_height_in=4.5,
    )

    doc.add_heading("11. Diagrama de estado", level=1)
    doc.add_paragraph(
        "La máquina de estados regula el ciclo de vida de cada pedido evitando transiciones inválidas y "
        "asegurando que la cancelación reponga existencias exactamente una vez mediante el candado stockRestored."
    )
    c.add_figure(
        doc,
        "Figura 4. Diagrama de estados de pedidos y devoluciones RMA en Delfi Store.",
        c.render_diagram_png("state"),
        width_in=6.7,
        max_height_in=3.8,
    )
    doc.add_page_break()

    doc.add_heading("12. Cronograma de actividades", level=1)
    doc.add_paragraph(
        "El desarrollo y la verificación del sistema se ejecutaron en incrementos cortos y trazables durante "
        "el semestre agosto–diciembre de 2026:"
    )
    cron_rows = [
        ["Fase / Incremento", "Periodo", "Entregables principales", "Estado"],
        ["Fase 1 · Análisis y diseño (U1–U2)", "Sep – Oct 2026", "Requisitos base, Plan Maestro de Pruebas (Act. 05) y Expediente inicial (Act. 06).", "Completado"],
        ["Fase 2 · Arquitectura y estabilización (Inc. 1–3)", "Oct – Nov 2026", "Next.js 14 + Prisma, máquina de estados, idempotencia, RBAC y diseño móvil.", "Completado"],
        ["Fase 3 · Rediseño y nube (Inc. 4–5)", "Nov 2026", "Rediseño estilo SHEIN, 69 productos, mapa Tlapa, sync 2 s, Vercel + Supabase.", "Completado"],
        ["Fase 4 · Seguridad y Act. 15–16 (U5)", "Nov 2026", "Escaneo OWASP ZAP, cabeceras CSP/HSTS, regresión y evidencia Git.", "Completado"],
        ["Fase 5 · Pagos y movilidad (Inc. 6)", "Dic 2026", "Stripe Test Mode, simulador 3DS/SPEI, PWA iPhone y APK Android Capacitor.", "Completado"],
        ["Fase 6 · Omnicanal y cierre (Inc. 7–9)", "Dic 2026", "POS, Kardex, cupones, CFDI 4.0 sandbox, RMA, reportes CSV y defensa U6.", "Completado"],
        ["Fase 7 · App nativa iOS 26 (Inc. 10)", "17 dic 2026", "App SwiftUI Liquid Glass (DelfiStoreiOS) + API REST móvil /api/mobile/*.", "Completado"],
        ["Fase 8 · Recuperación U3–U4 y entrega", "18–19 dic 2026", "Documentación U3 (Act. 07–09), U4 (Act. 10, 12, 13) y subida final.", "En cierre"],
    ]
    c.add_table(doc, cron_rows, [1.95, 1.05, 3.05, 0.95], font_size=8.0)

    doc.add_heading("13. Costo del software", level=1)
    doc.add_paragraph(
        "Se presenta tanto la estimación de referencia comercial (si un tercero desarrollara e implementara la "
        "plataforma para un comercio real) como el costo real erogado en el entorno académico de pruebas ($0 MXN)."
    )
    cost_rows = [
        ["Concepto", "Detalle / Alcance", "Costo comercial est. (MXN)", "Entorno académico (MXN)"],
        ["Análisis y diseño UX/UI", "40 h · levantamiento, prototipo móvil y UML", "$12,000.00", "$0.00 (Proyecto escolar)"],
        ["Desarrollo Web + Backend + BD", "160 h · Next.js 14, Prisma, API REST, Admin/POS", "$56,000.00", "$0.00 (Proyecto escolar)"],
        ["Móvil (PWA + APK + iOS 26)", "60 h · Capacitor Android y SwiftUI Liquid Glass", "$24,000.00", "$0.00 (Personal Team)"],
        ["Pruebas, seguridad y QA", "36 h · Caja negra/blanca, ZAP, estrés, E2E", "$10,800.00", "$0.00 (Proyecto escolar)"],
        ["Hosting web (Vercel)", "Plan Hobby (académico) / Pro (comercial anual)", "$4,800.00 / año", "$0.00 / mes"],
        ["Base de datos (Supabase PG 17)", "Free tier 500 MB / Pro anual con backups", "$6,000.00 / año", "$0.00 / mes"],
        ["Dominio propio (.com / .mx)", "Registro DNS opcional para tienda real", "$350.00 / año", "$0.00 (subdominio vercel)"],
        ["Pasarela de pagos (Stripe)", "3.6 % + $3 MXN por transacción real", "Variable por venta", "$0.00 (Test Mode)"],
        ["TOTAL INICIAL ESTIMADO", "Desarrollo + primer año de operación", "$113,950.00", "$0.00"],
    ]
    c.add_table(doc, cost_rows, [1.85, 2.35, 1.45, 1.35], font_size=7.9)
    c.add_callout(
        doc,
        "Conclusión financiera",
        "La arquitectura adoptada permite validar el 100 % de la funcionalidad de negocio sin costo de "
        "infraestructura durante la evaluación académica, quedando lista para escalar a operación real con "
        "solo activar llaves de producción de Stripe, un PAC de timbrado CFDI y dominio personalizado.",
    )
    doc.add_page_break()

    doc.add_heading("14. Pantallas y código del proyecto", level=1)
    doc.add_paragraph(
        "A continuación se muestran capturas reales del sistema desplegado en producción junto con extractos "
        "clave del código fuente que garantizan seguridad en precios, pagos y atomicidad."
    )
    c.add_figure(
        doc,
        "Figura 5. Vista de escritorio en producción (https://delfi-store-nine.vercel.app) con 69 productos.",
        "docs/evidencias/prod/02_prod_desktop_home.png",
        width_in=6.5,
        max_height_in=3.4,
    )
    c.add_figure(
        doc,
        "Figura 6. Dashboard Ejecutivo del panel administrativo en vivo (/admin) con KPIs y alertas.",
        "docs/evidencias/prod_live/04_desktop_admin_dashboard.png",
        width_in=6.5,
        max_height_in=3.4,
    )
    doc.add_page_break()

    c.add_figure(
        doc,
        "Figura 7. Vista móvil de catálogo y comprobante electrónico pagado en producción.",
        c.make_strip([
            "docs/evidencias/prod/01_prod_mobile_home.png",
            "docs/evidencias/prod_live/02_mobile_receipt_paid.png",
            "docs/evidencias/prod_live/03_mobile_cfdi40.png",
        ]),
        width_in=6.5,
        max_height_in=3.2,
    )
    c.add_code_box(
        doc,
        "Extracto real 1 · Cálculo de precios en centavos en servidor (src/lib/pricing.ts)",
        _snippet("src/lib/pricing.ts", 35, 50),
    )
    c.add_code_box(
        doc,
        "Extracto real 2 · Cliente Stripe Test Mode y folio único (src/lib/payments.ts)",
        _snippet("src/lib/payments.ts", 6, 26),
    )

    out_path = OUT_U3 / "Casarez_JoseLuis_U3_Act_07.docx"
    doc.save(out_path)
    return out_path


def build_act08() -> Path:
    doc = c.new_document(
        title="Actividad 08 · Software Delfi Store (Pantallas completas sin recortes)",
        footer_label="Unidad III · Actividad 08 (20%)",
    )

    c.add_official_cover(
        doc,
        activity_short="ACTIVIDAD 08",
        subtitle_line="Tema III · Verificación · Presentación de Software (Pantallas Completas · Valor 20%)",
        doc_title_lines=("Software Funcional", "Delfi Store · Evidencias Completas"),
        unit_short="UNIDAD III",
        date_str=FECHA_U3,
    )

    doc.add_heading("1. Presentación y ficha técnica del software", level=1)
    doc.add_paragraph(
        "Este entregable documenta la presentación del software Delfi Store ante el docente evaluador "
        "(MTI. Raúl Cruz Romero), demostrando el cumplimiento de los requisitos solicitados para Tienda Ortiz "
        "(Zoila Ortiz) mediante pantallas completas del sistema sin recortes, obtenidas directamente de la "
        "aplicación en ejecución."
    )
    info_rows = [
        ["Atributo", "Descripción verificada"],
        ["Nombre del sistema", "Delfi Store (04-tienda-ropa)"],
        ["URL en producción", "https://delfi-store-nine.vercel.app (Vercel Hobby · HTTPS)"],
        ["Base de datos", "Supabase PostgreSQL 17 (14 tablas, RLS activado, 69 productos, 253 SKUs)"],
        ["Canales entregados", "Web responsiva + PWA iPhone + APK Android (Capacitor) + App nativa iOS 26 SwiftUI"],
        ["Cliente académico", "Tienda Ortiz · Representante: Zoila Ortiz · Tlapa de Comonfort, Guerrero"],
        ["Modalidad de pagos", "Efectivo contraentrega, SPEI, Terminal al recibir y Stripe Test Mode / Simulador"],
    ]
    c.add_table(doc, info_rows, [2.0, 5.0], font_size=8.3)

    doc.add_heading("2. Trazabilidad resumida de módulos mostrados", level=1)
    mod_rows = [
        ["Pantalla", "Requisito cubierto", "Vista incluida"],
        ["Catálogo Web Escritorio y Móvil", "RF-01, RF-02 · 9 categorías y diseño mobile-first", "Figuras 1 y 2"],
        ["Login, Búsqueda, Detalle y Dirección Tlapa", "RF-03, RF-04, RF-05 · Autenticación y mapa local", "Figuras 3, 4, 5 y 6"],
        ["Checkout, Recibo pagado y CFDI 4.0", "RF-06, RF-07, RF-11 · 4 pagos, comprobante y XML", "Figuras 7, 8 y 9"],
        ["Dashboard Admin, Productos y Órdenes", "RF-08, RF-09 · KPIs, CRUD y estados en vivo", "Figuras 10, 11 y 12"],
        ["POS, Kardex, Cupones, Facturas y RMA", "RF-10, RF-12 · Operación omnicanal y devoluciones", "Figuras 13, 14, 15, 16 y 17"],
    ]
    c.add_table(doc, mod_rows, [2.4, 3.3, 1.3], font_size=8.2)
    doc.add_page_break()

    screens = [
        ("Figura 1. Catálogo principal en vista escritorio (pantalla completa sin recortes, 69 productos).", "docs/evidencias/prod/02_prod_desktop_home.png", 6.5, 4.1),
        ("Figura 2. Catálogo principal en vista móvil iPhone/Android (pantalla completa sin recortes).", "docs/evidencias/prod/01_prod_mobile_home.png", 3.4, 4.6),
        ("Figura 3. Inicio de sesión con autenticación NextAuth y validación de credenciales.", "docs/evidencias/act15/02a_app_login.png", 6.5, 3.9),
        ("Figura 4. Buscador en tiempo real y filtrado por categorías del catálogo.", "docs/evidencias/act15/02b_app_search.png", 6.5, 3.9),
        ("Figura 5. Detalle de producto con galería completa, tallas y disponibilidad por variante.", "docs/evidencias/act15/03a_app_product.png", 6.5, 3.9),
        ("Figura 6. Captura de dirección de entrega local en Tlapa de Comonfort.", "docs/evidencias/act15/03b_app_address.png", 6.5, 3.9),
        ("Figura 7. Pantalla móvil de revisión de pedido y opciones de pago en producción.", "docs/evidencias/prod_live/01_mobile_order_checkout.png", 3.5, 4.5),
        ("Figura 8. Comprobante electrónico de pago aprobado con folio y desglose completo.", "docs/evidencias/prod_live/02_mobile_receipt_paid.png", 3.5, 4.5),
        ("Figura 9. Módulo móvil de autofacturación CFDI 4.0 (XML v4.0 en sandbox).", "docs/evidencias/prod_live/03_mobile_cfdi40.png", 3.5, 4.5),
        ("Figura 10. Dashboard Ejecutivo de administración con métricas e indicadores en vivo.", "docs/evidencias/prod_live/04_desktop_admin_dashboard.png", 6.5, 3.9),
        ("Figura 11. Administración CRUD de productos, precios, categorías y archivo seguro.", "docs/evidencias/prod/03_prod_admin_products.png", 6.5, 3.9),
        ("Figura 12. Panel administrativo de órdenes con sincronización de estatus.", "docs/evidencias/act15/03d_app_admin_orders.png", 6.5, 3.9),
        ("Figura 13. Terminal Punto de Venta (POS) de mostrador con cobro y ticket térmico.", "docs/evidencias/inc8a/01_admin_pos.png", 6.5, 3.9),
        ("Figura 14. Inventario por variante SKU y bitácora Kardex de movimientos.", "docs/evidencias/inc8a/02_admin_inventory_kardex.png", 6.5, 3.9),
        ("Figura 15. Módulo de cupones y promociones con reglas de mínimo y vigencia.", "docs/evidencias/inc8a/03_admin_coupons.png", 6.5, 3.9),
        ("Figura 16. Gestión administrativa de facturas CFDI 4.0 emitidas y globales.", "docs/evidencias/inc8b/02_admin_invoices.png", 6.5, 3.9),
        ("Figura 17. Gestión de devoluciones RMA con reingreso automático al Kardex.", "docs/evidencias/inc8b/03_admin_returns.png", 6.5, 3.9),
    ]

    for idx, (caption, rel_path, w_in, h_in) in enumerate(screens):
        if idx > 0 and idx % 2 == 0:
            doc.add_page_break()
        c.add_figure(doc, caption, rel_path, width_in=w_in, max_height_in=h_in)

    out_path = OUT_U3 / "Casarez_JoseLuis_U3_Act_08.docx"
    doc.save(out_path)
    return out_path


def build_act09() -> Path:
    doc = c.new_document(
        title="Actividad 09 · Solicitud Formal de Requerimientos (Tema III · Prácticas)",
        footer_label="Unidad III · Actividad 09 (20%)",
    )

    c.add_official_cover(
        doc,
        activity_short="ACTIVIDAD 09",
        subtitle_line="Tema III · Verificación · Solicitud Formal de Requerimientos (Valor 20%)",
        doc_title_lines=("Solicitud Formal de", "Requerimientos · Tienda Ortiz"),
        unit_short="UNIDAD III",
        date_str=FECHA_U3,
    )

    doc.add_heading("1. Introducción", level=1)
    doc.add_paragraph(
        "El presente documento constituye la Solicitud Formal de Requerimientos Funcionales (RF) y No "
        "Funcionales (RNF) elaborada para el proyecto Delfi Store de Tienda Ortiz, ubicada en Tlapa de "
        "Comonfort, Guerrero. Su propósito es establecer de manera inequívoca y verificable el contrato de "
        "alcance entre el cliente, los usuarios finales, el desarrollador y el docente evaluador, evitando "
        "ambigüedades durante el diseño, construcción y pruebas del sistema."
    )

    doc.add_heading("2. Actores involucrados", level=1)
    act_rows = [
        ["Actor / Rol", "Nombre / Identificación", "Responsabilidad principal"],
        ["Cliente del sistema", "Tienda Ortiz · Zoila Ortiz", "Definir necesidades comerciales, validar catálogo, precios, envíos locales y aprobar entregables."],
        ["Usuarios finales (Clientes)", "Compradores de Tlapa y alrededores", "Explorar productos, elegir tallas, ubicar domicilio en mapa, comprar y dar seguimiento a pedidos."],
        ["Administrador / Operador", "Personal de Tienda Ortiz", "Gestionar productos, inventario SKU, pedidos Web, ventas POS, cupones y reportes."],
        ["Desarrollador y QA", "José Luis Casarez Ortiz (S22120015)", "Levantar requisitos, programar, probar, documentar evidencia y desplegar la solución."],
        ["Docente / Cliente Evaluador", "MTI. Raúl Cruz Romero", "Verificar formalidad académica, consistencia de criterios y validar los entregables."],
    ]
    c.add_table(doc, act_rows, [1.75, 2.05, 3.2], font_size=8.2)

    doc.add_heading("3. Requerimientos funcionales (RF)", level=1)
    rf_rows = [
        ["ID", "Nombre", "Descripción verificable del requisito", "Prioridad"],
        ["RF-01", "Catálogo por categorías", "Mostrar productos activos clasificados en 9 categorías (ropa, calzado, bolsas, cinturones, accesorios y cosméticos) con precio y disponibilidad.", "Alta"],
        ["RF-02", "Búsqueda y filtros", "Permitir buscar por nombre/etiqueta y filtrar por categoría, disponibilidad de stock y orden de precio.", "Alta"],
        ["RF-03", "Cuentas y perfil", "Permitir registro, inicio/cierre de sesión, edición de nombre y cambio seguro de contraseña.", "Alta"],
        ["RF-04", "Carrito y favoritos", "Agregar/quitar prendas por talla respetando stock, guardar lista de favoritos y retroceder en el flujo sin perder datos.", "Alta"],
        ["RF-05", "Dirección local en Tlapa", "Capturar colonia/zona (16 opciones), calle, casilla 'sin nombre' con referencias obligatorias, C.P. opcional y pin en mapa.", "Alta"],
        ["RF-06", "Checkout multipago", "Soportar Efectivo contraentrega, Transferencia SPEI, Terminal al recibir y Pago en línea con tarjeta (modo prueba/simulador).", "Alta"],
        ["RF-07", "Seguimiento en vivo", "Actualizar automáticamente el estado del pedido en la vista del cliente (cada 2 s en web / 3 s en iOS) sin recarga manual.", "Alta"],
        ["RF-08", "Cancelación y reposición", "Permitir cancelar órdenes pendientes restaurando el inventario una sola vez de forma atómica.", "Alta"],
        ["RF-09", "CRUD administrativo", "Permitir al admin crear, editar, archivar/eliminar productos (incluyendo subida PNG) y gestionar categorías.", "Alta"],
        ["RF-10", "POS, Kardex y cupones", "Operar ventas de mostrador con ticket térmico, bitácora Kardex por variante SKU y validación de cupones en servidor.", "Media"],
        ["RF-11", "Autofacturación CFDI 4.0", "Permitir solicitar XML CFDI 4.0 en sandbox validando RFC/régimen y emitir factura global.", "Media"],
        ["RF-12", "Acceso móvil integral", "Proveer experiencia optimizada en celular (Web responsiva, PWA iPhone, APK Android y app nativa iOS 26).", "Alta"],
    ]
    c.add_table(doc, rf_rows, [0.65, 1.45, 4.15, 0.75], font_size=7.9)
    doc.add_page_break()

    doc.add_heading("4. Requerimientos no funcionales (RNF)", level=1)
    rnf_rows = [
        ["ID", "Categoría", "Especificación medible", "Prioridad"],
        ["RNF-01", "Seguridad y RBAC", "Contraseñas hasheadas con bcryptjs, sesiones JWT firmadas, autorización por rol en servidor y cabeceras CSP/HSTS.", "Alta"],
        ["RNF-02", "Integridad financiera", "Totales, impuestos, descuentos y envíos recalculados exclusivamente en servidor; idempotencia contra órdenes dobles.", "Alta"],
        ["RNF-03", "Diseño responsivo", "Cero desbordamiento horizontal en móvil 390×844 px, botones táctiles >= 44 px e inputs >= 16 px.", "Alta"],
        ["RNF-04", "Rendimiento", "Tiempo de respuesta p95 < 1.5 s en catálogo y API de salud; carga fluida de imágenes optimizadas.", "Media"],
        ["RNF-05", "Disponibilidad", "Publicación continua sobre HTTPS en Vercel y PostgreSQL 17 gestionado en Supabase Cloud.", "Alta"],
        ["RNF-06", "Respaldos", "Procedimiento documentado de respaldo lógico (pg_dump / JSON) y restauración verificada en base aislada.", "Media"],
        ["RNF-07", "Usabilidad", "Interfaz minimalista en español claro, alertas comprensibles ante errores y navegación intuitiva.", "Alta"],
        ["RNF-08", "Mantenibilidad", "Código modular en TypeScript/Swift, historial Git, diagramas UML/ER y manuales técnico y de usuario.", "Media"],
    ]
    c.add_table(doc, rnf_rows, [0.65, 1.35, 4.25, 0.75], font_size=8.0)

    doc.add_heading("5. Criterios de verificación", level=1)
    crit_rows = [
        ["Requisito(s)", "Criterio de aceptación medible", "Técnica de verificación", "Evidencia esperada"],
        ["RF-01, RF-02", "El catálogo lista los 69 productos activos y filtra correctamente por categoría y búsqueda.", "Prueba funcional / Caja negra", "Capturas catálogo y búsqueda"],
        ["RF-03, RNF-01", "Usuario no admin recibe 403/redirección en /admin; login erróneo muestra mensaje sin filtrar datos.", "Seguridad / OWASP ZAP", "Informe Act. 15 y logs HTTP"],
        ["RF-04, RF-05", "No permite avanzar sin referencias cuando la calle no tiene nombre; C.P. acepta vacío o 5 dígitos.", "Partición y valores límite", "Caso de prueba en checkout"],
        ["RF-06, RNF-02", "Modificar precios en cliente no altera el total persistido; tarjeta rechazada devuelve HTTP 402.", "Integración / API en vivo", "Recibo y prueba Stripe Test"],
        ["RF-07, RF-08", "Cambio de estado en Admin se refleja en cliente sin recargar; cancelar devuelve stock una sola vez.", "E2E dos sesiones + BD", "Consulta SQL y capturas"],
        ["RF-09, RF-10", "Alta/archivo de producto persiste en BD; venta POS registra movimiento Kardex y descuenta SKU.", "Prueba CRUD + SQL", "Kardex y captura Admin POS"],
        ["RF-11", "RFC inválido se rechaza; RFC válido genera XML CFDI 4.0 con estructura válida en sandbox.", "Validación sintáctica", "XML y captura /facturar"],
        ["RF-12, RNF-03", "Sin scroll horizontal en 390×844; instalable en iPhone (PWA/iOS 26) y Android (APK).", "Usabilidad y compatibilidad", "Capturas móviles y APK"],
    ]
    c.add_table(doc, crit_rows, [1.05, 2.75, 1.55, 1.65], font_size=7.9)
    doc.add_page_break()

    doc.add_heading("6. Bitácora de entrevistas y cuestionario al cliente", level=1)
    doc.add_paragraph(
        "Se documenta la bitácora del levantamiento de requerimientos realizado para comprender la operación "
        "comercial de Tienda Ortiz en Tlapa de Comonfort y acordar el alcance práctico del proyecto académico."
    )
    bit_rows = [
        ["Sesión", "Fecha / Medio", "Participantes", "Acuerdos clave documentados"],
        ["Sesión 1 · Arranque", "Sep 2026 · Presencial / Notas", "Zoila Ortiz y José Luis Casarez", "Se acordó digitalizar catálogo de ropa y accesorios bajo modalidad de pago contraentrega inicial y entrega local en Tlapa."],
        ["Sesión 2 · Operación local", "Oct 2026 · Cuestionario", "Zoila Ortiz y José Luis Casarez", "Se incorporaron calles sin nombre con referencias, C.P. opcional, WhatsApp 2227584482 y categorías de calzado, bolsas, cinturones y cosméticos."],
        ["Sesión 3 · Revisión docente", "Dic 2026 · Revisión académica", "MTI. Raúl Cruz y José Luis Casarez", "Se amplió la verificación hacia pagos electrónicos (Stripe Test Mode + simulador) y clientes móviles (PWA, APK y app iOS 26)."],
    ]
    c.add_table(doc, bit_rows, [1.2, 1.4, 1.75, 2.65], font_size=8.0)

    doc.add_heading("Cuestionario estructurado aplicado (evidencia)", level=2)
    q_rows = [
        ["#", "Pregunta realizada al cliente", "Respuesta / Decisión incorporada al sistema"],
        ["1", "¿Qué productos además de ropa necesitan venderse en la tienda?", "Ropa, calzado y tenis, bolsas y mochilas, cinturones, gorras, accesorios y cosméticos (9 categorías)."],
        ["2", "¿Cómo suelen pagar los clientes locales en Tlapa?", "Principalmente efectivo al recibir y transferencia SPEI; también débito/crédito mediante terminal o pago en línea."],
        ["3", "¿Todas las direcciones de reparto cuentan con calle y código postal?", "No. Muchas calles no tienen nombre; se requiere campo de referencias obligatorio y C.P. opcional con mapa interactivo."],
        ["4", "¿Qué problema les genera más errores actualmente?", "Vender tallas agotadas y tener que avisar manualmente cuando un pedido ya va en preparación o camino."],
        ["5", "¿Necesitan emitir facturas y controlar ventas de mostrador?", "Sí como operación integral: se implementó POS básico con Kardex y solicitud CFDI 4.0 en entorno sandbox."],
    ]
    c.add_table(doc, q_rows, [0.4, 2.6, 4.0], font_size=8.0)

    doc.add_heading("7. Firma y validación formal del cliente y docente evaluador", level=1)
    doc.add_paragraph(
        "Con las siguientes firmas se valida la presente solicitud formal de requerimientos como línea base "
        "para la verificación y evaluación del proyecto Delfi Store dentro de la asignatura ISC-1205."
    )
    c.add_signature_block(
        doc,
        [
            ("José Luis Casarez Ortiz", "Desarrollador · S22120015", "ITSM · 9.º A"),
            ("Zoila Ortiz", "Cliente · Tienda Ortiz", "Tlapa de Comonfort, Gro."),
            ("MTI. Raúl Cruz Romero", "Docente / Cliente Evaluador", "ISC-1205 · V&V del Software"),
        ],
    )

    out_path = OUT_U3 / "Casarez_JoseLuis_U3_Act_09.docx"
    doc.save(out_path)
    return out_path


def main() -> None:
    print("Generando UNIDAD 3 (Act. 07, 08, 09)...")
    # Pasada 1 de Act. 07 para obtener paginación real
    p07 = build_act07()
    p08 = build_act08()
    p09 = build_act09()

    c.export_docx_to_pdf([p07, p08, p09])
    pages_07 = c.find_heading_pages(p07.with_suffix(".pdf"), ACT07_HEADINGS)
    print("ACT07_PAGES:", pages_07)
    p07 = build_act07(page_map=pages_07)
    c.export_docx_to_pdf([p07])

    # Sincronizar hacia OneDrive UNIDAD 3
    for f in [p07, p07.with_suffix(".pdf"), p08, p08.with_suffix(".pdf"), p09, p09.with_suffix(".pdf")]:
        dest = ONEDRIVE_U3 / f.name
        shutil.copy2(f, dest)
        print(f"SYNC_U3: {f.name} ({f.stat().st_size} B)")


if __name__ == "__main__":
    main()
