"""Genera prof.js: tutti i docenti dall'elenco ufficiale Bocconi, per la domanda "Dimmi un professore della Bocconi".

Fonti (scaricale e passale come argomenti):
  1. Core Faculty:                     https://didattica.unibocconi.eu/docenti/proff_ord_alfa.php?tit=1
  2. Research and Teaching Fellows:    https://didattica.unibocconi.eu/docenti/proff_ord_alfa.php?tit=2

Uso:
  curl -sL "https://didattica.unibocconi.eu/docenti/proff_ord_alfa.php?tit=1" -o tit1.html
  curl -sL "https://didattica.unibocconi.eu/docenti/proff_ord_alfa.php?tit=2" -o tit2.html
  python3 tools/build_prof.py tit1.html tit2.html > prof.js

Peso di partenza: 85 (Chicca) per i docenti di ruolo, 100 (30 e lode) per fellow, lecturer, ricercatori e dottorandi.
I nomi già scritti a mano in data.js restano lì con il loro peso: prof.js aggiunge solo quelli che mancano.
"""
import html, json, re, sys, unicodedata

LINK = re.compile(r'<a href="https://faculty\.unibocconi\.eu/([^/"]+)/?"[^>]*>\s*<span class="bds-link-item__title">([^<]+)</span><span class="bds-link-link__label">([^<]*)</span>')
ACC = {'A': 'à', 'E': 'è', 'I': 'ì', 'O': 'ò', 'U': 'ù'}


def norm(s):
    s = unicodedata.normalize('NFD', s.lower())
    return re.sub(r'[^a-z0-9]', '', ''.join(c for c in s if not unicodedata.combining(c)))


def cap(word):
    # CARU' -> Carù, D'AMICO -> D'Amico, RODRIGUEZ-GARCIA -> Rodriguez-Garcia
    if len(word) > 1 and word.endswith("'") and word[-2] in ACC:
        word = word[:-2] + ACC[word[-2]].upper()
    out = re.sub(r"[^\W\d_]+", lambda m: m.group(0)[0].upper() + m.group(0)[1:].lower(), word)
    return out


def split(title, slug):
    """La pagina scrive COGNOME NOMI, l'indirizzo nomicognome: trovo quante parole sono il cognome."""
    w = title.split()
    for k in range(1, len(w)):
        if norm(''.join(w[k:]) + ''.join(w[:k])) == slug.replace('-', ''):
            return w[:k], w[k:]
    return w[:1], w[1:]


def main(paths):
    seen, rows = set(), []
    for n, path in enumerate(paths):
        src = open(path, encoding='utf-8').read()
        for slug, title, label in LINK.findall(src):
            if slug in seen:
                continue
            seen.add(slug)
            sur, given = split(html.unescape(title).strip(), slug)
            sur = ' '.join(cap(x) for x in sur)
            given = [cap(x) for x in given]
            # in gioco si mostra "Nome Cognome"; il nome completo (con i secondi nomi) vale come risposta
            name = given[0] + ' ' + sur if given else sur
            first = ' '.join(given + [sur]) if len(given) > 1 else ''
            role = html.unescape(label).strip(' -').split(' - ')[0]
            w = 85 if n == 0 else 100
            rows.append([name, sur, w] + ([first] if first else []) + [role])
    rows.sort(key=lambda r: norm(r[1]) + norm(r[0]))
    body = ',\n'.join(json.dumps(r[:-1], ensure_ascii=False) for r in rows)
    print('''/* Bokkillion: tutti i docenti Bocconi, dall'elenco ufficiale (Core Faculty + Research and Teaching Fellows).
   Generato da tools/build_prof.py: non modificarlo a mano. Ogni riga: [nome, cognome, peso, nome completo se ha secondi nomi].
   Si aggiunge alla categoria "prof" di data.js, saltando chi c'è già. */
(function(){
const K=s=>String(s).toLowerCase().normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').replace(/&/g,'e').replace(/[^a-z0-9]/g,'');
const L=[
''' + body + '''
];
const c=window.BOCC_DEFAULT.cats.find(x=>x.id==='prof');if(!c)return;
const have=new Set();c.answers.forEach(a=>{have.add(a.id);have.add(K(a.n))});
L.forEach(([n,s,w,f])=>{const id=K(n);if(have.has(id)||(f&&have.has(K(f))))return;have.add(id);
  const a=[s];if(f)a.push(f);c.answers.push({n,a,w,t:[],id})});
// etichette per le domande: 'ita' = docente italiano (dal nome di battesimo, con poche eccezioni a mano), 'strane' = j, k, w, x o y nel cognome
const ITA=new Set(["Adriano", "Alberto", "Aldo", "Alessandra", "Alessandro", "Alessia", "Alessio", "Alex", "Alexia", "Alfonso", "Alfredo", "Alice", "Allegra", "Amalia", "Amanda", "Ambrogio", "Amedeo", "Amelia", "Andrea", "Angela", "Angelica", "Angelo", "Angeloantonio", "Anna", "Annalisa", "Annita", "Antonella", "Antonino", "Antonio", "Aria", "Arianna", "Armando", "Arnaldo", "Athos", "Augusto", "Aurelio", "Barbara", "Basile", "Beatrice", "Benedetta", "Bernardo", "Bianca", "Brunella", "Brunello", "Bruno", "Calogero", "Camilla", "Carla", "Carlo", "Carlotta", "Carmelo", "Carolina", "Cataldo", "Caterina", "Cecilia", "Cesare", "Chiara", "Christian", "Cinzia", "Ciro", "Clara", "Claudia", "Claudio", "Cristian", "Cristiana", "Cristiano", "Cristina", "Damiano", "Daniela", "Daniele", "Dario", "Davide", "Debora", "Deborah", "Demetrio", "Diana", "Diego", "Domenico", "Donato", "Duilio", "Edmondo", "Edoardo", "Elena", "Eleonora", "Elia", "Elisa", "Elisabetta", "Elsa", "Elvira", "Emanuela", "Emanuele", "Emilia", "Emiliano", "Emilio", "Emmanuela", "Enrico", "Erica", "Erika", "Erminio", "Ernesto", "Ettore", "Eugenio", "Fabio", "Fabrizio", "Fausta", "Fausto", "Federica", "Federico", "Ferdinando", "Fernando", "Filippo", "Fiorenzo", "Flavia", "Francesca", "Francesco", "Franco", "Fulvio", "Gabriele", "Gaetano", "Gaia", "Generoso", "Gennaro", "Gerardo", "Giacinto", "Giacomo", "Giada", "Giampaolo", "Giancarlo", "Gianfranco", "Gianluca", "Gianluigi", "Gianmarco", "Gianmaria", "Gianmario", "Gianna", "Ginevra", "Gino", "Giordana", "Giorgia", "Giorgio", "Giosuè", "Giovanna", "Giovanni", "Giuditta", "Giulia", "Giuliana", "Giuliano", "Giulio", "Giunia", "Giuseppe", "Giustino", "Grazia", "Graziano", "Graziella", "Gregorio", "Greta", "Guglielmo", "Guido", "Ida", "Ilaria", "Iolanda", "Irene", "Isabella", "Italo", "Ivana", "Jacopo", "Jessica", "Laura", "Lavinia", "Leonardo", "Leone", "Leonella", "Leopoldo", "Letizia", "Licia", "Linda", "Lisa", "Livio", "Lodovico", "Lorena", "Lorenza", "Lorenzo", "Luca", "Lucia", "Luciano", "Lucilla", "Lucrezia", "Ludovica", "Luigi", "Luisa", "Maddalena", "Magda", "Manlio", "Manuela", "Mara", "Marcellino", "Marcello", "Marco", "Margherita", "Maria", "Mariacarla", "Mariadolores", "Marianna", "Mariano", "Mariateresa", "Marina", "Mario", "Maristella", "Marta", "Martina", "Martino", "Massimiliano", "Massimo", "Matilde", "Matteo", "Mattia", "Maurizio", "Mauro", "Melissa", "Michela", "Michelangelo", "Michele", "Micol", "Miriam", "Monica", "Niccolò", "Nico", "Nicodemo", "Nicola", "Nicoletta", "Nicolino", "Nicolò", "Nino", "Noemi", "Oliviero", "Ombretta", "Oreste", "Oriana", "Paola", "Paolo", "Pasquale", "Patrizia", "Patrizio", "Pieralberto", "Piergiacomo", "Piergiuseppe", "Pierluigi", "Pierpaolo", "Pietro", "Rachele", "Raffaele", "Raffaella", "Rebecca", "Remo", "Renato", "Renzo", "Riccardo", "Rita", "Roberta", "Roberto", "Rocco", "Rodolfo", "Rosa", "Rosalba", "Rosanna", "Rossella", "Sabrina", "Salvatore", "Samanta", "Sandra", "Sandro", "Sara", "Sebastiano", "Serena", "Sergio", "Severino", "Silvia", "Silvio", "Simona", "Simone", "Simonetta", "Sofia", "Sonia", "Stefania", "Stefano", "Susanna", "Teresa", "Tito", "Tommaso", "Umberto", "Valentina", "Valentino", "Valeria", "Valerio", "Valter", "Vera", "Veronica", "Vincenzo", "Vitaliano", "Vito", "Vittoria", "Vittorio", "Viviana", "Walter", "Wladimiro"]),NOT_ITA=new Set(["Anna Arkhina", "Maria Campos Canovas", "Maria De Puig Guixè", "Maria Saraiba Russell", "Marta Gomez Martinez", "Anna Gibert Rivas", "Jessica Kim", "Jessica Smith", "Teresa Rodriguez De Las Heras Ballel", "Antonio Leon Fernandez", "Irene Kamara", "Rebecca Kirley", "Roberta Moen", "Bianca Mayuri", "Simona Demkova", "Miriam Manchin", "Marta Widz", "Daniele Myallonnier", "Arianna Jacobs", "Jessica Jacobs", "Roberto Isibor", "Luisa Opitz", "Diana Philippova"]);
c.answers.forEach(a=>{const p=a.n.split(' '),sur=p.slice(1).join(' ');a.t=(a.t||[]).filter(x=>x!=='ita'&&x!=='strane');
  if(ITA.has(p[0])&&!NOT_ITA.has(a.n))a.t.push('ita');if(/[jkwxy]/i.test(sur))a.t.push('strane')});
})();''')
    print(f'{len(rows)} docenti', file=sys.stderr)


if __name__ == '__main__':
    main(sys.argv[1:])
