from pathlib import Path
from xml.sax.saxutils import escape
import re
import math
from reportlab.pdfgen import canvas
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, Image, Flowable, CondPageBreak
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import letter

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'output' / 'unidad-02'
OUT.mkdir(parents=True, exist_ok=True)
styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='BodyDS', fontName='Helvetica', fontSize=10, leading=14, spaceAfter=7, allowWidows=0, allowOrphans=0))
styles.add(ParagraphStyle(name='SmallDS', fontName='Helvetica', fontSize=8.5, leading=11, spaceAfter=3))
styles.add(ParagraphStyle(name='CaseDS', fontName='Helvetica', fontSize=9.5, leading=13, spaceAfter=3))
styles.add(ParagraphStyle(name='CoverDS', fontName='Helvetica', fontSize=12, leading=18, alignment=TA_CENTER, spaceAfter=16))
for name in ['Title', 'Heading1', 'Heading2']:
    styles[name].textColor = colors.black
    styles[name].fontName = 'Helvetica-Bold'
styles['Heading1'].fontSize = 15
styles['Heading1'].leading = 19

def para(text, small=False):
    return Paragraph(escape(text), styles['SmallDS' if small else 'BodyDS'])

def heading(text):
    return Paragraph(escape(text), styles['Heading1'])

def footer(c, doc):
    c.setFont('Helvetica', 8)
    c.setFillColor(colors.HexColor('#555555'))
    c.drawString(54, 28, 'Delfi Store     ISC-1205     Unidad II')
    c.drawRightString(558, 28, str(doc.page))

def build(name, story):
    if globals().get('DOCX_ONLY'):
        return
    doc = SimpleDocTemplate(str(OUT/name), pagesize=letter, leftMargin=54, rightMargin=54, topMargin=48, bottomMargin=46,
                            title=name.replace('_',' ').replace('.pdf',''), author='José Luis Casarez Ortiz')
    doc.build(story, onFirstPage=footer, onLaterPages=footer)

def cover(activity, title, subtopic):
    return [Image(str(ROOT/'docs/recursos/logotipos-institucionales.png'), width=504, height=62), Spacer(1,30),
            Paragraph('Instituto Tecnológico Superior de la Montaña', styles['Title']),
            Paragraph('Ingeniería en Sistemas Computacionales<br/>Noveno semestre grupo A',styles['CoverDS']), Spacer(1,15),
            Paragraph(escape(title), styles['Title']),
            Paragraph(f'Verificación y Validación del Software<br/>ISC-1205<br/>Tema II Pruebas<br/>{escape(subtopic)}<br/>Actividad {activity}',styles['CoverDS']),
            Spacer(1,12), Paragraph('Docente<br/>MTI. Raúl Cruz Romero',styles['CoverDS']),
            Paragraph('José Luis Casarez Ortiz<br/>S22120015', styles['CoverDS']),
            Paragraph('Cliente<br/>Tienda Ortiz<br/>Representante Zoila Ortiz',styles['CoverDS']),
            Paragraph('Tlapa de Comonfort Guerrero<br/>17 de noviembre de 2026',styles['CoverDS']), PageBreak()]

def fields(rows):
    data = [[Paragraph(escape(k),styles['CaseDS']),Paragraph(escape(v),styles['CaseDS'])] for k,v in rows]
    t=Table(data,colWidths=[113,391],hAlign='LEFT')
    t.setStyle(TableStyle([('GRID',(0,0),(-1,-1),.45,colors.HexColor('#D9D9D9')),('BACKGROUND',(0,0),(0,-1),colors.HexColor('#EDF0F3')),
                          ('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),8),('RIGHTPADDING',(0,0),(-1,-1),8),
                          ('TOPPADDING',(0,0),(-1,-1),6),('BOTTOMPADDING',(0,0),(-1,-1),6)]))
    return t

def markdown_blocks(text):
    lines=text.splitlines()
    blocks=[]
    i=0
    while i<len(lines):
        line=lines[i].strip()
        if not line or line.startswith('**PP-') or line.startswith('Instituto ') or line.startswith('Ingeniería ') or line.startswith('Verificación ') or line.startswith('Tema II ') or line.startswith('Alumno ') or line.startswith('Docente ') or line.startswith('Entrega prevista '):
            i+=1;continue
        if line.startswith('# '):
            i+=1;continue
        if line.startswith('## '):
            blocks.extend([CondPageBreak(135),heading(line[3:])]);i+=1;continue
        if line.startswith('|'):
            rows=[]
            while i<len(lines) and lines[i].strip().startswith('|'):
                cells=[s.strip() for s in lines[i].strip().strip('|').split('|')]
                if not all(re.fullmatch(r'[:\- ]+',c) for c in cells): rows.append(cells)
                i+=1
            width=[504/len(rows[0])]*len(rows[0])
            if len(width)==2:width=[150,354]
            data=[[para(clean(c),True) for c in row] for row in rows]
            table=Table(data,colWidths=width,repeatRows=1,hAlign='LEFT')
            table.setStyle(TableStyle([('GRID',(0,0),(-1,-1),.4,colors.HexColor('#D9D9D9')),('BACKGROUND',(0,0),(-1,0),colors.HexColor('#DFE5EB')),
                    ('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),6),('RIGHTPADDING',(0,0),(-1,-1),6),
                    ('TOPPADDING',(0,0),(-1,-1),5),('BOTTOMPADDING',(0,0),(-1,-1),5)]))
            blocks.extend([table,Spacer(1,10)])
            continue
        blocks.append(para(clean(line)));i+=1
    return blocks

def clean(s):
    s=re.sub(r'\[([^]]+)\]\([^)]+\)',r'\1',s)
    return s.replace('**','').replace('`','')

# Case data retain explicit status and provenance instead of manufacturing execution evidence.
cases=[
('CP-001','Total confirmado y precio del servidor','RQ-03 y RQ-06','Integración','Producto de $150, talla M, stock 2, zona de $30, usuario de prueba autenticado.',
 'Cantidad 1. Primer total $1. Control $204 con el 16% configurado.',
 ['Anotar stock y cantidad de pedidos.','Confirmar con total de $1. Consultar pedidos y stock.','Confirmar con total de $204. Consultar líneas, dirección y stock.'],
 'Se rechaza $1 con cero pedidos nuevos y stock 2. El control registra subtotal $150, impuesto $24, envío $30, total $204 y stock 1.',
 'Aprobado por integración el 05/11/2026 con sesión simulada. PostgreSQL real temporal. Resultado documentado en actividad-05-caso-cotizacion.md.','Codex, 05/11/2026'),
('CP-002','Catálogo y búsqueda','RQ-01 y RQ-02','Sistema','Diez productos ficticios identificados con nombre, imagen, descripción, precio y disponibilidad.',
 'Nombre de cada producto y búsqueda sin coincidencias qzsinproducto.',
 ['Abrir catálogo y consultar diez fichas.','Buscar cada nombre y abrir su detalle.','Buscar qzsinproducto y revisar la respuesta.'],
 'Los campos coinciden con el catálogo de prueba. Los diez productos se encuentran. La búsqueda inexistente muestra un estado vacío controlado.', 'No ejecutado en este ciclo.','Por registrar al ejecutar'),
('CP-003','Carrito y persistencia','RQ-03','Sistema','Navegador limpio y producto disponible de $150.',
 'Talla M, cantidades 1 y 2.',
 ['Agregar una unidad y cambiar a dos.','Recargar la página y comprobar el contenido.','Quitar el artículo y revisar el carrito.'],
 'El subtotal cambia de $150 a $300, la recarga conserva dos unidades y al quitarlo el carrito queda vacío.', 'No ejecutado en este ciclo.','Por registrar al ejecutar'),
('CP-004','Dirección y zona de entrega','RQ-04','Sistema e integración','Usuario de prueba autenticado y zona existente.',
 'Campos vacíos, código postal 12, zona inexistente y dirección ficticia válida con CP 41300.',
 ['Intentar continuar con dirección incompleta.','Probar código postal inválido y zona inexistente en servidor.','Guardar datos válidos y abrir el resumen.'],
 'Se rechazan los datos incompletos o inválidos. Los datos válidos se conservan y el resumen muestra la tarifa de su zona.', 'No ejecutado en este ciclo.','Por registrar al ejecutar'),
('CP-005','Métodos de pago habilitados','RQ-05 y RQ-06','Integración y sistema','Cliente de prueba con carrito y dirección válidos.',
 'CASH_ON_DELIVERY, TRANSFER y ONLINE.',
 ['Abrir checkout y revisar los métodos visibles.','Enviar TRANSFER y ONLINE a la acción con sesión de prueba.','Confirmar con efectivo y consultar el pedido.'],
 'La interfaz ofrece efectivo. El servidor rechaza métodos alternativos sin crear pedido. El pedido en efectivo queda pendiente de cobro.',
 'Rechazo de TRANSFER y ONLINE aprobado por integración el 05/11/2026. Interfaz pendiente de ejecución en este ciclo.', 'Codex, integración del 05/11/2026'),
('CP-006','Competencia por la última unidad','RQ-09','Integración concurrente','Producto de prueba con stock 1 y dos confirmaciones válidas.',
 'Dos solicitudes simultáneas de una unidad con total calculado.',
 ['Registrar stock y pedidos iniciales.','Enviar ambas confirmaciones simultáneamente.','Contar respuestas exitosas, pedidos y stock final.'],
 'Solo una solicitud crea un pedido. La otra informa falta de inventario y el stock termina en cero.',
 'Aprobado por integración el 05/11/2026 con Prisma y PostgreSQL temporal. Sesión simulada.', 'Codex, 05/11/2026'),
('CP-007','Límites de cantidad y talla','RQ-09','Frontera e integración','Producto con stock 2 y solo talla M.',
 'Cantidades -1, 0, 1.5, 3 y talla XS.',
 ['Registrar stock 2.','Enviar cada entrada inválida de forma independiente.','Consultar stock y pedidos después de cada intento.'],
 'Cada intento inválido se rechaza. El stock sigue en 2 y no hay pedidos nuevos.', 'No ejecutado.','Por registrar al ejecutar'),
('CP-008','Sesión y propiedad del pedido','RQ-06 y RQ-10','Seguridad funcional','Cuentas ficticias A y B y pedido perteneciente a A.',
 'Solicitud sin sesión y URL del pedido de A con sesión de B.',
 ['Confirmar compra sin sesión.','Iniciar sesión como B y abrir pedido de A.','Iniciar como A y abrir el mismo folio.'],
 'Sin sesión se rechaza la compra. B no obtiene datos del pedido de A. A consulta sus propios datos.',
 'Rechazo de confirmación sin sesión aprobado por integración el 05/11/2026. Acceso cruzado pendiente.', 'Codex, integración del 05/11/2026'),
('CP-009','Permisos administrativos','RQ-10','Seguridad funcional','Cuenta cliente y cuenta administradora de prueba.',
 'Ruta /admin y llamada directa a una acción de modificación de producto.',
 ['Acceder sin sesión.','Acceder y enviar el cambio como cliente.','Repetir una edición autorizada como administrador.'],
 'Anónimo y cliente son rechazados y conservan el producto. Administrador realiza el cambio autorizado.', 'No ejecutado en este ciclo.','Por registrar al ejecutar'),
('CP-010','Entrega y registro del efectivo','RQ-07','Sistema y aceptación','Acciones de preparación y entrega implementadas, operador autorizado y pedido contraentrega recibido.',
 'Folio ficticio, monto exacto del pedido y confirmación del efectivo recibido.',
 ['Pasar el pedido a preparación.','Registrar entrega y recepción del importe.','Consultar como cliente y operador. Repetir la entrega.'],
 'Se conserva entrega y fecha de cobro. Ambos usuarios ven el estado correcto. Repetir conserva el cobro y las existencias.', 'No ejecutado. Depende de implementar la operación.','Por registrar al ejecutar'),
('CP-011','Cancelación y reposición única','RQ-07 y RQ-09','Integración y sistema','Cancelación implementada y pedido pendiente de dos unidades con stock conocido.',
 'Motivo ficticio y dos solicitudes de cancelación, incluyendo ejecución simultánea.',
 ['Cancelar el pedido pendiente.','Consultar stock y estado.','Repetir y ejecutar cancelaciones simultáneas en otro pedido ficticio.'],
 'Se registra el motivo. Se reponen exactamente dos unidades una vez y se conserva el estado cancelado.', 'No ejecutado. Depende de implementar la operación.','Por registrar al ejecutar'),
('CP-012','Reintento de confirmación','RQ-06','Integración','Clave de reintento implementada y producto con stock para dos pedidos.',
 'Misma clave y contenido en dos solicitudes. Control con misma clave y contenido distinto.',
 ['Confirmar sin utilizar la respuesta.','Repetir la solicitud con la misma clave.','Probar la misma clave con otra cantidad.'],
 'La repetición devuelve el mismo folio y descuenta stock una vez. El contenido distinto se rechaza.', 'No ejecutado. Depende de implementar idempotencia.','Por registrar al ejecutar'),
('CP-013','Administración del catálogo','RQ-08','Sistema','Administrador de prueba y producto ficticio nuevo.',
 'Nombre, precio, foto y existencias. Cambio de precio y desactivación.',
 ['Crear producto y consultar su ficha pública.','Editar precio e inventario y revisar el catálogo.','Desactivar e intentar comprar desde una ficha abierta previamente.'],
 'El catálogo refleja la edición. Un producto desactivado no acepta pedidos nuevos y se conservan los pedidos históricos.', 'No ejecutado. Verificar soporte de desactivación.','Por registrar al ejecutar'),
('CP-014','Instalación y demostración remota','RQ-11 y RQ-12','Aceptación','Manuales, URL de demo privada y datos ficticios disponibles.',
 'MacBook fuera de la red de casa, iPhone y Android.',
 ['Seguir manual técnico en entorno aislado.','Abrir demo remota con acceso autorizado.','Completar compra y consulta siguiendo el manual de usuario.'],
 'La instalación se reproduce y el recorrido se completa en cada dispositivo. Se registra navegador, versión y evidencia.', 'No ejecutado. Depende de demo y manuales.','Por registrar al ejecutar')]

story=cover('05','Plan de pruebas de Delfi Store','Subtemas 2.6 Plan de pruebas y 2.7 Casos de prueba')
plan=(ROOT/'docs/actividad-05-plan-maestro.md').read_text(encoding='utf-8')
plan=plan.split('## Antecedente de la Actividad 15')[0]
plan=plan.replace('La maquetación con los formatos originales y logotipos se realizará antes de exportar el PDF.', 'Se mantienen sus apartados y los campos de identificación, datos, pasos, resultados, estado y responsable de cada caso.')
plan=plan.replace('Los escenarios pendientes son un catálogo de pruebas para desarrollar con los campos de la plantilla. CP-001 contiene el caso detallado disponible. Para los siguientes se registrarán identificador, objetivo, precondiciones, datos, pasos, resultado esperado, obtenido, estatus, observaciones, responsable y fecha.', 'Los catorce casos se desarrollan en las páginas siguientes con los campos de la plantilla. Al ejecutar cada caso se actualizarán resultado obtenido, estatus, responsable, fecha y referencia a la evidencia.')
story += markdown_blocks(plan)
for case in cases:
    ident,name,requirements,level,pre,inputs,steps,expected,result,owner=case
    story += [PageBreak(),heading(ident+' '+name),fields([
        ('Identificación',ident),('Requisitos',requirements),('Tipo de prueba',level),('Objetivo','Comprobar '+name.lower()+'.'),
        ('Precondiciones',pre),('Datos de entrada',inputs),('Pasos a ejecutar',' '.join(f'{i+1}. {v}' for i,v in enumerate(steps))),
        ('Resultado esperado',expected),('Resultado obtenido y estatus',result),('Responsable y fecha',owner),
        ('Observaciones','Registrar versión, entorno, evidencia y defecto al ejecutar. Los importes de prueba reproducen la configuración de desarrollo.')])]
build('Casarez_JoseLuis_U2_Act_05.pdf',story)

class Diagram(Flowable):
    def __init__(self,kind):
        super().__init__();self.width=504;self.height=485;self.kind=kind
    def draw(self):
        c=self.canv
        c.setStrokeColor(colors.HexColor('#52606D'))
        def text(x,y,t,size=9):
            c.setFont('Helvetica',size);c.setFillColor(colors.black);c.drawCentredString(x,y,t)
        def box(x,y,w,h,label,body=None):
            c.setFillColor(colors.HexColor('#F5F7F9'));c.roundRect(x,y,w,h,5,fill=1,stroke=1)
            if body:
                text(x+w/2,y+h-16,label,9)
                c.line(x,y+h-23,x+w,y+h-23)
                for i,t in enumerate(body): text(x+w/2,y+h-37-12*i,t,8)
            else:text(x+w/2,y+h/2-3,label)
        def line(a,b,label='',arrow=False):
            c.line(*a,*b)
            if arrow:
                ang=math.atan2(b[1]-a[1],b[0]-a[0]);length=7
                for d in [-.4,.4]:c.line(*b,b[0]-length*math.cos(ang+d),b[1]-length*math.sin(ang+d))
            if label:text((a[0]+b[0])/2,(a[1]+b[1])/2+5,label,7.5)
        if self.kind=='use':
            c.rect(100,5,310,470);text(255,458,'Delfi Store',12)
            def actor(x,y,label):
                c.circle(x,y,8);c.line(x,y-8,x,y-34);c.line(x-13,y-20,x+13,y-20);c.line(x,y-34,x-12,y-49);c.line(x,y-34,x+12,y-49);text(x,y-63,label)
            actor(40,350,'Cliente');actor(465,200,'Operador')
            names=['Consultar catálogo','Gestionar cuenta y sesión','Mantener carrito','Confirmar pedido','Consultar pedido propio','Gestionar catálogo y stock','Preparar pedido','Entregar y registrar cobro','Cancelar y reponer stock']
            for i,n in enumerate(names):
                y=420-i*45;c.ellipse(135,y-15,380,y+15);text(257,y-3,n,8.5)
                line((53,322),(135,y)) if i<5 else line((451,175),(380,y))
        elif self.kind=='er':
            positions={'Categoría':(8,410),'Producto':(175,410),'Foto':(342,410),'Variante':(175,310),'Movimiento':(342,310),'Línea':(175,210),'Pedido':(8,110),'Historial':(342,110),'Usuario':(8,10),'Dirección':(175,10),'Zona':(342,10)}
            links=[('Categoría','Producto','1 a 0..N'),('Producto','Foto','1 a 0..N'),('Producto','Variante','1 a 0..N'),('Variante','Línea','1 a 0..N'),('Variante','Movimiento','1 a 0..N'),('Pedido','Línea','1 a 1..N'),('Pedido','Movimiento','1 a 0..N'),('Pedido','Historial','1 a 1..N'),('Usuario','Pedido','1 a 0..N'),('Usuario','Historial','1 a 0..N'),('Pedido','Dirección','1 a 1'),('Zona','Dirección','1 a 0..N')]
            # Draw relationships first so entity names remain unobscured.
            for a,b,label in links:
                if (a,b)==('Pedido','Movimiento'):
                    c.lines([(76,156,76,280),(76,280,490,280),(490,280,490,333),(490,333,478,333)])
                    text(430,285,label,7.5)
                    continue
                x,y=positions[a];xx,yy=positions[b];line((x+68,y+23),(xx+68,yy+23),label)
            for name,(x,y) in positions.items():box(x,y,136,46,name)
        elif self.kind=='rel':
            entities=[('Categoría',['PK id','nombre único']),('Producto',['PK id','FK categoriaId > Categoría.id','título, precioCentavos, activo']),('Foto',['PK id','FK productoId > Producto.id','url']),
              ('Usuario',['PK id, email único','passwordHash, rol']),('Variante',['PK id','FK productoId > Producto.id','talla, stock','UQ productoId + talla']),('Zona',['PK id, nombre único','tarifaCentavos']),
              ('Pedido',['PK id, FK usuarioId > Usuario.id','claveReintento, estado, creadoEn','subtotalCentavos, impuestoCentavos','envíoCentavos, totalCentavos','isPaid, paidAt','UQ usuarioId + claveReintento']),
              ('Línea',['PK id','FK pedidoId > Pedido.id','FK varianteId > Variante.id','cantidad, talla, precioCentavos']),('DirecciónPedido',['PK id, FK pedidoId UQ > Pedido.id','FK zonaId > Zona.id','nombre, dirección, CP, teléfono']),
              ('Movimiento',['PK id, FK pedidoId > Pedido.id','FK varianteId > Variante.id','cantidad, motivo, fecha','UQ pedido+variante+motivo']),('Historial',['PK id, FK pedidoId > Pedido.id','FK usuarioId > Usuario.id','fecha, anterior, nuevo, motivo'])]
            for i,(name,body) in enumerate(entities):box((i%3)*169,365-(i//3)*119,163,112,name,body)
        else:
            for x,y,w,h,label in [(165,390,174,44,'Recibido'),(165,275,174,44,'En preparación'),(165,155,174,44,'Entregado y cobrado'),(350,275,148,44,'Cancelado')]:box(x,y,w,h,label)
            c.setFillColor(colors.black);c.circle(252,470,5,fill=1)
            line((252,465),(252,434),'Confirmar y descontar stock',True)
            line((252,390),(252,319),'Preparar',True)
            line((252,275),(252,199),'Entregar y registrar efectivo',True)
            line((339,412),(424,319),'Cancelar',True)
            line((339,297),(350,297),'',True)
            text(423,253,'Registrar motivo y',8);text(423,240,'reponer una sola vez',8)
            line((252,155),(252,80),'',True);c.circle(252,71,9);c.circle(252,71,5,fill=1)
            line((424,275),(424,80),'',True);c.circle(424,71,9);c.circle(424,71,5,fill=1)

story=cover('06','Proyecto de tienda Delfi Store','Subtema Aplicación del proceso de pruebas al proyecto')
story += [heading('Introducción'),para('Delfi Store continúa el proyecto Tesla Store para Pedidos-Ortiz, desarrollado en Gestión de Proyectos de Software. En Verificación y Validación se comprobará que los pedidos conservan importes correctos y que el operador puede registrar entrega, cobro y cancelación. El alcance acordado por el alumno utiliza efectivo contraentrega. El pago electrónico podrá explorarse más adelante en un entorno de pruebas.'),
    heading('Índice'),para('Planteamiento del problema y objetivo general ................................ 3'),para('Objetivos específicos y justificación ................................................. 4'),para('Diagrama de casos de uso .............................................................. 5'),para('Diagrama entidad relación ............................................................. 6'),para('Diagrama relacional ........................................................................ 7'),para('Diagrama de estados ..................................................................... 8'),
    heading('Alcance de los modelos'),para('Los cuatro diagramas describen el diseño objetivo del MVP contraentrega. La implementación disponible contiene catálogo, cuenta, carrito, dirección y creación de pedidos. Las variantes con stock propio, el historial, el reintento seguro y las acciones de preparación, entrega y cancelación son ampliaciones pendientes. El diseño servirá para revisar esas funciones y preparar sus pruebas.'),
    PageBreak(),heading('Planteamiento del problema'),para('El cliente actual es Tienda Ortiz, representada por Zoila Ortiz. El expediente de séptimo semestre utilizaba el nombre Pedidos-Ortiz y describe pedidos recibidos principalmente por WhatsApp, datos transcritos en libretas o notas e importes calculados manualmente. El seguimiento disperso de compradores, pagos y entregas dificultaba conocer qué pedidos estaban pendientes y qué cantidades correspondía cobrar. Este antecedente se contrastará con Zoila Ortiz durante el levantamiento de requisitos de la Unidad III.'),
    para('La tienda web ya registra pedidos y ofrece un panel de consulta. La revisión técnica inicial detectó que guardaba importes enviados por el navegador, manejaba existencias globales por producto y carecía de acciones para finalizar entregas o cancelar pedidos. El cálculo de importes ya se trasladó al servidor y se comprobó por integración con PostgreSQL. El control por talla y la operación completa del pedido continúan como trabajo del proyecto.'),
    heading('Objetivo general'),para('Diseñar y verificar una tienda web para Tienda Ortiz que permita confirmar pedidos de ropa con importes calculados en el servidor y gestionar su preparación, entrega con cobro en efectivo o cancelación.'),
    PageBreak(),heading('Objetivos específicos'),para('1. Consultar un catálogo de prendas y elegir talla y cantidad disponibles.'),para('2. Validar sesión, dirección, zona y cantidades antes de registrar el pedido.'),para('3. Calcular precios y envío desde la base de datos, mostrando un aviso cuando el total confirmado difiera del importe vigente.'),para('4. Gestionar existencias por talla y reponerlas una sola vez al cancelar.'),para('5. Registrar preparación, entrega, fecha de cobro y responsable de cada transición.'),para('6. Diseñar y ejecutar casos trazables a requisitos, con datos ficticios y evidencia verificable.'),
    heading('Justificación'),para('Un catálogo centralizado facilita que el comprador consulte prendas y disponibilidades. El cálculo en el servidor permite contrastar el total aceptado con los valores vigentes. El inventario por talla permite ofrecer combinaciones que existen físicamente. Las transiciones e historial del pedido ayudan al operador a identificar trabajo pendiente, registrar cobros y explicar una cancelación.'),para('La aplicación ofrece escenarios medibles para la materia. Una compra puede comprobarse en la base de datos y en el navegador, y una cancelación puede validarse comparando el stock inicial y final. Los modelos de esta entrega vinculan esas necesidades con la implementación y con los casos del plan de pruebas.'),PageBreak()]
for title,kind,caption in [
 ('Diagrama de casos de uso','use','El cliente consulta y compra. El operador administra productos y el ciclo de los pedidos. La confirmación requiere sesión, carrito y dirección válidos. Una cancelación requiere permiso y un pedido pendiente o en preparación.'),
 ('Diagrama entidad relación','er','Las cardinalidades se leen desde la primera entidad hacia la segunda. Cada pedido tiene una dirección y una o más líneas. Cada variante pertenece a un producto. Movimientos e historial conservan los efectos de la operación.'),
 ('Diagrama relacional','rel','PK identifica la fila, FK referencia otra tabla y UQ impone unicidad. Las referencias se vinculan con las cardinalidades de la página anterior. Los importes del diseño objetivo se almacenan en centavos de MXN. El stock es entero no negativo. La línea conserva talla y precio aplicados, aunque el catálogo cambie.'),
 ('Diagrama de estados','state','Recibido equivale al pedido pendiente de cobro. La entrega registra el efectivo recibido y su fecha en la misma operación. Entregado y Cancelado son finales para este alcance. La cancelación registra el motivo y repone existencias una vez, incluso si la solicitud se repite.')]:
    story += [heading(title),Diagram(kind),para(caption)]
    if kind=='state':
        story += [para('Referencias del expediente. Actividad 06 de ISC-1205 en Moodle, id 81167. Antecedentes SCG-1009, U3 Act. 11 y U4 Act. 13 y 14, elaborados por José Luis Casarez Ortiz. Línea base del repositorio, docs/linea-base-verificacion-validacion.md.',True)]
    else:story += [PageBreak()]
build('Casarez_JoseLuis_U2_Act_06.pdf',story)
print('Generados',*[p.name for p in OUT.glob('*.pdf')])
