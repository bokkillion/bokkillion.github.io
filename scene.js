/* Bocconillion · la giornata di studio
   Ogni punto manda avanti l'orologio: si parte alle 7:00 di mattina.
   Tutte risposte "Rara" (420 punti) = si chiude alle 17:00.
   Tutte "Chicca" (595) = mezzanotte. Tutte "30 e lode" (700) = notte in bianco, alba alle 7:00.
   Lo scenario (cielo, sole, luna, finestre, lampioni, tram) segue l'ora. */
(()=>{
'use strict';
const D=document,$=id=>D.getElementById(id);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// --- punti → minuti dalla mezzanotte del primo giorno ---
const MAP=[[0,420],[420,1020],[595,1440],[700,1860]];
function toMin(p){p=clamp(p,0,700);for(let i=1;i<MAP.length;i++){const[a,am]=MAP[i-1],[b,bm]=MAP[i];if(p<=b)return am+(bm-am)*(p-a)/(b-a)}return 1860}
const hhmm=m=>{m=Math.round(m);return String(Math.floor(m/60)%24).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const dur=d=>{d=Math.round(d);const h=Math.floor(d/60),m=d%60;return h?h+'h'+(m?' '+String(m).padStart(2,'0')+'m':''):m+'m'};
const mood=m=>m<450?'Sveglia. Si parte.':m<570?'Caffè al bar e in biblioteca':m<780?'Mattina sui libri':m<870?'Pausa pranzo in mensa':m<1020?'Pomeriggio sui libri':m<1140?'Ancora qui dopo le cinque':m<1260?'Aperitivo saltato':m<1440?'Sera in aula studio':m<1620?'Mezzanotte passata':m<1800?'Notte in bianco':'All-nighter: alba sul campus';
const verdict=m=>m<600?'Hai spento la sveglia e sei tornato a letto.':m<900?'Mezza mattinata e via. Sessione rimandata.':m<1080?'Giornata onesta: libri chiusi nel pomeriggio.':m<1260?'Hai studiato fino a sera. Rispettabile.':m<1440?'Fino a tarda sera in Bocconi: chicche vere.':m<1800?'Oltre la mezzanotte. Il Velodromo ti conosce per nome.':'Notte in bianco. Hai visto l’alba dal campus.';

// --- colori per ora del giorno ---
const SKY=[[420,'#4a5fa6','#ffb08a'],[460,'#4a6db5','#ffc59a'],[560,'#5b9be0','#cfe8f8'],[780,'#4a8fe0','#aee0fb'],[960,'#5b8fd8','#efdcae'],[1070,'#4f62ad','#ffad72'],[1140,'#2d2e68','#e4645a'],[1220,'#151a46','#5c3a6c'],[1320,'#070b23','#18224a'],[1700,'#050817','#121a3c'],[1790,'#27397a','#d98a86'],[1860,'#4a6db5','#ffc59a']];
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const x=hex(a),y=hex(b);return'#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join('')};
function sky(m){for(let i=1;i<SKY.length;i++){const[a,a1,a2]=SKY[i-1],[b,b1,b2]=SKY[i];if(m<=b){const t=(m-a)/(b-a);return[mix(a1,b1,t),mix(a2,b2,t)]}}return[SKY[SKY.length-1][1],SKY[SKY.length-1][2]]}
// quanto è buio: 0 giorno, 1 notte
const night=m=>m<480?.22*(480-m)/60:m<1080?0:m<1260?(m-1080)/180:m<1740?1:.22*(1860-m)/120+(1-.22)*Math.max(0,(1800-m)/60);

// --- pseudo-random stabile ---
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

// --- skyline in pixel (viewBox 480×112, il suolo a y=100) ---
const R=(x,y,w,h,c,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${c}"${extra}/>`;
function wins(x0,y0,cols,rows,sx,sy,w,h,k){let s='';for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){const t=k==='b'?.02+rnd()*.3:.12+rnd()*.88;s+=R(x0+i*sx,y0+j*sy,w,h,'win',` data-t="${t.toFixed(2)}" data-k="${k}"`)}return s}
function tree(x){return R(x+3,93,2,7,'trunk')+R(x+1,84,6,2,'tree')+R(x,86,8,6,'tree')+R(x+2,82,4,2,'tree')}
function lamp(x){return `<ellipse cx="${x+1}" cy="83" rx="9" ry="6" class="glow"/>`+R(x,82,2,18,'pole')+R(x-1,80,4,2,'lamp')}
function cloud(x,y,cls){return `<g class="cloud ${cls}" style="--x:${x}px">`+R(4,4,22,4,'cl')+R(0,8,34,4,'cl')+R(8,0,10,4,'cl')+R(2,12,28,2,'cl2')+'</g>'}
function build(){
  let s='';
  // stelle
  s+='<g class="stars">';for(let i=0;i<70;i++)s+=R(Math.floor(rnd()*480),Math.floor(rnd()*70),1,1,'star',` style="animation-delay:${(rnd()*4).toFixed(1)}s"`);s+='</g>';
  // sole e luna
  s+='<g id="sun">'+R(-4,-8,8,16,'sunc')+R(-6,-6,12,12,'sunc')+R(-8,-4,16,8,'sunc')+R(-2,-6,4,2,'sunh')+'</g>';
  s+='<g id="moon">'+R(-3,-6,6,12,'moonc')+R(-5,-4,10,8,'moonc')+R(-1,-6,6,10,'moonbite')+R(0,-5,5,9,'moonbite')+'</g>';
  // nuvole
  s+=cloud(20,14,'c1')+cloud(200,26,'c2')+cloud(330,8,'c3');
  // --- piano lontano ---
  s+='<g class="far">';
  [[0,70,26,30],[26,76,14,24],[86,66,16,34],[128,70,18,30],[146,62,16,38],[328,66,22,34],[340,74,20,26],[444,64,20,36],[464,72,16,28]].forEach(([x,y,w,h])=>{s+=R(x,y,w,h,'bf')+wins(x+2,y+3,Math.floor((w-2)/4),Math.floor((h-4)/5),4,5,2,2,'c')});
  // Duomo
  s+=R(40,74,44,26,'bf')+R(44,68,36,6,'bf')+R(50,62,24,6,'bf')+R(57,48,10,14,'bf')+R(60,36,4,12,'bf')+R(61,31,2,5,'bf')+R(61,28,2,3,'gold');
  [40,45,50,72,77,82].forEach((x,i)=>{const h=[14,18,12,12,18,14][i];s+=R(x,74-h,2,h,'bf')+R(x,72-h,2,2,'bf')});
  [53,70].forEach(x=>s+=R(x,52,2,10,'bf'));
  s+=R(60,78,4,4,'rose')+R(59,90,6,10,'door')+R(48,90,3,10,'door')+R(73,90,3,10,'door');
  // Torre Velasca
  s+=R(108,58,14,42,'bf')+R(104,34,22,24,'bf')+R(106,58,2,4,'bf')+R(122,58,2,4,'bf')+R(110,30,4,4,'bf')+R(117,31,3,3,'bf')+wins(106,37,5,5,4,4,2,2,'c')+wins(110,61,3,8,4,5,2,2,'c');
  // Pirellone
  s+=R(362,18,20,82,'bf')+R(364,15,16,3,'bf')+wins(364,22,5,19,4,4,2,2,'c');
  // Torre Unicredit
  s+=R(388,30,14,70,'bf')+R(390,24,10,6,'bf')+R(394,8,2,16,'bf')+R(394,5,2,3,'tip')+wins(390,33,3,16,4,4,2,2,'c');
  // Bosco Verticale
  s+=R(408,36,12,64,'bf')+R(424,46,10,54,'bf');
  for(let y=38;y<100;y+=5){s+=R(406,y,3,2,'leaf')+R(419,y+2,3,2,'leaf');if(y>=48){s+=R(422,y,3,2,'leaf')+R(433,y+2,3,2,'leaf')}}
  s+='</g>';
  // --- piano vicino: il campus Bocconi ---
  s+='<g class="near">';
  // edificio a sbalzo (via Roentgen)
  s+=R(168,62,60,38,'bn')+R(164,56,68,6,'bn')+R(172,50,52,6,'bn')+R(176,46,8,4,'bn')+R(212,46,8,4,'bn')+wins(170,64,14,7,4,5,2,3,'b')+wins(174,52,12,1,4,4,3,2,'b');
  // campus nuovo: tetti a onda
  for(let x=234;x<322;x+=2){const h=Math.round(76+3.5*Math.sin((x-234)/7));s+=R(x,h,2,3,'roof')+R(x,h+3,2,100-h-3,'glass')}
  s+=wins(237,86,21,2,4,6,2,3,'b');
  // residenze basse
  s+=R(140,78,24,22,'bn')+wins(142,81,6,4,4,5,2,2,'c')+R(326,80,28,20,'bn')+wins(328,83,7,4,4,4,2,2,'c');
  s+=tree(130)+tree(228)+tree(322)+tree(356)+tree(10)+tree(452);
  [100,156,290,384].forEach(x=>s+=lamp(x));
  s+='</g>';
  // strada e binari del tram
  s+=R(0,100,480,3,'side')+R(0,103,480,9,'road')+R(0,107,480,1,'rail')+R(0,110,480,1,'rail');
  // tram arancione
  s+='<g id="tram" transform="translate(-60 0)">'+R(18,89,1,4,'wire')+R(14,88,10,1,'wire')+R(1,93,44,12,'tramb')+R(2,92,42,1,'tramb')+R(1,101,44,2,'trams')+[4,11,18,25,32,38].map(x=>R(x,95,5,4,'tramw')).join('')+R(4,105,6,2,'wheel')+R(36,105,6,2,'wheel')+R(44,96,1,3,'tramh')+'</g>';
  // il cavo aereo
  s+=R(0,88,480,1,'wire');
  return s;
}

// --- monta la scena e l'orologio ---
const header=D.querySelector('header');
const scene=D.createElement('div');scene.className='scene';scene.setAttribute('aria-hidden','true');
scene.innerHTML=`<svg viewBox="0 0 480 112" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges">${build()}</svg>`;
header.prepend(scene);
const clock=D.createElement('div');clock.className='clock';clock.setAttribute('role','status');
clock.innerHTML='<div class="ck-l">Ore di studio</div><div class="ck-t"><span id="ckT">07:00</span><span class="ck-d" id="ckD"></span></div><div class="ck-s" id="ckS"></div><div class="ck-x" id="ckX"></div>';
D.querySelector('.hd').append(clock);

const svg=scene.querySelector('svg'),winsEl=[...svg.querySelectorAll('.win')],sun=$('sun'),moon=$('moon'),tram=$('tram');
const css=(k,v)=>D.documentElement.style.setProperty(k,v);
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
  // sole: dalle 6:40 alle 19:40 (anche il giorno dopo)
  const sm=m>1500?m-1440:m,st=(sm-330)/850;
  if(st>-.02&&st<1.02){sun.style.display='';sun.setAttribute('transform',`translate(${Math.round(236+120*st)} ${Math.round(74-52*Math.sin(Math.PI*clamp(st,0,1)))})`)}else sun.style.display='none';
  const mt=(m-1180)/640;
  if(mt>0&&mt<1){moon.style.display='';moon.setAttribute('transform',`translate(${Math.round(40+400*mt)} ${Math.round(80-62*Math.sin(Math.PI*mt))})`)}else moon.style.display='none';
  // finestre: le case si spengono dopo l'una, il campus resta acceso
  const late=clamp((m-1500)/120,0,1);
  for(const w of winsEl){const t=+w.dataset.t,b=w.dataset.k==='b';const on=b?n>t*.6:(n>t&&t<1-late*.75);w.classList.toggle('on',on)}
  $('ckT').textContent=hhmm(m);$('ckD').textContent=m>=1440?'+1':'';$('ckS').textContent=mood(m);
}

// --- animazione verso l'ora nuova ---
let raf=0;
function goTo(target){
  cancelAnimationFrame(raf);
  if(reduce){paint(target);return}
  const from=shown,t0=performance.now(),T=clamp(Math.abs(target-from)*6,500,2200);
  const step=now=>{const k=clamp((now-t0)/T,0,1),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;paint(from+(target-from)*e);if(k<1)raf=requestAnimationFrame(step)};
  raf=requestAnimationFrame(step);
}
let tramRaf=0;
function runTram(){
  if(reduce)return;cancelAnimationFrame(tramRaf);const t0=performance.now(),T=3200;
  const step=now=>{const k=clamp((now-t0)/T,0,1);tram.setAttribute('transform',`translate(${Math.round(-60+600*k)} 0)`);if(k<1)tramRaf=requestAnimationFrame(step)};
  tramRaf=requestAnimationFrame(step);
}

// --- il gioco chiama BK.set(punti): l'orologio va avanti (con "+1h 20m" e il tram) o si rimette a posto ---
let lastPts=null,xTimer=0;
function set(p,animate){
  p=clamp(Math.round(p)||0,0,700);if(p===lastPts)return;
  const prev=lastPts;lastPts=p;const target=toMin(p);
  if(prev===null||!animate||p<prev){cancelAnimationFrame(raf);paint(target);return}
  const x=$('ckX');x.textContent='+'+dur(target-toMin(prev));x.classList.remove('show');void x.offsetWidth;x.classList.add('show');clearTimeout(xTimer);xTimer=setTimeout(()=>x.classList.remove('show'),1800);runTram();
  goTo(target);
}
// ora di fine giornata da mostrare (classifica, fine partita, condivisione)
const at=p=>{const m=toMin(p);return hhmm(m)+(m>=1440?' (+1)':'')};
window.BK={set,toMin,hhmm,at,verdict,mood};

paint(420);lastPts=0;
})();
