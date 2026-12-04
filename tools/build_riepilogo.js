// Riscrive in RIEPILOGO.md la tabella delle categorie e l'elenco di tutte le risposte, prendendoli da data.js.
// Uso: node tools/build_riepilogo.js   (dalla cartella principale della repo). Il resto del file non lo tocca.
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
global.window = {};
require(path.join(ROOT, 'data.js'));
const D = window.BOCC_DEFAULT;
const TIER = { 10: 'Banale', 15: 'Furbetto', 30: 'Comune', 60: 'Rara', 85: 'Chicca', 100: '30 e lode' };
const cell = s => String(s).replace(/\|/g, '\\|');
// domande tolte dall'appello del giorno: stessa lista di DROP in index.html
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const dropM = html.match(/const DROP=new Set\(\[([^\]]*)\]\)/);
const DROP = new Set(dropM ? [...dropM[1].matchAll(/'([^']*)'/g)].map(m => m[1]) : []);

const cats = ['| Categoria | Risposte | Domande possibili |', '|---|---|---|'];
let nA = 0, nP = 0;
for (const c of D.cats) {
  const ps = D.prompts.filter(p => p.c === c.id && !DROP.has(p.q));
  nA += c.answers.length; nP += ps.length;
  cats.push(`| ${c.name} | ${c.answers.length} | ${ps.length} |`);
}
cats.push(`| **Totale** | **${nA}** | **${nP}** |`);

const out = [];
for (const c of D.cats) {
  out.push(`### ${c.name} (${c.answers.length} risposte)`, '', 'Domande:', '');
  for (const p of D.prompts.filter(p => p.c === c.id)) {
    const bits = [];
    if (p.r) bits.push(`regola: (${p.r})`);
    if (p.tag) bits.push(`solo etichetta \`${p.tag}\``);
    if (p.nt) bits.push(`niente etichetta ${[].concat(p.nt).map(t => '`' + t + '`').join(', ')}`);
    if (DROP.has(p.q)) bits.push('**tolta dall’appello del giorno**');
    out.push(`- ${p.q}${bits.length ? ' — ' + bits.join('; ') : ''}`);
  }
  out.push('', '| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |', '|---|---|---|---|');
  for (const a of [...c.answers].sort((x, y) => x.w - y.w)) {
    out.push(`| ${cell(a.n)} | ${a.w} · ${TIER[a.w]} | ${a.a.length ? cell(a.a.join(', ')) : '—'} | ${a.t.length ? a.t.join(', ') : '—'} |`);
  }
  for (const t of c.traps || []) out.push('', `Trappola: ${t.a.join(', ')} → «${t.m}»`);
  out.push('');
}

const file = path.join(ROOT, 'RIEPILOGO.md');
let md = fs.readFileSync(file, 'utf8');
const put = (name, body) => {
  const re = new RegExp(`(<!-- ${name}:inizio -->)[\\s\\S]*?(<!-- ${name}:fine -->)`);
  if (!re.test(md)) throw new Error('segnaposto mancante: ' + name);
  md = md.replace(re, (_, a, b) => a + '\n' + body + '\n' + b);
};
put('categorie', cats.join('\n'));
put('risposte', out.join('\n').trimEnd());
fs.writeFileSync(file, md);
console.log('ok', D.cats.length, 'categorie,', nA, 'risposte,', nP, 'domande');
