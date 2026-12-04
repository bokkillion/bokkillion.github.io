import qrcode
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor, white
URL='https://amendolamikel77-afk.github.io/Bokkilion/'
pdfmetrics.registerFont(TTFont('Syne','/tmp/fonts/Syne-ExtraBold.ttf'))
pdfmetrics.registerFont(TTFont('Inst','/tmp/fonts/Inst-Regular.ttf'))
pdfmetrics.registerFont(TTFont('InstB','/tmp/fonts/Inst-Bold.ttf'))
INK=HexColor('#111318');HL=HexColor('#ffe94a');PINK=HexColor('#ff3d8b');GRID=HexColor('#dfe8f8');SOFT=HexColor('#4f5666')
TIER=['#dfe4ea','#ff8a1f','#3d7be0','#e5383b','#8a4dd6','#f5b800','#1b1f24']
W,H=A4
c=canvas.Canvas('Bocconillion-poster-A4.pdf',pagesize=A4)
c.setTitle('Bocconillion – poster con QR');c.setAuthor('Bocconillion')
# notebook grid
c.setStrokeColor(GRID);c.setLineWidth(0.6)
x=0
while x<=W: c.line(x,0,x,H); x+=17
y=0
while y<=H: c.line(0,y,W,y); y+=17
# yellow header band
bh=236
c.setFillColor(HL);c.rect(0,H-bh,W,bh,stroke=0,fill=1)
c.setStrokeColor(INK);c.setLineWidth(3);c.line(0,H-bh,W,H-bh)
c.setFillColor(INK);fs=62
while c.stringWidth('Bocconillion','Syne',fs)>W-92: fs-=1
c.setFont('Syne',fs);c.drawString(44,H-118,'Bocconillion')
c.setFont('InstB',19);c.drawString(46,H-152,'L’appello quotidiano della Bocconi.')
c.setFont('Inst',15.5);c.drawString(46,H-178,'7 domande sulla vita in Bocconi, 25 secondi ciascuna.')
c.drawString(46,H-198,'Vince la risposta più rara. Ogni giorno una classifica.')
# tier squares
sx=46
for col in TIER:
    c.setFillColor(HexColor(col));c.setStrokeColor(INK);c.setLineWidth(1.5);c.roundRect(sx,H-226,18,18,3,stroke=1,fill=1);sx+=24
# QR card with hard shadow
q=qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_M,border=0);q.add_data(URL);q.make(fit=True);m=q.get_matrix();n=len(m)
size=300;cell=size/n;pad=26
cw=size+2*pad;cx=(W-cw)/2;cy=H-bh-60-cw
c.setFillColor(INK);c.roundRect(cx+9,cy-9,cw,cw,16,stroke=0,fill=1)
c.setFillColor(white);c.setStrokeColor(INK);c.setLineWidth(3);c.roundRect(cx,cy,cw,cw,16,stroke=1,fill=1)
c.setFillColor(INK)
for r,row in enumerate(m):
    for k,v in enumerate(row):
        if v: c.rect(cx+pad+k*cell,cy+pad+(n-1-r)*cell,cell+0.15,cell+0.15,stroke=0,fill=1)
# call to action
lab='Inquadra e gioca'
c.setFont('Syne',28);tw=c.stringWidth(lab,'Syne',28)
ly=cy-62
c.setFillColor(PINK);c.roundRect((W-tw)/2-16,ly-12,tw+32,42,10,stroke=0,fill=1)
c.setFillColor(white);c.drawCentredString(W/2,ly,lab)
c.setFillColor(INK);c.setFont('InstB',13);c.drawCentredString(W/2,ly-34,URL.replace('https://',''))
# how it works
c.setFont('Inst',13);c.setFillColor(SOFT)
lines=['Scegli un soprannome, rispondi più veloce che puoi, scopri il tuo voto su 110.',
       'Le risposte che danno tutti valgono 18. Quelle che non dice nessuno, 30 e lode.']
for i,t in enumerate(lines): c.drawCentredString(W/2,ly-66-i*18,t)
c.setFont('Inst',9.5);c.drawCentredString(W/2,30,'Gioco non ufficiale, fatto da studenti. Non affiliato né approvato dall’Università Bocconi.')
c.save()
# plain QR image too
img=qrcode.make(URL,error_correction=qrcode.constants.ERROR_CORRECT_M,box_size=24,border=4);img.save('Bocconillion-QR.png')
print('ok',n)
