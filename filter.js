/* Filtro per i nomi in classifica. Generato da tools/build_db.py: non modificare a mano. */
(function(){
const ROOTS=["asole", "bastard", "bitch", "bocin", "cazat", "caze", "cazi", "cazo", "cazon", "cazut", "coglion", "cunt", "diobestia", "dioboia", "diocan", "diomaial", "diomerda", "dioporc", "fagot", "fancul", "fascist", "froci", "frocio", "fuck", "handicapat", "hitler", "incul", "kaso", "kazo", "madonamaial", "madonaputana", "madonatroia", "merda", "merdos", "mignot", "minchi", "mongoloid", "musolini", "nazist", "negra", "negri", "negro", "pedofil", "pompin", "porcamadona", "porcodi0", "porcodio", "porn", "pusy", "putan", "rapist", "retard", "ricion", "ritardat", "sbor", "segaiol", "shit", "siegheil", "strons", "stronz", "stupr", "teron", "troia", "troie", "troio", "twat", "vafancul", "vagin", "wanker", "whore", "zocol"];
const TOKENS=["admin", "ass", "cock", "cul", "culo", "cum", "dick", "duce", "fag", "fck", "fica", "figa", "jiz", "kkk", "moderatore", "nazi", "niga", "niger", "pene", "penis", "rape", "sega", "sex", "slut", "tete"];
const ACC='àáâäãåèéêëìíîïòóôöõùúûüñç',PLAIN='aaaaaaeeeeiiiiooooouuuunc',LEET={'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','8':'b','@':'a','$':'s'};
const norm=t=>[...String(t).toLowerCase()].map(c=>{const i=ACC.indexOf(c);return i>=0?PLAIN[i]:(LEET[c]||c)}).join('');
const squeeze=s=>s.replace(/(.)\1+/g,'$1');
function isBad(t){const n=norm(t),joined=squeeze(n.replace(/[^a-z]/g,''));
  if(ROOTS.some(r=>joined.includes(r)))return true;
  const toks=n.replace(/[^a-z]+/g,' ').trim().split(' ').filter(Boolean);
  return toks.some(x=>TOKENS.includes(x)||TOKENS.includes(squeeze(x)))}
function nameProblem(t){const s=String(t).trim().replace(/\s+/g,' ');
  if(s.length<2)return 'Almeno 2 caratteri.';if(s.length>20)return 'Massimo 20 caratteri.';
  if(!/^[\p{L}\p{N} ._'-]+$/u.test(s))return 'Solo lettere, numeri, spazi e . _ \' -';
  if(isBad(s))return 'Questo nome non va bene: scegline un altro.';return null}
window.BOCC_FILTER={isBad,nameProblem,norm};
})();
