/* Bokkillion · la giornata di studio
   Si parte alle 7:00. Ogni punto manda avanti l'orologio:
     tutte Banali (70) = 9:00 · tutte Comuni (210) = 14:00 · tutte Rare (420) = 20:00
     560 = mezzanotte · 650 = 4:00 · tutte 30 e lode (700) = notte in bianco, alba alle 7:00.
   Lo skyline (cielo, sole, luna, finestre, lampioni, tram) segue l'ora.
   A ogni risposta la camera entra nel campus: aula studio, orologio che corre, libri che si impilano.
   Il gioco (index.html) chiama window.BK: set(punti), dive({...}), close(), fillEnd(punti). */
(()=>{
'use strict';
const D=document,$=id=>D.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wait=ms=>new Promise(r=>setTimeout(r,ms));

// ---------- punti → ora ----------
const MAP=[[0,420],[70,540],[210,840],[420,1200],[560,1440],[650,1680],[700,1860]];
function toMin(p){p=clamp(p,0,700);for(let i=1;i<MAP.length;i++){const[a,am]=MAP[i-1],[b,bm]=MAP[i];if(p<=b)return am+(bm-am)*(p-a)/(b-a)}return 1860}
const hhmm=m=>{m=Math.round(m);return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const dur=d=>{d=Math.round(d);const h=Math.floor(d/60),m=d%60;return h?h+'h'+(m?' '+String(m).padStart(2,'0')+'m':''):m+'m'};
// lingua: la decide index.html su <html lang>
const EN=()=>D.documentElement.lang==='en';
const VERD=[[540,'Sveglia spenta, di nuovo a letto.','Alarm off, back to bed.'],[780,'Una mattinata e via. Sessione rimandata.','One morning and done. Exams postponed.'],[1020,'Pomeriggio onesto sui libri.','An honest afternoon with the books.'],[1200,'Fino al tramonto. Rispettabile.','Until sunset. Respectable.'],[1440,'Fino a sera in aula studio: chicche vere.','Into the evening in the study room: real gems.'],[1680,'Oltre la mezzanotte. Il Velodromo ti conosce per nome.','Past midnight. The Velodromo knows you by name.'],[1850,'Quasi l’alba. Leggenda della sessione.','Almost dawn. Exam-season legend.'],[1e9,'Notte in bianco. Hai visto l’alba dal campus.','All-nighter. You saw the sunrise from campus.']];
const verdict=m=>{const v=VERD.find(x=>m<x[0]);return v[EN()?2:1]};

// ---------- colori per ora ----------
const SKY=[[420,'#4a5fa6','#ffb08a'],[460,'#4a6db5','#ffc59a'],[560,'#5b9be0','#cfe8f8'],[780,'#4a8fe0','#aee0fb'],[960,'#5b8fd8','#efdcae'],[1070,'#4f62ad','#ffad72'],[1140,'#2d2e68','#e4645a'],[1220,'#151a46','#5c3a6c'],[1320,'#070b23','#18224a'],[1700,'#050817','#121a3c'],[1790,'#27397a','#d98a86'],[1860,'#4a6db5','#ffc59a']];
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const x=hex(a),y=hex(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
function sky(m){for(let i=1;i<SKY.length;i++){const[a,a1,a2]=SKY[i-1],[b,b1,b2]=SKY[i];if(m<=b){const t=(m-a)/(b-a);return[mix(a1,b1,t),mix(a2,b2,t)]}}return[SKY[SKY.length-1][1],SKY[SKY.length-1][2]]}
const night=m=>m<480?.22*(480-m)/60:m<1080?0:m<1260?(m-1080)/180:m<1740?1:.22*(1860-m)/120+.78*Math.max(0,(1800-m)/60);

// ---------- suoni 8-bit ----------
let AC=null,soundOn=localStorage.getItem('bokk.sound')!=='0';
function tone(f,t0,d,type='square',vol=.05,f2){if(!soundOn)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime+t0,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
const SFX={
  tick:()=>tone(1046,0,.05,'square',.025),
  err:()=>{tone(180,0,.1,'sawtooth',.04);tone(130,.09,.16,'sawtooth',.04)},
  sug:()=>{tone(660,0,.06);tone(880,.06,.08)},
  zoom:()=>tone(140,0,.55,'triangle',.07,1400),
  stamp:w=>{const N=[523,587,659,784,1047,1319,1568],k=[10,15,30,60,85,100].indexOf(w)+1;tone(98,0,.12,'square',.08,60);for(let i=0;i<=k;i++)tone(N[i],.08+i*.075,.12,'square',.045);if(w===100)tone(2093,.08+(k+1)*.075,.35,'triangle',.05)},
  zero:()=>{tone(220,0,.18,'square',.04,110)},
  start:()=>{[392,523,659,784].forEach((f,i)=>tone(f,i*.08,.1,'square',.04))}};

// ---------- pseudo-random stabile ----------
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const R=(x,y,w,h,c,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${c}"${extra}/>`;

// ---------- skyline (viewBox 480×112, suolo a y=100) ----------
function wins(x0,y0,cols,rows,sx,sy,w,h,k){let s='';for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const t=k==='b'?.02+rnd()*.3:.12+rnd()*.88;s+=R(x0+i*sx,y0+j*sy,w,h,'win',` data-t="${t.toFixed(2)}" data-k="${k}"`)}return s}
const tree=x=>R(x+3,93,2,7,'trunk')+R(x+1,84,6,2,'tree')+R(x,86,8,6,'tree')+R(x+2,82,4,2,'tree');
const lamp=x=>`<ellipse cx="${x+1}" cy="83" rx="9" ry="6" class="glow"/>`+R(x,82,2,18,'pole')+R(x-1,80,4,2,'lamp');
const cloud=(cls)=>`<g class="cloud ${cls}">`+R(4,4,22,4,'cl')+R(0,8,34,4,'cl')+R(8,0,10,4,'cl')+R(2,12,28,2,'cl2')+'</g>';
function skyline(){
  let s='<g class="stars">';for(let i=0;i<70;i++)s+=R(Math.floor(rnd()*480),Math.floor(rnd()*70),1,1,'star',` style="animation-delay:${(rnd()*4).toFixed(1)}s"`);s+='</g>';
  s+='<g class="sun">'+R(-4,-8,8,16,'sunc')+R(-6,-6,12,12,'sunc')+R(-8,-4,16,8,'sunc')+R(-2,-6,4,2,'sunh')+'</g>';
  s+='<g class="moon">'+R(-3,-6,6,12,'moonc')+R(-5,-4,10,8,'moonc')+R(-1,-6,6,10,'moonbite')+R(0,-5,5,9,'moonbite')+'</g>';
  s+=cloud('c1')+cloud('c2')+cloud('c3');
  s+='<g class="far">';
  [[0,70,26,30],[26,76,14,24],[86,66,16,34],[128,70,18,30],[146,62,16,38],[328,66,22,34],[340,74,20,26],[444,64,20,36],[464,72,16,28]].forEach(([x,y,w,h])=>{s+=R(x,y,w,h,'bf')+wins(x+2,y+3,Math.floor((w-2)/4),Math.floor((h-4)/5),4,5,2,2,'c')});
  // Duomo
  s+=R(40,74,44,26,'bf')+R(44,68,36,6,'bf')+R(50,62,24,6,'bf')+R(57,48,10,14,'bf')+R(60,36,4,12,'bf')+R(61,31,2,5,'bf')+R(61,28,2,3,'gold');
  [40,45,50,72,77,82].forEach((x,i)=>{const h=[14,18,12,12,18,14][i];s+=R(x,74-h,2,h,'bf')+R(x,72-h,2,2,'bf')});
  [53,70].forEach(x=>s+=R(x,52,2,10,'bf'));
  s+=R(60,78,4,4,'rose')+R(59,90,6,10,'door')+R(48,90,3,10,'door')+R(73,90,3,10,'door');
  // Torre Velasca
  s+=R(108,58,14,42,'bf')+R(104,34,22,24,'bf')+R(106,58,2,4,'bf')+R(122,58,2,4,'bf')+R(110,30,4,4,'bf')+R(117,31,3,3,'bf')+wins(106,37,5,5,4,4,2,2,'c')+wins(110,61,3,8,4,5,2,2,'c');
  // Pirellone, Torre Unicredit, Bosco Verticale
  s+=R(362,18,20,82,'bf')+R(364,15,16,3,'bf')+wins(364,22,5,19,4,4,2,2,'c');
  s+=R(388,30,14,70,'bf')+R(390,24,10,6,'bf')+R(394,8,2,16,'bf')+R(394,5,2,3,'tip')+wins(390,33,3,16,4,4,2,2,'c');
  s+=R(408,36,12,64,'bf')+R(424,46,10,54,'bf');
  for(let y=38;y<100;y+=5){s+=R(406,y,3,2,'leaf')+R(419,y+2,3,2,'leaf');if(y>=48)s+=R(422,y,3,2,'leaf')+R(433,y+2,3,2,'leaf')}
  s+='</g><g class="near">';
  // campus: edificio a sbalzo + tetti a onda
  s+=R(168,62,60,38,'bn')+R(164,56,68,6,'bn')+R(172,50,52,6,'bn')+R(176,46,8,4,'bn')+R(212,46,8,4,'bn')+wins(170,64,14,7,4,5,2,3,'b')+wins(174,52,12,1,4,4,3,2,'b');
  for(let x=234;x<322;x+=2){const h=Math.round(76+3.5*Math.sin((x-234)/7));s+=R(x,h,2,3,'roof')+R(x,h+3,2,100-h-3,'glass')}
  s+=wins(237,86,21,2,4,6,2,3,'b');
  s+=R(140,78,24,22,'bn')+wins(142,81,6,4,4,5,2,2,'c')+R(326,80,28,20,'bn')+wins(328,83,7,4,4,4,2,2,'c');
  s+=tree(130)+tree(228)+tree(322)+tree(356)+tree(10)+tree(452);
  [100,156,290,384].forEach(x=>s+=lamp(x));
  s+='</g>';
  s+=R(0,100,480,3,'side')+R(0,103,480,9,'road')+R(0,107,480,1,'rail')+R(0,110,480,1,'rail');
  s+='<g class="tram" transform="translate(-60 0)">'+R(18,89,1,4,'wire')+R(14,88,10,1,'wire')+R(1,93,44,12,'tramb')+R(2,92,42,1,'tramb')+R(1,101,44,2,'trams')+[4,11,18,25,32,38].map(x=>R(x,95,5,4,'tramw')).join('')+R(4,105,6,2,'wheel')+R(36,105,6,2,'wheel')+R(44,96,1,3,'tramh')+'</g>';
  s+=R(0,88,480,1,'wire');
  return s;
}

// ---------- aula studio (viewBox 240×135) ----------
function room(){
  let s=`<defs><linearGradient id="isky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient>
    <radialGradient id="ilight" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffd98a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd98a" stop-opacity="0"/></radialGradient></defs>`;
  s+=R(0,0,240,135,'iwall');
  for(let x=0;x<240;x+=12)s+=R(x,0,1,88,'istripe');
  s+=R(0,86,240,14,'iwain')+R(0,86,240,2,'iwood');
  // finestra sulla città
  s+=R(16,10,98,70,'ifr')+`<rect x="20" y="14" width="90" height="62" fill="url(#isky)"/>`;
  for(let i=0;i<14;i++)s+=R(21+Math.floor(rnd()*88),15+Math.floor(rnd()*30),1,1,'star');
  s+=R(56,22,5,5,'imoon');
  [[20,58,10,18],[30,50,7,26],[39,62,12,14],[52,36,8,40],[62,52,12,24],[76,60,6,16],[84,44,6,32],[92,30,2,14],[92,56,12,20],[104,62,6,14]].forEach(([x,y,w,h])=>{s+=R(x,y,w,h,'iskl');for(let yy=y+3;yy<y+h-2;yy+=4)for(let xx=x+1;xx<x+w-1;xx+=3)if(rnd()>.35)s+=R(xx,yy,1,2,'iwl',` data-t="${rnd().toFixed(2)}"`)});
  s+=R(64,14,2,62,'ifr')+R(20,44,90,2,'ifr')+R(12,78,106,4,'ifr2');
  // orologio a muro
  s+=`<circle cx="166" cy="34" r="17" class="iclk"/><circle cx="166" cy="34" r="13" class="iface"/>`;
  [[165,22,2,3],[165,43,2,3],[154,33,3,2],[175,33,3,2]].forEach(([x,y,w,h])=>s+=R(x,y,w,h,'ihand'));
  s+=`<g id="ihh">${R(165,27,2,8,'ihand')}</g><g id="imm">${R(165.5,23,1,12,'ihand2')}</g>`+R(165,33,2,2,'ihand');
  // calendario della sessione
  s+=R(128,56,24,26,'ipaper')+R(128,56,24,6,'ired');
  for(let j=0;j<3;j++)for(let i=0;i<4;i++){const x=131+i*5,y=65+j*5;s+=R(x,y,3,3,j<2||i<2?'ix':'icell')}
  // libreria
  s+=R(194,34,44,3,'iwood')+R(194,64,44,3,'iwood');
  let x=196;['#c8463d','#2f5aa8','#e0a000','#0f9e8c','#6b4fa0','#c8463d','#1a2340','#3a78e0'].forEach((c,i)=>{const w=3+(i%3),h=14+(i*7%9);s+=`<rect x="${x}" y="${34-h}" width="${w}" height="${h}" fill="${c}" class="ibk"/>`;x+=w+1});
  x=196;['#0f9e8c','#e0a000','#1a2340','#c8463d','#3a78e0','#8f97a6','#2f5aa8'].forEach((c,i)=>{const w=4+(i%2),h=16+(i*5%8);s+=`<rect x="${x}" y="${64-h}" width="${w}" height="${h}" fill="${c}" class="ibk"/>`;x+=w+1});
  s+=R(222,50,12,14,'iplant')+R(225,58,6,6,'ipot');
  // buio della notte (sotto le luci)
  s+=R(0,0,240,100,'idark');
  // scrivania
  s+=R(0,100,240,5,'idesk')+R(0,105,240,30,'idesk2')+R(0,105,240,2,'idesk3');
  s+='<g id="ibooks"></g>';
  // portatile
  s+=R(150,97,46,3,'ilap')+R(156,72,34,25,'ilap')+R(158,74,30,21,'iscr')+R(161,78,14,2,'iscrl')+R(161,82,22,2,'iscrl')+R(161,86,18,2,'iscrl');
  // lampada
  s+=`<polygon points="118,77 128,77 150,100 96,100" class="icone"/><ellipse cx="123" cy="100" rx="26" ry="5" fill="url(#ilight)" class="ipool"/>`;
  s+=R(104,96,16,4,'ilamp')+R(110,78,3,18,'ilamp')+R(110,76,10,3,'ilamp')+R(116,70,14,7,'ilamp')+R(118,77,10,1,'ibulb');
  s+='<g id="icups"></g>';
  s+=R(0,0,240,135,'ivig');
  return s;
}

// ---------- monta scena, orologio, overlay ----------
const header=D.querySelector('header');
const scene=D.createElement('div');scene.className='scene';scene.setAttribute('aria-hidden','true');
scene.innerHTML=`<svg viewBox="0 0 480 112" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges">${skyline()}</svg>`;
header.prepend(scene);
const clock=D.createElement('div');clock.className='clock';
clock.innerHTML='<button class="snd" id="snd" type="button"></button><div class="ck-l" id="ckL">Ora</div><div class="ck-t" role="status"><span id="ckT">07:00</span><span class="ck-d" id="ckD"></span></div><div class="ck-x" id="ckX"></div>';
D.querySelector('.hd').append(clock);
const sndBtn=$('snd');
const sndPaint=()=>{const en=EN();sndBtn.textContent=soundOn?'♪ on':'♪ off';sndBtn.setAttribute('aria-label',soundOn?(en?'Mute sounds':'Disattiva suoni'):(en?'Turn sounds on':'Attiva suoni'));sndBtn.setAttribute('aria-pressed',soundOn)};
sndBtn.onclick=()=>{soundOn=!soundOn;localStorage.setItem('bokk.sound',soundOn?'1':'0');sndPaint();if(soundOn)SFX.sug()};sndPaint();

const dive=D.createElement('div');dive.className='dive';dive.hidden=true;
dive.innerHTML=`<div class="dv-zoom scene"></div><div class="dv-room"><svg viewBox="0 0 240 135" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges">${room()}</svg></div>
  <div class="dv-card"><div class="dv-stamp" id="dvStamp"></div><div class="dv-tier" id="dvTier"></div><div class="dv-what" id="dvWhat"></div>
  <div class="dv-time"><span id="dvT">07:00</span><span class="dv-plus" id="dvPlus"></span></div><div class="dv-skip" id="dvSkip">clicca per andare avanti</div></div><div class="dv-fx" id="dvFx"></div>`;
D.body.append(dive);
const roomSvg=dive.querySelector('.dv-room svg');
// testi fissi della scena nella lingua scelta (index.html chiama BK.relabel quando cambia)
function relabel(){const en=EN();$('ckL').textContent=en?'Time':'Ora';$('dvSkip').textContent=en?'click to continue':'clicca per andare avanti';sndPaint()}

const svg=scene.querySelector('svg'),winsEl=[...svg.querySelectorAll('.win')],sun=svg.querySelector('.sun'),moon=svg.querySelector('.moon'),tram=svg.querySelector('.tram');
const iwl=[...roomSvg.querySelectorAll('.iwl')];
const css=(k,v)=>D.documentElement.style.setProperty(k,v);

// ---------- dipinge un'ora ----------
let shown=420;
function paint(m){
  shown=m;
  const[s1,s2]=sky(m),n=clamp(night(m),0,1);
  css('--sky1',s1);css('--sky2',s2);css('--n',n.toFixed(3));
  const dusk=clamp(1-Math.abs(m-1130)/110,0,1)+clamp(1-Math.abs(m-430)/50,0,1)*.6+clamp(1-Math.abs(m-1830)/60,0,1)*.6;
  css('--bf',mix(mix('#8ea4c8','#a87f9a',dusk*.6),'#121937',n));
  css('--bn',mix(mix('#5a6d94','#7b5878',dusk*.5),'#0b1029',n));
  css('--glass',mix('#9fc3e6','#1d2950',n));css('--roof',mix('#f4f6fa','#38426a',n));
  css('--ground',mix('#545a68','#121624',n));css('--road',mix('#3d424e','#0d101b',n));
  const sm=m>1500?m-1440:m,st=(sm-330)/850;
  if(st>-.02&&st<1.02){sun.style.display='';sun.setAttribute('transform',`translate(${Math.round(236+120*st)} ${Math.round(74-52*Math.sin(Math.PI*clamp(st,0,1)))})`)}else sun.style.display='none';
  const mt=(m-1180)/640;
  if(mt>0&&mt<1){moon.style.display='';moon.setAttribute('transform',`translate(${Math.round(40+400*mt)} ${Math.round(80-62*Math.sin(Math.PI*mt))})`)}else moon.style.display='none';
  const late=clamp((m-1500)/120,0,1);
  for(const w of winsEl){const t=+w.dataset.t;w.classList.toggle('on',w.dataset.k==='b'?n>t*.6:(n>t&&t<1-late*.75))}
  for(const w of iwl){const t=+w.dataset.t;w.classList.toggle('on',n>t&&t<1-late*.7)}
  const mm=m%60,hh=(m/60)%12;
  $('ihh').setAttribute('transform',`rotate(${(hh*30).toFixed(1)} 166 34)`);$('imm').setAttribute('transform',`rotate(${(mm*6).toFixed(1)} 166 34)`);
  $('ckT').textContent=$('dvT').textContent=hhmm(m);$('ckD').textContent=m>=1440?'+1':'';
  cups(m);
}
let cupN=-1;
function cups(m){const n=clamp(Math.floor((m-420)/150)+1,1,10);if(n===cupN)return;cupN=n;let s='';for(let i=0;i<n;i++){const x=202+(i%5)*7-(i>4?3:0),y=i>4?86:92;s+=R(x,y,5,8,'icup')+R(x+5,y+2,2,3,'icup')+R(x+1,y,3,1,'icof')}
  const lx=202+((n-1)%5)*7-(n>5?3:0),ly=n>5?86:92;s+=`<g class="steam">${R(lx+1,ly-4,1,2,'ism')+R(lx+3,ly-7,1,2,'ism')+R(lx+2,ly-10,1,2,'ism')}</g>`;$('icups').innerHTML=s}
let shelf=[];
function books(){let s='',k=0;shelf.forEach(t=>{if(!t)return;const x=58+(k%2?3:0)+(k%3===2?-2:0),y=95-k*5;s+=R(x,y,34,5,'ibook t'+t)+R(x+2,y+1,30,1,'ipage')+R(x+32,y,2,5,'ispine');k++});$('ibooks').innerHTML=s}

// ---------- animazioni dell'ora ----------
let raf=0;
function goTo(target,T){
  cancelAnimationFrame(raf);
  if(reduce){paint(target);return Promise.resolve()}
  const from=shown,t0=performance.now();T=T||clamp(Math.abs(target-from)*6,500,2200);
  return new Promise(res=>{const step=now=>{const k=clamp((now-t0)/T,0,1),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;paint(from+(target-from)*e);if(k<1)raf=requestAnimationFrame(step);else res()};raf=requestAnimationFrame(step)});
}
let tramRaf=0;
function runTram(){if(reduce)return;cancelAnimationFrame(tramRaf);const t0=performance.now(),T=3200;const step=now=>{const k=clamp((now-t0)/T,0,1);tram.setAttribute('transform',`translate(${Math.round(-60+600*k)} 0)`);if(k<1)tramRaf=requestAnimationFrame(step)};tramRaf=requestAnimationFrame(step)}
function chip(d){if(d<=0)return;const x=$('ckX');x.textContent='+'+dur(d);x.classList.remove('show');void x.offsetWidth;x.classList.add('show')}

// ---------- la camera entra nel campus ----------
let diveId=0,lastPick=-1,zoomRaf=0;
const ease=k=>k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;          // easeInOutCubic
const easeOut=k=>1-Math.pow(1-k,3);
// zoom fluido: parte dallo skyline così com'è sullo schermo e vola dentro una finestra a caso del campus
function zoomInto(z,id){
  return new Promise(res=>{
    const sc=scene.getBoundingClientRect(),W=innerWidth,H=innerHeight;
    // la stessa inquadratura che si vede nella testata (slice, ancorato in basso)
    const s0=Math.max(sc.width/480,sc.height/112),vw0=sc.width/s0,vh0=sc.height/s0,x0=(480-vw0)/2,y0=112-vh0;
    const c=svg.cloneNode(true);c.removeAttribute('preserveAspectRatio');c.setAttribute('preserveAspectRatio','none');
    c.insertAdjacentHTML('afterbegin',`<defs><linearGradient id="zsky" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${y0+.05*vh0}" y2="${y0+.72*vh0}"><stop offset="0" style="stop-color:var(--sky1)"/><stop offset="1" style="stop-color:var(--sky2)"/></linearGradient></defs><rect x="-2000" y="-2000" width="4480" height="2112" fill="url(#zsky)"/>`);
    z.innerHTML='';z.append(c);
    // finestra a caso del campus, mai la stessa di prima
    const cands=[...c.querySelectorAll('.win[data-k="b"]')];let k;do{k=Math.floor(Math.random()*cands.length)}while(k===lastPick&&cands.length>1);lastPick=k;
    const win=cands[k];win.classList.add('pick');
    const wx=+win.getAttribute('x'),wy=+win.getAttribute('y'),ww=+win.getAttribute('width'),wh=+win.getAttribute('height');
    const tx=wx+ww/2,ty=wy+wh/2,vw1=ww*.55;           // alla fine la finestra riempie lo schermo
    const cx0=x0+vw0/2,cy0=y0+vh0/2,T=1150,t0=performance.now();
    const frame=now=>{
      if(id!==diveId)return res(false);
      const k=clamp((now-t0)/T,0,1),e=ease(k),r=easeOut(clamp(k*1.6,0,1));
      // il riquadro cresce dalla testata a tutto schermo
      const L=sc.left*(1-r),Tp=sc.top*(1-r),Wd=sc.width+(W-sc.width)*r,Hd=sc.height+(H-sc.height)*r;
      z.style.cssText=`left:${L}px;top:${Tp}px;width:${Wd}px;height:${Hd}px`;
      // zoom geometrico verso la finestra
      const vw=Math.exp(Math.log(vw0)+(Math.log(vw1)-Math.log(vw0))*e),vh=vw*Hd/Wd,f=(vw-vw1)/(vw0-vw1);
      const cx=tx+(cx0-tx)*f,cy=ty+(cy0-ty)*f;
      c.setAttribute('viewBox',`${cx-vw/2} ${cy-vh/2} ${vw} ${vh}`);
      if(k<1)zoomRaf=requestAnimationFrame(frame);else res(true);
    };
    zoomRaf=requestAnimationFrame(frame);
  });
}
async function runDive(prev,pts,d){
  const id=++diveId,from=toMin(prev),to=toMin(pts),w=d.w||0;
  $('dvStamp').textContent=d.stamp||'0';$('dvStamp').className='dv-stamp c'+w;
  $('dvTier').textContent=d.tier||'';
  $('dvWhat').textContent=d.what||'';
  $('dvPlus').textContent=to>from?'+'+dur(to-from):'+0m';
  shelf=d.shelf||[];
  books();paint(from);
  const tall=innerHeight>innerWidth*1.15;roomSvg.setAttribute('viewBox',tall?'48 4 142 131':'0 0 240 135');roomSvg.setAttribute('preserveAspectRatio',tall?'xMidYMin meet':'xMidYMid slice');
  cancelAnimationFrame(zoomRaf);
  dive.className='dive w'+w+(tall?' tall':'');dive.hidden=false;$('dvFx').innerHTML='';
  const z=dive.querySelector('.dv-zoom');
  if(!reduce){
    void dive.offsetWidth;dive.classList.add('go');SFX.zoom();
    const zp=zoomInto(z,id);
    await wait(820);if(id!==diveId)return;
    dive.classList.add('inside');                       // l'aula entra in dissolvenza mentre lo zoom finisce
    await zp;if(id!==diveId)return;
    await wait(250);if(id!==diveId)return;
  }else{dive.classList.add('go','inside');await wait(60)}
  dive.classList.add('stamped');w?SFX.stamp(w):SFX.zero();
  if(w>=85)burst(w);
  if(w===100)dive.classList.add('quake');
  await wait(150);if(id!==diveId)return;
  await goTo(to,clamp((to-from)*9,600,2000));if(id!==diveId)return;
  if(to>from){chip(to-from);runTram()}
}
function closeDive(){if(dive.hidden||dive.classList.contains('out'))return;diveId++;cancelAnimationFrame(raf);cancelAnimationFrame(zoomRaf);paint(toMin(lastPts||0));chip(0);dive.classList.add('out');setTimeout(()=>{if(dive.classList.contains('out')){dive.hidden=true;dive.className='dive';dive.querySelector('.dv-zoom').innerHTML=''}},460)}
dive.onclick=()=>{const nx=$('nx');if(nx)nx.click();else closeDive()};
D.addEventListener('keydown',e=>{if(!dive.hidden&&(e.key==='Enter'||e.key===' '||e.key==='Escape')){e.preventDefault();dive.onclick()}});
function burst(w){if(reduce)return;const fx=$('dvFx');fx.innerHTML='';const cols=w===100?['#ff4b3e','#ffd36b','#fff','#3a78e0']:['#e0a000','#ffd36b','#fff'];
  for(let i=0;i<(w===100?44:24);i++){const a=Math.random()*Math.PI*2,r=120+Math.random()*260,el=D.createElement('i');el.style.cssText=`--dx:${Math.round(Math.cos(a)*r)}px;--dy:${Math.round(Math.sin(a)*r)}px;background:${cols[i%cols.length]};animation-delay:${(Math.random()*.08).toFixed(2)}s`;fx.append(el)}}

// ---------- fine giornata ----------
function fillEnd(p){
  const el=$('dayEnd');if(!el)return;
  const m=toMin(p),pos=((m-420)/1440*100).toFixed(1);
  const grad=SKY.map(([t,a,b])=>`${mix(a,b,.45)} ${((t-420)/1440*100).toFixed(1)}%`).join(',');
  el.innerHTML=`<div class="de-l">${EN()?'You closed the books at':'Hai chiuso i libri alle'}</div><div class="de-t">${hhmm(m)}${m>=1440?'<small>+1</small>':''}</div><div class="de-v">${verdict(m)}</div>
    <div class="daybar" style="background:linear-gradient(90deg,${grad})"><i style="left:${pos}%"></i></div><div class="dbl"><span>07</span><span>12</span><span>17</span><span>22</span><span>03</span><span>07</span></div>`;
}

// ---------- la domanda si scrive da sola ----------
function typeQ(){
  const q=stage.querySelector('.q');if(!q||q.dataset.typed||!$('f'))return;q.dataset.typed=1;if(reduce)return;
  const full=q.textContent,txt=D.createTextNode(''),cur=D.createElement('span');cur.className='cur';q.textContent='';q.append(txt,cur);
  let i=0;const t=setInterval(()=>{if(!q.isConnected)return clearInterval(t);i+=2;txt.textContent=full.slice(0,i);if(i>=full.length){clearInterval(t);setTimeout(()=>cur.remove(),900)}},16);
}

// ---------- il gioco parla con la scena ----------
let stage=null,lastPts=null;
// set(p): l'orologio va all'ora dei punti p (animato se i punti salgono)
function set(p,animate){p=clamp(Math.round(p)||0,0,700);if(p===lastPts)return;const prev=lastPts;lastPts=p;
  if(prev===null||!animate||p<prev){cancelAnimationFrame(raf);paint(toMin(p));return}
  goTo(toMin(p));chip(toMin(p)-toMin(prev));runTram()}
// dive: a ogni risposta la camera entra nel campus e il tempo scorre fino all'ora nuova
function diveTo(d){const prev=d.prev!=null?d.prev:lastPts===null?0:lastPts;lastPts=clamp(d.pts,0,700);runDive(prev,lastPts,d)}
const at=p=>{const m=toMin(p);return hhmm(m)+(m>=1440?' (+1)':'')};
window.BK={set,dive:diveTo,close:closeDive,fillEnd,toMin,hhmm,at,verdict,relabel};
// la domanda si scrive da sola; il bottone Gioca fa il suo suono; se la rivelazione sparisce, si esce dall'aula
function watch(){if(!stage.querySelector('.reveal'))closeDive();typeQ();
  const go=stage.querySelector('#begin');if(go&&!go.dataset.snd){go.dataset.snd=1;go.addEventListener('click',()=>SFX.start())}}
// scene.js si carica subito dopo la testata: la scheda del gioco arriva dopo
function hook(){stage=$('stage');if(!stage)return;new MutationObserver(watch).observe(stage,{childList:true});watch()}
D.readyState==='loading'?D.addEventListener('DOMContentLoaded',hook):hook();
// tic-tac negli ultimi 5 secondi, errori e suggerimenti
let lastSec=null;setInterval(()=>{const s=$('secs');if(!s)return;const v=parseInt(s.textContent,10);if(v!==lastSec){lastSec=v;if(v>0&&v<=5)SFX.tick()}},100);
D.addEventListener('submit',e=>{if(e.target.id!=='f')return;setTimeout(()=>{const m=$('msg');if(!m)return;if(m.classList.contains('err'))SFX.err();else if(m.querySelector('.sug'))SFX.sug()},30)},true);

paint(420);lastPts=0;
})();
