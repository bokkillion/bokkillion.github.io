import json, re, sys
sys.path.insert(0,'.')
from tr import CAT, TAG, Q, R, A
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.worksheet.table import Table, TableStyleInfo
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.formatting.rule import FormulaRule
from openpyxl.workbook.defined_name import DefinedName
D=json.load(open(sys.argv[1] if len(sys.argv)>1 else 'data.json'))
def en_answer(cat,n):
    if n in A: return A[n]
    if cat=='aule':
        if n=='Aula Magna': return 'Aula Magna (main hall)'
        m=re.match(r'Aula Info (\w+)',n)
        if m: return f'Computer lab {m.group(1)}'
        if n.startswith('Aula Deutsche Bank'): return 'Deutsche Bank room (AS02)'
        m=re.match(r'Aula ([A-Z][a-z]+)$',n)
        if m: return f'{m.group(1)} room'
        m=re.match(r'Aula (.+)$',n)
        if m: return f'Room {m.group(1)}'
    return n
tags=lambda ts:', '.join(TAG.get(t,t) for t in ts)
TIERS=[(10,'Obvious','18','35%','Almost everyone says it'),(15,'Too clever','21','fixed','Valid but cheeky: always scores 15'),(30,'Common','24','16%','Lots of people say it'),(60,'Rare','27','7%','Few people say it'),(85,'Deep cut','30','3%','Almost nobody says it'),(100,'One in a thousand','30 e lode','1%','Only true insiders know it')]
wb=Workbook()
HDR=PatternFill('solid',fgColor='F3F3F3');B=Font(bold=True)
# ---- Answers
ws=wb.active;ws.title='Answers'
ws['A1']='Every answer the game accepts, with its starting weight. See the Guide tab for how weights work.';ws['A1'].font=Font(bold=True,size=12)
hdr=['Category','Answer','Starting weight','Tier','Also accepted (other spellings)','Tags','Name in the game (Italian)']
ws.append(hdr)
order={c['id']:i for i,c in enumerate(D['cats'])}
rows=[]
for c in D['cats']:
    for a in c['answers']:
        rows.append((order[c['id']],a['w'],en_answer(c['id'],a['n']).lower(),[CAT[c['id']],en_answer(c['id'],a['n']),a['w'],None,', '.join(a['a']),tags(a['t']),a['n']]))
rows.sort(key=lambda r:(r[0],r[1],r[2]))
for i,(_,_,_,r) in enumerate(rows,start=3):
    r[3]=f'=IFERROR(VLOOKUP(C{i},Tiers,2,FALSE),"Use 10, 15, 30, 60, 85 or 100")'
    ws.append(r)
n=len(rows)+2
for c in 'ABCDEFG': ws[f'{c}2'].fill=HDR
t=Table(displayName='Answers',ref=f'A2:G{n}');t.tableStyleInfo=TableStyleInfo(name='TableStyleLight1',showRowStripes=False);ws.add_table(t)
for col,w in zip('ABCDEFG',[26,46,10,18,44,24,44]): ws.column_dimensions[col].width=w
for r in range(3,n+1):
    ws[f'E{r}'].alignment=Alignment(wrap_text=True,vertical='top')
    for c in 'ABCDFG': ws[f'{c}{r}'].alignment=Alignment(vertical='top',wrap_text=(c in 'BG'))
ws.freeze_panes='A3'
dv=DataValidation(type='list',formula1='=Categories',allow_blank=True);ws.add_data_validation(dv);dv.add(f'A3:A{n+300}')
FILL={10:'ECEFF3',15:'FFE3C7',30:'DCE8FB',60:'FADBDB',85:'EADCF8',100:'FFF1B8'}
for w,col in FILL.items():
    ws.conditional_formatting.add(f'D3:D{n+300}',FormulaRule(formula=[f'$C3={w}'],fill=PatternFill('solid',fgColor=col,bgColor=col)))
# ---- Questions
qs=wb.create_sheet('Questions')
qs['A1']='Every question the game can ask. Each daily round picks 7 questions from 7 different categories.';qs['A1'].font=Font(bold=True,size=12)
qs.append(['Category','Question','Rule in brackets','Only answers tagged','Never answers tagged','Never these answers','Question in the game (Italian)','Rule in the game (Italian)'])
byid={(c['id'],a['id']):a for c in D['cats'] for a in c['answers']}
for p in D['prompts']:
    lst=lambda x:', '.join(TAG.get(t,t) for t in (x if isinstance(x,list) else [x])) if x else ''
    ex=', '.join(en_answer(p['c'],byid[(p['c'],e)]['n']) for e in p.get('ex',[]) if (p['c'],e) in byid)
    qs.append([CAT[p['c']],Q[p['q']],R.get(p.get('r',''),'') ,lst(p.get('tag')),lst(p.get('nt')),ex,p['q'],p.get('r','')])
m=len(D['prompts'])+2
for c in 'ABCDEFGH': qs[f'{c}2'].fill=HDR
t=Table(displayName='Questions',ref=f'A2:H{m}');t.tableStyleInfo=TableStyleInfo(name='TableStyleLight1',showRowStripes=False);qs.add_table(t)
for col,w in zip('ABCDEFGH',[26,46,30,22,24,36,50,34]): qs.column_dimensions[col].width=w
for r in range(3,m+1):
    for c in 'ABCDEFGH': qs[f'{c}{r}'].alignment=Alignment(wrap_text=True,vertical='top')
qs.freeze_panes='A3'
dv2=DataValidation(type='list',formula1='=Categories',allow_blank=True);qs.add_data_validation(dv2);dv2.add(f'A3:A{m+100}')
# ---- Guide
g=wb.create_sheet('Guide');g.sheet_view.showGridLines=False;g.column_dimensions['A'].width=3
g['B2']='How the starting weights work';g['B2'].font=Font(bold=True,size=16)
lines=['Each answer starts with a weight: how rare we think it is among players. The rarer, the more points.',
 'In the live game the real answers take over: each starting weight counts as 6 imaginary players, so after a few dozen games the crowd decides.',
 '"Too clever" (15) never changes: valid but cheeky answers always score 15.',
 'To add an answer: add a row at the bottom of Answers with its category, the answer and a starting weight. Put other spellings in "Also accepted", separated by commas.',
 'To add a question or a category: add a row at the bottom of Questions. A new category also needs its answers in Answers.',
 'When you are done, send me the sheet and I will put your changes into the game.']
for i,l in enumerate(lines): g[f'B{4+i}']=l
g['B11']='Tiers';g['B11'].font=Font(bold=True,size=12)
g['B12'],g['C12'],g['D12'],g['E12'],g['F12']='Starting weight','Tier','Grade in the game','Share of players (starting guess)','Meaning'
for c in 'BCDEF': g[f'{c}12'].fill=HDR
for i,(w,nm,gr,sh,mean) in enumerate(TIERS):
    r=13+i;g[f'B{r}']=w;g[f'C{r}']=nm;g[f'D{r}']=gr;g[f'E{r}']=sh;g[f'F{r}']=mean
    g[f'B{r}'].fill=PatternFill('solid',fgColor=FILL[w])
g['B19']='Pass or time out scores 0. Points from 7 answers (max 700) become a degree mark out of 110.'
wb.defined_names['Tiers']=DefinedName('Tiers',attr_text='Guide!$B$13:$C$18')
g['B21']='Categories';g['B21'].font=Font(bold=True,size=12)
g['B22'],g['C22'],g['D22'],g['E22']='Category','Answers','Questions','Average starting weight'
for c in 'BCDE': g[f'{c}22'].fill=HDR
for i,c in enumerate(D['cats']):
    r=23+i;g[f'B{r}']=CAT[c['id']]
    g[f'C{r}']=f'=COUNTIF(Answers!$A:$A,B{r})';g[f'D{r}']=f'=COUNTIF(Questions!$A:$A,B{r})';g[f'E{r}']=f'=IFERROR(ROUND(AVERAGEIF(Answers!$A:$A,B{r},Answers!$C:$C),0),"")'
last=23+len(D['cats'])-1
g[f'B{last+1}']='Total';g[f'B{last+1}'].font=B
g[f'C{last+1}']=f'=SUM(C23:C{last})';g[f'D{last+1}']=f'=SUM(D23:D{last})'
wb.defined_names['Categories']=DefinedName('Categories',attr_text=f'Guide!$B$23:$B${last}')
for col,w in zip('BCDEF',[30,20,16,30,40]): g.column_dimensions[col].width=w
wb.save('Bocconillion answers and weights.xlsx')
print(n-2,'answers',m-2,'questions')
