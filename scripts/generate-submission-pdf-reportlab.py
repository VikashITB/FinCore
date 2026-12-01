from pathlib import Path
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak

source = Path('docs/evidence/FINAL_SUBMISSION_REPORT.md')
target = Path('docs/evidence/FINAL_SUBMISSION_REPORT.pdf')
lines = source.read_text(encoding='utf-8').splitlines()
styles = getSampleStyleSheet()
styles.add(ParagraphStyle(name='FinCoreBody', parent=styles['BodyText'], fontName='Helvetica', fontSize=9, leading=12))
styles.add(ParagraphStyle(name='FinCoreCode', parent=styles['Code'], fontName='Courier', fontSize=8, leading=10))

def esc(text):
    return text.replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')

story=[]
in_table=False
rows=[]
for line in lines:
    if line.startswith('|'):
        parts=[esc(x.strip()) for x in line.strip('|').split('|')]
        if all(set(x) <= {'-',' '} for x in parts): continue
        rows.append(parts)
        in_table=True
        continue
    if in_table:
        table=Table(rows,repeatRows=1,hAlign='LEFT')
        table.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),colors.HexColor('#dfeaf0')),('GRID',(0,0),(-1,-1),0.25,colors.grey),('FONT',(0,0),(-1,-1),'Helvetica',7),('VALIGN',(0,0),(-1,-1),'TOP'),('LEFTPADDING',(0,0),(-1,-1),3),('RIGHTPADDING',(0,0),(-1,-1),3),('TOPPADDING',(0,0),(-1,-1),3),('BOTTOMPADDING',(0,0),(-1,-1),3)]))
        story.extend([table,Spacer(1,5*mm)])
        rows=[]; in_table=False
    if not line.strip(): story.append(Spacer(1,2*mm)); continue
    if line.startswith('# '): story.append(Paragraph(esc(line[2:].strip()),styles['Title'])); continue
    if line.startswith('## '): story.append(Paragraph(esc(line[3:].strip()),styles['Heading2'])); continue
    if line.startswith('- '): story.append(Paragraph('• ' + esc(line[2:].strip()),styles['FinCoreBody'])); continue
    if line.startswith('**') and line.endswith('**'): story.append(Paragraph('<b>'+esc(line.strip('*'))+'</b>',styles['FinCoreBody'])); continue
    if line.startswith('> '): story.append(Paragraph('<i>'+esc(line[2:].strip())+'</i>',styles['FinCoreBody'])); continue
    story.append(Paragraph(esc(line),styles['FinCoreBody']))
if in_table:
    table=Table(rows,repeatRows=1,hAlign='LEFT')
    table.setStyle(TableStyle([('BACKGROUND',(0,0),(-1,0),colors.HexColor('#dfeaf0')),('GRID',(0,0),(-1,-1),0.25,colors.grey),('FONT',(0,0),(-1,-1),'Helvetica',7),('VALIGN',(0,0),(-1,-1),'TOP')]))
    story.append(table)

doc=SimpleDocTemplate(str(target),pagesize=A4,rightMargin=12*mm,leftMargin=12*mm,topMargin=12*mm,bottomMargin=12*mm,title='FinCore Final Submission Evidence')
doc.build(story)
print(f'Generated {target}')
