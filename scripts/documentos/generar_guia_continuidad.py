from pathlib import Path
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

root=Path(__file__).resolve().parents[2]
doc=Document()
section=doc.sections[0]
section.page_width=Inches(8.5)
section.page_height=Inches(11)
section.top_margin=section.bottom_margin=Inches(.8)
section.left_margin=section.right_margin=Inches(.85)
for name,size in [('Normal',11),('Title',22),('Heading 1',15)]:
    s=doc.styles[name]
    s.font.name='Arial'
    s.font.size=Pt(size)
    s.font.color.rgb=RGBColor(0,0,0)
for node in doc.styles.element.xpath('.//w:pBdr'):
    node.getparent().remove(node)
doc.styles['Normal'].paragraph_format.space_after=Pt(8)
doc.styles['Normal'].paragraph_format.line_spacing=1.1
doc.core_properties.author='José Luis Casarez Ortiz'
footer=section.footer.paragraphs[0]
footer.add_run('Delfi Store    Continuidad del proyecto                 ')
field=OxmlElement('w:fldSimple')
field.set(qn('w:instr'),'PAGE')
footer._p.append(field)
for run in footer.runs:run.font.size=Pt(8)

doc.add_paragraph('Continuidad de Delfi Store',style='Title')
doc.add_paragraph('Relevo entre Codex y Antigravity\n17 de noviembre de 2026')
doc.add_paragraph('El proyecto está preparado para alternar aplicaciones usando la misma carpeta y un registro compartido. Al iniciar una sesión, el agente debe leer el estado y la bitácora. Al terminar, debe registrar los cambios y la siguiente acción concreta para que la otra aplicación pueda retomar.')
doc.add_heading('Acuerdos del proyecto',level=1)
for text in [
 'El negocio se identifica como Tienda Ortiz, representada por Zoila Ortiz. El alumno es José Luis Casarez Ortiz, S22120015, 9.º A. El docente de ISC-1205 es MTI. Raúl Cruz Romero.',
 'Avanzar por Unidad II, III, IV, V y VI. Entregar documentos académicos en DOCX y revisar su presentación en Word. Las portadas de la Unidad II siguen el formato de bloques grises proporcionado por el alumno.',
 'El pago de la versión actual es efectivo contraentrega. El pago electrónico se contempla como futura ampliación de pruebas en sandbox.',
 'Trabajar con incrementos acotados y con una sola aplicación modificando el proyecto a la vez. Revisar los límites y la configuración de facturación en la aplicación que se utilice. La continuidad por archivos requiere que cada agente mantenga actualizado el registro.'
]:doc.add_paragraph(text)
doc.add_heading('Estado para retomar',level=1)
doc.add_paragraph('La Unidad II cuenta con el plan maestro y catorce casos de prueba de la Actividad 05 y el expediente con cuatro diagramas de la Actividad 06. Los DOCX de portada revisada están en output/unidad-02/revision-portada. Las firmas, aprobaciones y fechas de entrega siguen pendientes.')
doc.add_paragraph('Las pruebas de integración de importes, métodos de pago y última unidad pasaron con PostgreSQL temporal y sesión simulada el 5 de noviembre. El expediente de la Actividad 15 contiene resultados históricos de Antigravity que deben contrastarse con la versión a entregar. La operación de entrega con cobro, cancelación con reposición, stock por talla e idempotencia sigue pendiente.')

doc.add_page_break()
doc.add_heading('Cómo continuar en Antigravity',level=1)
for text in [
 '1. Abrir la carpeta C:\\Users\\casar\\Documents\\FULL-STACK\\Next\\04-tienda-ropa en Antigravity.',
 '2. Usar el modelo disponible dentro del plan de esa aplicación y revisar sus límites de uso.',
 '3. Copiar el mensaje de docs/continuidad/PROMPT_RELEVO.txt en una conversación del proyecto.',
 '4. Pedir un solo incremento. El siguiente empieza por revisar las entregas de Unidad II y resolver su cierre antes del levantamiento de requisitos de Unidad III.',
 '5. Al terminar, pedir que actualice docs/continuidad/ESTADO.md y BITACORA.md con cambios, pruebas, bloqueos y siguiente acción.',
 '6. Para regresar a Codex, abrir esta misma carpeta y pedir que lea esos registros antes de continuar.'
]:doc.add_paragraph(text)
doc.add_heading('Mensaje breve de relevo',level=1)
doc.add_paragraph('Retoma Delfi Store. Lee AGENTS.md, docs/continuidad/ESTADO.md y docs/continuidad/BITACORA.md. Revisa las entregas DOCX de Unidad II y continúa en orden con las actividades de ISC-1205. Conserva los cambios existentes y ejecuta un incremento acotado. Al terminar, actualiza el estado y la bitácora para que Codex o Antigravity puedan retomar con los resultados reales.')
doc.add_heading('Archivos que conservan el contexto',level=1)
for text in ['AGENTS.md señala los acuerdos y el procedimiento de continuidad.',
 'docs/continuidad/ESTADO.md conserva decisiones, pruebas y siguiente incremento.',
 'docs/continuidad/BITACORA.md registra los avances de cada herramienta.',
 'docs/entregables-verificacion-validacion.md reúne las consignas consultadas.',
 'scripts/documentos contiene las fuentes para regenerar los DOCX.']:
    doc.add_paragraph(text)
doc.add_heading('Referencias consultadas',level=1)
for text in ['Google Antigravity Docs, Rules. https://antigravity.google/docs/rules/',
 'OpenAI, Custom instructions with AGENTS.md. https://developers.openai.com/codex/guides/agents-md/',
 'Microsoft Support, Add a cover page in Word. https://support.microsoft.com/en-us/word/add-a-cover-page-in-word']:
    p=doc.add_paragraph(text)
    for run in p.runs:run.font.size=Pt(8)
out=root/'output/Continuidad_Codex_Antigravity.docx'
doc.save(out)
print(out)
