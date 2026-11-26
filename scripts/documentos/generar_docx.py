from pathlib import Path
import runpy
import re
import html
import io
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_CELL_VERTICAL_ALIGNMENT, WD_ROW_HEIGHT_RULE
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from reportlab.platypus import Paragraph, Table, PageBreak, Image, Spacer
from reportlab.pdfgen import canvas
import pypdfium2

root = Path(__file__).resolve().parents[2]
source = runpy.run_path(str(root/'scripts/documentos/generar_base.py'),init_globals={'DOCX_ONLY':True})
out = root/'output/unidad-02/revision-portada'
out.mkdir(parents=True,exist_ok=True)

def plain(text):
    return html.unescape(re.sub('<[^>]*>', '', re.sub(r'<br\s*/?>', '\n', text)))

def new_document():
    doc = Document()
    s = doc.sections[0]
    s.page_width, s.page_height = Inches(8.5), Inches(11)
    s.top_margin, s.bottom_margin = Inches(.65), Inches(.65)
    s.left_margin = s.right_margin = Inches(.75)
    for name in ['Normal','Title','Heading 1','Heading 2']:
        style=doc.styles[name]
        style.font.name='Arial'
        style.font.color.rgb=RGBColor(0,0,0)
    for border in doc.styles.element.xpath('.//w:pBdr'):
        border.getparent().remove(border)
    doc.styles['Title'].font.bold=True
    doc.styles['Title'].font.underline=False
    doc.styles['Normal'].font.size=Pt(10)
    doc.styles['Normal'].paragraph_format.space_after=Pt(6)
    doc.styles['Normal'].paragraph_format.line_spacing=1.12
    doc.styles['Title'].font.size=Pt(18)
    doc.styles['Heading 1'].font.size=Pt(14)
    footer=s.footer.paragraphs[0]
    footer.add_run('Delfi Store    ISC-1205    Unidad II                 ')
    fld=OxmlElement('w:fldSimple');fld.set(qn('w:instr'),'PAGE');footer._p.append(fld)
    for run in footer.runs:run.font.size=Pt(8)
    doc.core_properties.author='José Luis Casarez Ortiz'
    return doc

def cover(doc,activity,title,subtopic):
    doc.sections[0].different_first_page_header_footer=True
    grid=doc.add_table(rows=5,cols=4)
    grid.autofit=False
    for column in grid.columns:
        column.width=Inches(1.75)
    for row,height in zip(grid.rows,[76,230,34,170,24]):
        row.height=Pt(height)
        row.height_rule=WD_ROW_HEIGHT_RULE.AT_LEAST
        row._tr.get_or_add_trPr().append(OxmlElement('w:cantSplit'))
        for cell in row.cells:
            cell.width=Inches(1.75)
            cell.vertical_alignment=WD_CELL_VERTICAL_ALIGNMENT.CENTER
    top=grid.cell(0,0).merge(grid.cell(0,3))
    main=grid.cell(1,0).merge(grid.cell(1,2))
    metadata=grid.cell(3,0).merge(grid.cell(3,2))
    bottom=grid.cell(4,0).merge(grid.cell(4,3))
    def shade(cell,fill):
        node=OxmlElement('w:shd');node.set(qn('w:fill'),fill)
        cell._tc.get_or_add_tcPr().append(node)
    def write(cell,lines,size=11,color='FFFFFF',align=WD_ALIGN_PARAGRAPH.LEFT):
        cell.text=''
        for i,line in enumerate(lines):
            p=cell.paragraphs[0] if i==0 else cell.add_paragraph()
            p.alignment=align
            p.paragraph_format.space_after=Pt(5)
            p.paragraph_format.space_before=Pt(3)
            p.paragraph_format.line_spacing=1.05
            p.paragraph_format.keep_with_next=False
            run=p.add_run(line);run.font.name='Calibri';run.font.size=Pt(size)
            run.font.color.rgb=RGBColor.from_string(color)
        return cell.paragraphs[0]
    for row in grid.rows:
        for cell in row.cells:
            pr=cell._tc.get_or_add_tcPr()
            margins=OxmlElement('w:tcMar')
            for name in ['top','left','bottom','right']:
                val=OxmlElement('w:'+name);val.set(qn('w:w'),'180');val.set(qn('w:type'),'dxa');margins.append(val)
            pr.append(margins)
            shade(cell,'939393')
    # The supplied reference controls the cover palette and grid geometry.
    borders=OxmlElement('w:tblBorders')
    for edge in ['top','left','bottom','right','insideH','insideV']:
        node=OxmlElement('w:'+edge)
        node.set(qn('w:val'),'single');node.set(qn('w:sz'),'8');node.set(qn('w:color'),'FFFFFF');borders.append(node)
    grid._tbl.tblPr.append(borders)
    shade(top,'383838')
    write(top,['INSTITUTO TECNOLÓGICO SUPERIOR DE LA MONTAÑA'],25)
    main_title='Plan de Pruebas de Software' if activity=='05' else 'Proyecto de Software'
    p=write(main,[main_title,'Delfi Store'],24,align=WD_ALIGN_PARAGRAPH.RIGHT)
    p.style=doc.styles['Title']
    for run in p.runs:
        run.font.name='Calibri';run.font.size=Pt(24);run.font.bold=False;run.font.color.rgb=RGBColor(255,255,255)
    side=grid.cell(1,3);shade(side,'F5F5F5')
    write(side,['ISC-1205','Verificación y Validación del Software'],10,'404040',WD_ALIGN_PARAGRAPH.CENTER)
    from PIL import Image as PILImage
    banner=PILImage.open(root/'docs/recursos/logotipos-institucionales.png')
    for bounds,width in [((490,0,840,160),1.25),((1135,0,1300,160),.92)]:
        logo=io.BytesIO();banner.crop(bounds).save(logo,format='PNG');logo.seek(0)
        p=side.add_paragraph();p.alignment=WD_ALIGN_PARAGRAPH.CENTER
        p.paragraph_format.space_before=Pt(12);p.add_run().add_picture(logo,width=Inches(width))
    for cell,label in zip(grid.rows[2].cells,['UNIDAD II','ACTIVIDAD '+activity,'9.º A','2026']):
        shade(cell,'848484');write(cell,[label],24 if label=='2026' else 10)
    shade(metadata,'B2B2B2')
    write(metadata,[subtopic,'Alumno  José Luis Casarez Ortiz','Número de control  S22120015',
        'Docente  MTI. Raúl Cruz Romero','Cliente  Tienda Ortiz','Representante  Zoila Ortiz',
        'Tlapa de Comonfort, Guerrero · 17 de noviembre de 2026'],10,'202020')
    shade(grid.cell(3,3),'888888')
    write(grid.cell(3,3),['TIENDA','ORTIZ'],17,align=WD_ALIGN_PARAGRAPH.CENTER)
    shade(bottom,'848484')
    write(bottom,['ING. SISTEMAS COMPUTACIONALES'],10,align=WD_ALIGN_PARAGRAPH.RIGHT)
    doc.add_page_break()

def add_table(doc,rows,widths,header=True):
    t=doc.add_table(rows=0,cols=len(widths))
    t.autofit=False
    for col,width in zip(t.columns,widths):col.width=Inches(width)
    borders=OxmlElement('w:tblBorders')
    for edge in ['top','left','bottom','right','insideH','insideV']:
        b=OxmlElement('w:'+edge)
        for key,value in [('val','single'),('sz','4'),('color','D9D9D9')]:b.set(qn('w:'+key),value)
        borders.append(b)
    t._tbl.tblPr.append(borders)
    for i,data in enumerate(rows):
        cells=t.add_row().cells
        for cell,width,text in zip(cells,widths,data):
            cell.width=Inches(width)
            cell.text=text
            for p in cell.paragraphs:
                p.paragraph_format.space_after=Pt(4)
                p.paragraph_format.space_before=Pt(4)
                for run in p.runs:run.font.size=Pt(9)
            if (header and i==0) or (not header and cell is cells[0]):
                shade=OxmlElement('w:shd');shade.set(qn('w:fill'),'EDF0F3');cell._tc.get_or_add_tcPr().append(shade)
        pr=t.rows[-1]._tr.get_or_add_trPr()
        pr.append(OxmlElement('w:cantSplit'))
        if header and i==0:pr.append(OxmlElement('w:tblHeader'))

def flowables(doc,items):
    for item in items:
        if isinstance(item,Paragraph):
            if plain(item.text).startswith('Cliente ·'):
                continue
            style='Heading 1' if item.style.name=='Heading1' else None
            doc.add_paragraph(plain(item.text),style)
        elif isinstance(item,Table):
            rows=[[plain(c.text) if isinstance(c,Paragraph) else str(c) for c in row] for row in item._cellvalues]
            n=len(rows[0]);widths=[7/n]*n
            if n==2:widths=[2.05,4.95]
            add_table(doc,rows,widths)
        elif isinstance(item,PageBreak):doc.add_page_break()
        elif isinstance(item,source['Diagram']):
            buffer=io.BytesIO();c=canvas.Canvas(buffer,pagesize=(504,485));item.drawOn(c,0,0);c.save()
            pdf=pypdfium2.PdfDocument(buffer.getvalue())
            png=io.BytesIO();pdf[0].render(scale=2).to_pil().save(png,format='PNG');png.seek(0)
            doc.add_picture(png,width=Inches(7))

doc=new_document()
cover(doc,'05','Plan de pruebas de Delfi Store','Subtemas 2.6 Plan de pruebas y 2.7 Casos de prueba')
flowables(doc,source['markdown_blocks'](source['plan']))
for case in source['cases']:
    ident,name,requirements,level,pre,inputs,steps,expected,result,owner=case
    doc.add_page_break();doc.add_heading(ident+' '+name,level=1)
    add_table(doc,[('Identificación',ident),('Requisitos',requirements),('Tipo de prueba',level),('Objetivo','Comprobar '+name.lower()+'.'),
        ('Precondiciones',pre),('Datos de entrada',inputs),('Pasos a ejecutar','\n'.join(f'{i+1}. {v}' for i,v in enumerate(steps))),
        ('Resultado esperado',expected),('Resultado obtenido y estatus',result),('Responsable y fecha',owner),
        ('Observaciones','Registrar versión, entorno, evidencia y defecto al ejecutar.')],[1.55,5.45],False)
doc.save(out/'Casarez_JoseLuis_U2_Act_05.docx')
doc=new_document()
cover(doc,'06','Proyecto de tienda Delfi Store','Subtema Aplicación del proceso de pruebas al proyecto')
story=source['story']
first_break=next(i for i,item in enumerate(story) if isinstance(item,PageBreak))
flowables(doc,story[first_break+1:])
doc.save(out/'Casarez_JoseLuis_U2_Act_06.docx')
print('DOCX generados')
