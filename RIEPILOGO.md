# Bokkillion: riepilogo del progetto

Il gioco, come funziona, come sono costruite categorie e rarità, da dove vengono i dati e cosa resta da fare.

- **Gioco**: https://bokkillion.github.io/ (GitHub Pages dal ramo `main`, cartella principale)
- **Repo**: `bokkillion/bokkillion.github.io` (organizzazione GitHub `bokkillion`), un solo ramo: `main`
- **Versione**: unione della versione di Mikel e di Giack, online dal 4 dicembre 2026 (Appello #1)

## 0. File

| File | Cosa contiene |
|---|---|
| `index.html` | Il gioco: appello del giorno, Classifica, Archivio, editor nascosto (`#editor`) |
| `data.js` | Categorie, domande, risposte, alias, etichette e pesi di partenza |
| `scene.js` | La scena pixel: cielo e skyline che cambiano con l'ora, orologio "Ora", zoom nel campus dopo ogni risposta, suoni |
| `pixel.css` | Lo stile pixel (caricato per ultimo, sopra lo stile base di `index.html`) |
| `config.js` | Collegamento a Supabase (indirizzo e chiave pubblica "publishable") |
| `filter.js` | Filtro dei soprannomi, generato da `tools/build_db.py` |
| `supabase/schema.sql` | Database: tabella `plays` e 4 funzioni, generato da `tools/build_db.py` |
| `poster/` | Poster A4 con QR: `poster.html` (sorgente), `Bokkillion-poster-A4.pdf`, `Bokkillion-QR.png` |
| `tools/` | `build_db.py` (filtro + database), `make_poster.py` (PDF del poster), `build_riepilogo.js` (tabelle di questo file), `build_sheet.py` e `tr.py` (foglio in inglese) |

## 1. Come si gioca

- **Appello del giorno**: 7 domande, 25 secondi ciascuna, una risposta scritta per domanda; "Passa" vale zero. Il #1 è il 4 dicembre 2026, uguale per tutti, si chiude a mezzanotte (ora italiana).
- **Pagina iniziale**: solo "Appello #N · data", "7 domande", "25 secondi ognuna", "Scegli la più niche che ti viene in mente." e il bottone Gioca. Se l'hai già fatto: l'ora a cui hai chiuso i libri, Rivedi, Classifica e il conto alla rovescia al prossimo appello.
- **Il punteggio è un orario**: la giornata di studio parte alle 07:00 e ogni punto ti tiene sui libri più a lungo. 0 punti = 07:00, 70 = 09:00, 210 = 14:00, 420 = 20:00, 560 = mezzanotte, 650 = 04:00, 700 = 07:00 del giorno dopo. A fine appello: "Libri chiusi alle hh:mm".
- **Dopo ogni risposta**: zoom su una finestra a caso del campus, l'orologio "Ora" avanza dal vivo, timbro con il livello e il voto, suono (si spegne dal bottone in alto). Si passa da soli alla domanda dopo.
- **Durante il gioco** non c'è il libretto con le categorie (faceva vedere in anticipo le domande dopo).
- **A fine appello**: le 7 risposte con livello e "detta da X su N giocatori", i quadratini da condividere, la classifica del giorno. Il soprannome si chiede solo qui ed è facoltativo: "Entra" o "No grazie".
- **Classifica**: oggi e ieri, solo appelli del giorno con un soprannome, una partita per dispositivo.
- **Archivio**: gli ultimi 30 appelli, rigiocabili; non contano per la classifica né per la serie.
- **Registro nel browser**: giorni di fila, appelli giocati, media e record (in orario).
- **Condivisione**: `Bokkillion #N · libri chiusi alle hh:mm`, i quadratini ⬜ 🟧 🟦 🟥 🟪 🟨 ⬛ e il link, senza svelare le risposte.
- Non ci sono partita libera né "Sfida un amico".

### Livelli

| Peso | Nome | Voto | Quadratino | Significato |
|---|---|---|---|---|
| 0 | Passata | — | ⬛ | Passata o tempo scaduto |
| 10 | Banale | 18 | ⬜ | La dicono quasi tutti |
| 15 | Furbetto | 21 | 🟧 | Giusta ma paracula (es. la schiscetta, Ferdinando Bocconi); vale sempre 15 |
| 30 | Comune | 24 | 🟦 | La dice tanta gente |
| 60 | Rara | 27 | 🟥 | La dicono in pochi |
| 85 | Chicca | 30 | 🟪 | Quasi nessuno |
| 100 | 30 e lode | 30L | 🟨 | Una su mille |

### La rarità dalle risposte vere

- Il database conta quante persone diverse (dispositivi) hanno dato ogni risposta a ogni domanda. Contano anche le partite senza soprannome.
- **Mescola con i pesi di partenza**: ogni peso vale come 6 giocatori finti (10 → 35% dei giocatori, 30 → 16%, 60 → 7%, 85 → 3%, 100 → 1%). Quota = (persone che l'hanno detta + 6 × quota del peso) / (persone che hanno risposto + 6).
- Soglie: da 25% in su Banale, da 11% Comune, da 5% Rara, da 2% Chicca, sotto 30 e lode. I Furbetti valgono sempre 15.
- Con zero giocatori valgono esattamente i pesi di partenza; più gente gioca, più contano i dati veri.
- I pesi di partenza sono stime: 10 = le prime cose che vengono in mente; 30 = note quasi a tutti ma non le prime; 60 = serve conoscere bene il campus o il proprio corso; 85 = specifiche di un solo corso o angolo; 100 = quasi nessuno le sa.

### Riconoscimento delle risposte

- Minuscole, accenti, spazi e punteggiatura non contano (`E1.01` = `e101`).
- Ogni risposta ha una lista di alias (sigle, nomi in inglese, soprannomi). Parole vuote ("di", "aula", "via", "Bocconi Students"…) ignorate.
- **Autocorrezione**: confronto "largo" (doppie, h, y/i, k/c non contano), errori di battitura (1 fino a 5 lettere, 2 fino a 11, 3 oltre), parole a metà o in ordine diverso. Un solo candidato chiaro: accettato con "Hai scritto «…»"; più candidati: bottoni "Intendevi…". I codici con numeri (aule) devono essere esatti.
- **Trappole**: risposte sbagliate ma frequenti (es. Draghi tra i bocconiani famosi) danno un messaggio e non tolgono punti.
- Se la risposta esiste ma la regola tra parentesi la esclude, lo dice.

### Come si scelgono le domande

- Il seme è la data: 7 categorie diverse, una domanda per categoria, uguale per tutti.
- Ogni domanda può chiedere un'etichetta (es. exchange "in Asia o Oceania"), escluderne una o escludere risposte precise.
- **Domande tolte** (`DROP` in `index.html`): se il seme ne pesca una, al suo posto esce una domanda di una categoria non ancora uscita, e le altre 6 restano uguali. Per ora: "Dimmi una parola o una sigla che capisce solo chi studia in Bocconi" (tolta il 4 dicembre: la capisce solo chi studia lì).

## 2. Database (Supabase)

- Progetto Supabase gratuito (Irlanda, eu-west-1). Il sito usa solo la chiave "publishable" in `config.js`; la tabella `plays` è chiusa e si usa solo attraverso 4 funzioni:
  - `submit_play`: salva una partita. Controlla il soprannome se c'è (formato e filtro parolacce), il giorno, che il punteggio sia la somma di livelli validi, le risposte, al massimo 40 partite al giorno per dispositivo e una sola partita del giorno per dispositivo.
  - `leaderboard`: classifica di un giorno (solo appello del giorno con soprannome, prime 100).
  - `my_rank`: la tua posizione.
  - `get_counts`: quante persone diverse hanno dato ogni risposta (per la rarità dal vivo).
- **Risposte non riconosciute** (tabelle `misses`, `miss_review`, `admin_codes`, anche loro chiuse):
  - `log_miss`: il gioco manda ogni risposta che non riconosce (testo, categoria, domanda, giorno, lingua). Una volta per dispositivo, domanda e risposta; al massimo 100 al giorno per dispositivo.
  - `list_misses` e `review_miss`: le usa l'editor (`#editor` → "Non riconosciute: tutti i giocatori") e funzionano solo con un codice admin. Raggruppa per categoria e risposta, con quante persone l'hanno scritta; "Valida come…" la segna valida con un peso e la aggiunge alle risposte del browser, ✕ la scarta, "Annulla" la rimette da decidere. "Copia le valide" dà l'elenco da mettere in `data.js`.
  - **Codice admin**: si crea una volta nel SQL Editor con `insert into public.admin_codes(code) values ('...');` (almeno 12 caratteri). Non va scritto nella repo. Per cambiarlo: `delete from public.admin_codes;` e un nuovo insert.
- **Soprannome**: 2-20 caratteri, lettere, numeri, spazi e `. _ ' -`. Il filtro blocca parolacce, insulti, bestemmie, termini razzisti, omofobi o nazisti, anche scritti con numeri o simboli. Gira sia nel browser (`filter.js`) sia nel database (`bocc_is_bad`).
- Niente email né account: le partite sono legate a un codice casuale del browser.

### Moderazione

- **Togliere qualcuno dalla classifica**: nel SQL Editor di Supabase `update public.plays set hidden = true where name = 'Nome';` (o Table Editor → `plays` → `hidden` = true). Le righe nascoste spariscono anche dalla rarità.
- C'è anche una lista nel gioco (`HIDE` in `index.html`) che nasconde un nome lato sito; serve solo finché la riga non è nascosta nel database.
- **Aggiungere parole vietate**: modifica le liste in `tools/build_db.py`, esegui `python3 tools/build_db.py`, fai push (aggiorna `filter.js`) e rilancia `supabase/schema.sql` nel SQL Editor: non cancella dati.

### Limiti da sapere

- Il punteggio è calcolato nel browser: il database controlla che sia coerente, ma uno script può inviarne uno falso. Si rimedia nascondendo la riga.
- Chi cancella i dati del browser ottiene un nuovo codice e può rifare l'appello.
- Supabase gratuito va in pausa dopo circa una settimana senza richieste; si riattiva dalla dashboard.

## 3. Poster

- `poster/Bokkillion-poster-A4.pdf`: A4 nello stile pixel del gioco (cielo, skyline, orologio 07:00), "7 domande · 25 secondi", QR, "Inquadra e gioca", "Scegli la più niche che ti viene in mente.", indirizzo e nota "gioco non ufficiale".
- Si modifica `poster/poster.html` e si rifà il PDF con `python3 tools/make_poster.py` (serve Google Chrome).
- Prima di appenderlo in biblioteca conviene chiedere il permesso.

## 4. Le categorie

<!-- categorie:inizio -->
| Categoria | Risposte | Domande possibili |
|---|---|---|
| Corsi triennali | 17 | 3 |
| Dove mangiare | 55 | 5 |
| Aule | 140 | 4 |
| Esami | 47 | 5 |
| Dove studiare | 24 | 2 |
| Residenze ed edifici | 20 | 2 |
| Sigle e gergo | 20 | 0 |
| Associazioni | 123 | 2 |
| Aperitivo e serate | 44 | 2 |
| Modelli e teoremi | 70 | 5 |
| Aziende per lo stage | 103 | 4 |
| Lauree magistrali | 20 | 2 |
| Exchange | 163 | 4 |
| Bocconiani famosi | 55 | 4 |
| Sport | 23 | 2 |
| Eventi Bocconi | 14 | 1 |
| Professori | 45 | 3 |
| Muro delle donazioni | 24 | 1 |
| Macchinetta | 61 | 3 |
| Tipi di internship | 72 | 4 |
| Lingue | 34 | 3 |
| Formule di Excel | 77 | 4 |
| Software e linguaggi | 44 | 4 |
| App e siti | 38 | 2 |
| Come arrivare in Bocconi | 36 | 4 |
| Schiscetta | 44 | 2 |
| Supermercati | 8 | 1 |
| Cose da portare all’esame | 31 | 2 |
| **Totale** | **1452** | **80** |
<!-- categorie:fine -->

Le domande tolte (sezione 1) non sono contate. "Sigle e gergo" resta nei dati ma oggi non ha domande attive.

## 5. Tutte le risposte, categoria per categoria

Generato da `data.js` con `node tools/build_riepilogo.js`: non modificarlo a mano.

<!-- risposte:inizio -->
### Corsi triennali (17 risposte)

Domande:

- Dimmi un corso di laurea triennale della Bocconi
- Dimmi un corso triennale della Bocconi — regola: (non CLEAM, BIEM o BIEF)
- Dimmi un corso triennale insegnato in inglese — regola: (sigla o nome, vale tutto); solo etichetta `en`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| CLEAM | 10 · Banale | CLEAM – Economia aziendale e management, cleam, economia aziendale e management, economia aziendale | it |
| BIEM | 10 · Banale | BIEM – International Economics and Management, biem, international economics and management | en |
| BIEF | 10 · Banale | BIEF – International Economics and Finance, bief, international economics and finance | en |
| BEMACS | 30 · Comune | BEMACS – Economics, Management and Computer Science, bemacs, economics management and computer science | en |
| CLEACC | 30 · Comune | CLEACC – Arte, Cultura e Comunicazione, cleacc, economics and management for arts culture and communication, economia e management per arte cultura e comunicazione, arte cultura e comunicazione | it, en |
| Management | 30 · Comune | management, bsc in management | en |
| Finance | 30 · Comune | finance, bsc in finance | en |
| BESS | 60 · Rara | BESS – Economic and Social Sciences, bess, economic and social sciences | en |
| BIG | 60 · Rara | BIG – International Politics and Government, big, ipg, international politics and government, politics and government | en |
| BAI | 60 · Rara | BAI – Mathematical and Computing Sciences for AI, bai, mathematical and computing sciences for artificial intelligence, mathematical and computing sciences for ai, artificial intelligence, ai | en |
| Economics | 60 · Rara | economics, bsc in economics | en |
| Management and Computer Science | 60 · Rara | BSc in Management and Computer Science, management and computer science | en |
| Arts and Cultures | 85 · Chicca | BSc in Management for the Arts and Cultures, management for the arts and cultures, arts and cultures | en |
| WBB | 85 · Chicca | WBB – World Bachelor in Business, wbb, world bachelor in business, world bachelor | en |
| Global Law | 85 · Chicca | global law, bgl, bachelor in global law | en |
| CLEF | 85 · Chicca | CLEF – Economia e finanza, clef, economia e finanza | it |
| Double Degree HEC | 100 · 30 e lode | Double Degree HEC-Bocconi (Data, Society and Organisations), hec, hec bocconi, double degree hec, data society and organisations, double degree | en |

Trappola: giurisprudenza, legge, law → «Giurisprudenza è a ciclo unico: 5 anni, non vale come triennale.»

Trappola: emit, acme, ess, msc, magistrale, im, mm, afc, dsba → «Quella è una magistrale: qui si gioca solo in triennale.»

### Dove mangiare (55 risposte)

Domande:

- Dimmi un posto dove mangiare in Bocconi — regola: (dentro il campus o lì attorno)
- Dimmi un posto dove mangiare vicino alla Bocconi — regola: (fuori dal campus); solo etichetta `fuori`
- Dimmi dove fare colazione prima di lezione — solo etichetta `colazione`
- Dimmi una pizza vicino alla Bocconi — solo etichetta `pizza`
- Dimmi una mensa o un bar del campus — solo etichetta `mensa`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Mensa Pellegrini | 10 · Banale | Mensa di via Bocconi 12 (Pellegrini), mensa, mensa bocconi, bocconi 12, pellegrini, self service, mensa pellegrini, mensa via bocconi, mensa bocconi 12, mensa di via bocconi, mensa pelegrini | campus, mensa |
| Bar Sarfatti | 10 · Banale | Bar di Sarfatti 25, bar sarfatti, sarfatti 25, bar sarfatti 25, compass, bar compass, bar del sarfatti, paninoteca sarfatti, bar sotto, sarfatti, bar sarfati, bar di sarfatti | campus, colazione, mensa |
| Schiscetta nell’area self-catering (Bocconi 12, piano -1) | 15 · Furbetto | schiscetta, self catering, area self catering, pranzo al sacco, baracchino | campus |
| GUD | 30 · Comune | gud, bar gud, gud roentgen, gud bocconi, good, gudd | campus, colazione, mensa |
| Green Mill | 30 · Comune | green mill, greenmill | fuori, colazione |
| Bocconi Giusti | 30 · Comune | bocconi giusti, giusti | fuori, pizza |
| Mensa Sarfatti | 30 · Comune | mensa leoni, mensa sotto i leoni, mensa sotto leoni, sotto i leoni, leoni, mensa sarfatti 25, mensa di sarfatti, mensa sarfati | campus, mensa |
| Bar Bocconi 12 | 30 · Comune | bar pellegrini, bar della mensa, bar mensa, bar via bocconi | campus, mensa, colazione |
| Miscusi | 30 · Comune | — | fuori |
| Positano Street | 30 · Comune | positano, pizzeria positano, positano pizza | fuori, pizza |
| Italia 1 | 60 · Rara | italia 1, italia uno, pizzeria italia, pizzeria italia 1 | fuori, pizza |
| La Centrale | 60 · Rara | La Centrale (Castelbarco 27), la centrale, centrale, castelbarco | campus, colazione, fuori |
| Amici Miei | 60 · Rara | Trattoria Amici Miei, amici miei | fuori |
| Il Fortino | 60 · Rara | fortino, il fortino | fuori, colazione |
| Meatcrew | 60 · Rara | meatcrew, meat crew | fuori |
| Misushi | 60 · Rara | misushi, mi sushi | fuori |
| Pizza AM | 60 · Rara | pizza am, pizzaam | fuori, pizza |
| Gattullo | 60 · Rara | pasticceria gattullo | fuori, colazione |
| Mo.Sto | 60 · Rara | mosto, mo sto, mo.sto bistrot | fuori, colazione |
| Fahrad | 60 · Rara | farhad, fahrad pizza, farad, fahad | fuori, pizza |
| Ham Holy Burger | 60 · Rara | ham, ham holy | fuori |
| Bun | 60 · Rara | bun burgers, bun burger | fuori |
| Barbruto | 60 · Rara | — | fuori |
| Panini Durini | 60 · Rara | durini | fuori |
| Poke House | 60 · Rara | poke, poke house parco | fuori |
| Bar SDA | 85 · Chicca | Caffè Letterario (SDA), caffe letterario, letterario, sda, bar della sda, bar sarfatti 10, caffe sda | campus, colazione, mensa |
| Baobing | 85 · Chicca | baobing, bao bing, delicious baobing | fuori |
| Taxi Blues | 85 · Chicca | taxi blues | fuori |
| Momondo | 85 · Chicca | momondo | fuori, pizza |
| Giodocet | 85 · Chicca | giodocet | fuori, colazione |
| Mensa Rettoria | 85 · Chicca | rettoria, cucina rettoria, mensa della rettoria, mensa san ferdinando, san ferdinando | campus, mensa |
| Acai Sisters | 85 · Chicca | acai, acai sister | fuori, colazione |
| Margellina | 85 · Chicca | margellina bakery | fuori, colazione |
| Macha Café | 85 · Chicca | macha, macha cafe | fuori, colazione |
| Oca Giuliva | 85 · Chicca | pizzeria oca giuliva, osteria oca giuliva | fuori, pizza |
| Tegamino’s | 85 · Chicca | tegamino, tegaminos | fuori, pizza |
| Casa Festa | 85 · Chicca | pizzeria alcolica | fuori, pizza |
| Quei Due | 85 · Chicca | pizzeria quei due | fuori, pizza |
| Al Mercato | 85 · Chicca | al mercato noodle bar, noodle bar | fuori |
| Bones | 85 · Chicca | bones pub, bones public house | fuori |
| Virgin Active Café | 85 · Chicca | virgin, virgin active, bar sport center, bar dello sport center, cafe del campo sportivo | campus, mensa |
| Chiosco del parco | 85 · Chicca | chiosco, chioschetto, chiosco ravizza, chiosco beethoven, chiosco algida | fuori, colazione |
| Amygdala | 100 · 30 e lode | amygdala cafe | fuori, colazione |
| Antica Pizzeria Fiorentina | 100 · 30 e lode | pizzeria fiorentina, fiorentina | fuori, pizza |
| Dersett | 100 · 30 e lode | — | fuori |
| Meat Art | 100 · 30 e lode | meatart | fuori |
| J’s Hiro | 100 · 30 e lode | js hiro, hiro | fuori |
| Bommarè | 100 · 30 e lode | bommare | fuori |
| Sapori Solari | 100 · 30 e lode | bisteccheria | fuori |
| MediTéra | 100 · 30 e lode | meditera | fuori |
| Montesoprano | 100 · 30 e lode | — | fuori |
| Los Cebollines | 100 · 30 e lode | cebollines | fuori |
| Shalimar | 100 · 30 e lode | — | fuori |
| Trattoria del Pescatore | 100 · 30 e lode | pescatore | fuori |
| Paninoteca al 19 | 100 · 30 e lode | al 19 | fuori |

Trappola: casa, a casa, mamma, da mamma → «Bel tentativo, ma deve essere in Bocconi o lì attorno.»

### Aule (140 risposte)

Domande:

- Dimmi il nome di un’aula della Bocconi
- Dimmi un’aula della Bocconi — regola: (del Velodromo); solo etichetta `velodromo`
- Dimmi un’aula della Bocconi — regola: (con un nome, non un numero o una sigla); solo etichetta `nome`
- Dimmi un’aula della Bocconi — regola: (di via Sarfatti 25); solo etichetta `sarfatti`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Aula Magna | 10 · Banale | magna, aula magna roentgen | nome, roentgen |
| Aula 1 | 30 · Comune | 1 | sarfatti, numero |
| Aula 2 | 30 · Comune | 2 | sarfatti, numero |
| Aula 3 | 30 · Comune | 3 | sarfatti, numero |
| Aula 4 | 30 · Comune | 4 | sarfatti, numero |
| Aula 5 | 30 · Comune | 5 | sarfatti, numero |
| Aula 11 | 30 · Comune | 11 | sarfatti, numero |
| Aula 12 | 30 · Comune | 12 | sarfatti, numero |
| Aula 13 | 30 · Comune | 13 | sarfatti, numero |
| Aula 14 | 30 · Comune | 14 | sarfatti, numero |
| Aula 15 | 30 · Comune | 15 | sarfatti, numero |
| Aula 16 | 30 · Comune | 16 | sarfatti, numero |
| Aula 101 | 30 · Comune | 101 | sarfatti, numero |
| Aula 21 | 30 · Comune | 21 | sarfatti, numero |
| Aula 22 | 30 · Comune | 22 | sarfatti, numero |
| Aula 23 | 30 · Comune | 23 | sarfatti, numero |
| Aula 24 | 30 · Comune | 24 | sarfatti, numero |
| Aula 25 | 30 · Comune | 25 | sarfatti, numero |
| Aula 26 | 30 · Comune | 26 | sarfatti, numero |
| Aula 201 | 30 · Comune | 201 | sarfatti, numero |
| Aula 202 | 30 · Comune | 202 | sarfatti, numero |
| Aula 203 | 30 · Comune | 203 | sarfatti, numero |
| Aula 204 | 30 · Comune | 204 | sarfatti, numero |
| Aula 205 | 30 · Comune | 205 | sarfatti, numero |
| Aula 31 | 30 · Comune | 31 | sarfatti, numero |
| Aula 32 | 30 · Comune | 32 | sarfatti, numero |
| Aula 33 | 30 · Comune | 33 | sarfatti, numero |
| Aula 34 | 30 · Comune | 34 | sarfatti, numero |
| Aula 35 | 30 · Comune | 35 | sarfatti, numero |
| Aula 36 | 30 · Comune | 36 | sarfatti, numero |
| Aula 301 | 30 · Comune | 301 | sarfatti, numero |
| Aula 302 | 30 · Comune | 302 | sarfatti, numero |
| Aula 41 | 30 · Comune | 41 | sarfatti, numero |
| Aula 42 | 30 · Comune | 42 | sarfatti, numero |
| Aula 43 | 30 · Comune | 43 | sarfatti, numero |
| Aula 44 | 30 · Comune | 44 | sarfatti, numero |
| Aula N01 | 30 · Comune | N01 | velodromo, numero |
| Aula N02 | 30 · Comune | N02 | velodromo, numero |
| Aula N03 | 30 · Comune | N03 | velodromo, numero |
| Aula N04 | 30 · Comune | N04 | velodromo, numero |
| Aula N05 | 30 · Comune | N05 | velodromo, numero |
| Aula N06 | 30 · Comune | N06 | velodromo, numero |
| Aula N07 | 30 · Comune | N07 | velodromo, numero |
| Aula N08 | 30 · Comune | N08 | velodromo, numero |
| Aula N10 | 30 · Comune | N10 | velodromo, numero |
| Aula N11 | 30 · Comune | N11 | velodromo, numero |
| Aula N12 | 30 · Comune | N12 | velodromo, numero |
| Aula N13 | 30 · Comune | N13 | velodromo, numero |
| Aula N14 | 30 · Comune | N14 | velodromo, numero |
| Aula N15 | 30 · Comune | N15 | velodromo, numero |
| Aula N16 | 30 · Comune | N16 | velodromo, numero |
| Aula N17 | 30 · Comune | N17 | velodromo, numero |
| Aula N18 | 30 · Comune | N18 | velodromo, numero |
| Aula N19 | 30 · Comune | N19 | velodromo, numero |
| Aula N20 | 30 · Comune | N20 | velodromo, numero |
| Aula N21 | 30 · Comune | N21 | velodromo, numero |
| Aula N22 | 30 · Comune | N22 | velodromo, numero |
| Aula N23 | 30 · Comune | N23 | velodromo, numero |
| Aula N24 | 30 · Comune | N24 | velodromo, numero |
| Aula N25 | 30 · Comune | N25 | velodromo, numero |
| Aula N26 | 30 · Comune | N26 | velodromo, numero |
| Aula N27 | 30 · Comune | N27 | velodromo, numero |
| Aula N28 | 30 · Comune | N28 | velodromo, numero |
| Aula N29 | 30 · Comune | N29 | velodromo, numero |
| Aula N30 | 30 · Comune | N30 | velodromo, numero |
| Aula N31 | 30 · Comune | N31 | velodromo, numero |
| Aula N32 | 30 · Comune | N32 | velodromo, numero |
| Aula N33 | 30 · Comune | N33 | velodromo, numero |
| Aula N34 | 30 · Comune | N34 | velodromo, numero |
| Aula N35 | 30 · Comune | N35 | velodromo, numero |
| Aula N36 | 30 · Comune | N36 | velodromo, numero |
| Aula N37 | 30 · Comune | N37 | velodromo, numero |
| Aula 4a | 60 · Rara | 4a | sarfatti, numero |
| Aula 4b | 60 · Rara | 4b | sarfatti, numero |
| Aula 4c | 60 · Rara | 4c | sarfatti, numero |
| Aula A | 60 · Rara | A | sarfatti, lettera |
| Aula B | 60 · Rara | B | sarfatti, lettera |
| Aula C | 60 · Rara | C | sarfatti, lettera |
| Aula D | 60 · Rara | D | sarfatti, lettera |
| Aula E | 60 · Rara | E | sarfatti, lettera |
| Aula F | 60 · Rara | F | sarfatti, lettera |
| Aula Manfredini | 60 · Rara | Manfredini | nome, sarfatti |
| Aula Zappa | 60 · Rara | Zappa | nome, sarfatti |
| Aula AS01 | 60 · Rara | AS01 | roentgen |
| Aula AS03 | 60 · Rara | AS03 | roentgen |
| Aula N38 | 85 · Chicca | N38 | velodromo, numero |
| Aula N39 | 85 · Chicca | N39 | velodromo, numero |
| Aula Notari | 85 · Chicca | Notari | nome, sarfatti |
| Aula Perego | 85 · Chicca | Perego | nome, sarfatti |
| Aula Franceschi | 85 · Chicca | Franceschi | nome, sarfatti |
| Aula U02 | 85 · Chicca | U02 | sarfatti |
| Aula U03 | 85 · Chicca | U03 | sarfatti |
| Aula Info U01 | 85 · Chicca | u01, info u01 | sarfatti |
| Aula Deutsche Bank (AS02) | 85 · Chicca | as02, deutsche bank | nome, roentgen |
| Aula Info AS04 | 85 · Chicca | as04, info as04 | roentgen |
| Aula Info AS05 | 85 · Chicca | as05, info as05 | roentgen |
| Financial Market Data Room | 85 · Chicca | fmdr, data room, financial market data room | nome |
| Auditorium Grande | 85 · Chicca | grande | nome |
| Auditorium Ferrero | 85 · Chicca | ferrero | nome |
| Aula Foglia | 100 · 30 e lode | foglia, antonio foglia | nome, velodromo |
| Lab 1 (Gobbi 5) | 100 · 30 e lode | lab 1, lab1, laboratorio 1 | — |
| Lab 2 (Gobbi 5) | 100 · 30 e lode | lab 2, lab2, laboratorio 2 | — |
| Aula E1.01 | 100 · 30 e lode | E1.01 | sarfatti10 |
| Aula E1.02 | 100 · 30 e lode | E1.02 | sarfatti10 |
| Aula E1.03 | 100 · 30 e lode | E1.03 | sarfatti10 |
| Aula E1.04 | 100 · 30 e lode | E1.04 | sarfatti10 |
| Aula E1.05 | 100 · 30 e lode | E1.05 | sarfatti10 |
| Aula E1.06 | 100 · 30 e lode | E1.06 | sarfatti10 |
| Aula E1.07 | 100 · 30 e lode | E1.07 | sarfatti10 |
| Aula E1.08 | 100 · 30 e lode | E1.08 | sarfatti10 |
| Aula E2.01 | 100 · 30 e lode | E2.01 | sarfatti10 |
| Aula E2.02 | 100 · 30 e lode | E2.02 | sarfatti10 |
| Aula E2.03 | 100 · 30 e lode | E2.03 | sarfatti10 |
| Aula E2.04 | 100 · 30 e lode | E2.04 | sarfatti10 |
| Aula E2.05 | 100 · 30 e lode | E2.05 | sarfatti10 |
| Aula E2.06 | 100 · 30 e lode | E2.06 | sarfatti10 |
| Aula E2.07 | 100 · 30 e lode | E2.07 | sarfatti10 |
| Aula E2.08 | 100 · 30 e lode | E2.08 | sarfatti10 |
| Aula E3.01 | 100 · 30 e lode | E3.01 | sarfatti10 |
| Aula E3.02 | 100 · 30 e lode | E3.02 | sarfatti10 |
| Aula E3.03 | 100 · 30 e lode | E3.03 | sarfatti10 |
| Aula E3.04 | 100 · 30 e lode | E3.04 | sarfatti10 |
| Aula E3.05 | 100 · 30 e lode | E3.05 | sarfatti10 |
| Aula E3.06 | 100 · 30 e lode | E3.06 | sarfatti10 |
| Aula M0.02 | 100 · 30 e lode | M0.02 | sarfatti10 |
| Aula M0.03 | 100 · 30 e lode | M0.03 | sarfatti10 |
| Aula M0.04 | 100 · 30 e lode | M0.04 | sarfatti10 |
| Aula M0.05 | 100 · 30 e lode | M0.05 | sarfatti10 |
| Aula M0.06 | 100 · 30 e lode | M0.06 | sarfatti10 |
| Aula M1.01 | 100 · 30 e lode | M1.01 | sarfatti10 |
| Aula M1.02 | 100 · 30 e lode | M1.02 | sarfatti10 |
| Aula M1.03 | 100 · 30 e lode | M1.03 | sarfatti10 |
| Aula M1.04 | 100 · 30 e lode | M1.04 | sarfatti10 |
| Aula M1.05 | 100 · 30 e lode | M1.05 | sarfatti10 |
| Aula M1.06 | 100 · 30 e lode | M1.06 | sarfatti10 |
| Aula M2.02 | 100 · 30 e lode | M2.02 | sarfatti10 |
| Aula M2.03 | 100 · 30 e lode | M2.03 | sarfatti10 |
| Aula M2.04 | 100 · 30 e lode | M2.04 | sarfatti10 |
| Aula M2.05 | 100 · 30 e lode | M2.05 | sarfatti10 |
| Aula M2.06 | 100 · 30 e lode | M2.06 | sarfatti10 |

Trappola: biblioteca, library → «La biblioteca non è un’aula. Tienila per “dove studiare”.»

### Esami (47 risposte)

Domande:

- Dimmi un esame della triennale in Bocconi
- Dimmi un esame della triennale — regola: (niente Matematica, Micro, Macro o Statistica)
- Dimmi un esame di diritto della triennale — solo etichetta `law`
- Dimmi un seminario della triennale — solo etichetta `seminar`
- Dimmi un esame quantitativo della triennale — regola: (numeri, codice o formule); solo etichetta `quant`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Matematica | 10 · Banale | Matematica – Modulo 1 (Generale), matematica, mate, matematica generale, matematica 1, mathematics, maths, math, matematica modulo 1, matematica generale e finanziaria | quant |
| Micro | 10 · Banale | Microeconomia, micro, microeconomics, economia modulo 1, economics module 1 | eco |
| Macro | 10 · Banale | Macroeconomia, macro, macroeconomics, economia modulo 2, economics module 2 | eco |
| Statistica | 10 · Banale | statistics, stat, stats | quant |
| Economia aziendale | 10 · Banale | Economia aziendale e gestione delle imprese, economia aziendale, gestione delle imprese, management, fundamentals of management, principles of management, eag | — |
| Bilancio | 10 · Banale | Bilancio (Financial Accounting), bilancio, financial accounting, accounting, contabilita, ragioneria | — |
| Matematica 2 | 30 · Comune | Matematica – Modulo 2 (Applicata), matematica applicata, matematica 2, mate 2, applied mathematics, matematica modulo 2 | quant |
| Privato | 30 · Comune | Diritto privato, private law, privato, diritto modulo 1, private and business law | law |
| Pubblico | 30 · Comune | Diritto pubblico, public law, pubblico, diritto modulo 2 | law |
| Commerciale | 30 · Comune | Diritto commerciale, commerciale, business law | law |
| Computer Science | 30 · Comune | informatica, cs, coding, programmazione | quant |
| Sistema finanziario | 30 · Comune | Sistema finanziario (Financial Markets and Institutions), sistema finanziario, financial markets and institutions, fmi, financial markets | — |
| Finanza aziendale | 30 · Comune | corporate finance, finanza | — |
| Marketing | 30 · Comune | — | — |
| Lingua | 30 · Comune | Lingua straniera, inglese, english, business english, lingua inglese, francese, spagnolo, tedesco, cinese, portoghese, russo, arabo, seconda lingua | — |
| Legal System | 60 · Rara | Introduction to the Legal System, legal system, intro to the legal system | law |
| Storia economica | 60 · Rara | economic history, storia | — |
| Scienza delle finanze | 60 · Rara | public economics, sdf | eco |
| Econometria | 60 · Rara | econometrics | quant |
| Critical Thinking | 60 · Rara | Seminario di Critical Thinking, critical thinking, critical thinking seminar | seminar |
| Business Ethics | 60 · Rara | Seminari di Business Ethics, business ethics, etica, business ethics e responsabilita sociale, seminario di business ethics | seminar |
| Leadership | 60 · Rara | Seminario di Leadership e competenze manageriali, leadership, leadership and managerial skills, competenze manageriali, leadership seminar, seminario di leadership | seminar |
| Machine Learning | 60 · Rara | ml | quant |
| Programming | 60 · Rara | Computer Programming | quant |
| Analisi | 60 · Rara | Mathematical Analysis, analisi, analisi matematica, analisi 1, calculus | quant |
| Probabilità | 60 · Rara | Probability, probabilita, calcolo delle probabilita | quant |
| Estetica | 85 · Chicca | Estetica (Philosophy of Art), estetica, philosophy of art | — |
| Political Science | 85 · Chicca | Political Science and Comparative Politics, political science, comparative politics, scienza politica | — |
| Policy Evaluation | 85 · Chicca | — | — |
| Logic and Methodology | 85 · Chicca | Logic and Methodology of Social Sciences, logic and methodology | — |
| Strategic Decision Making | 85 · Chicca | Strategic Decision Making and Markets, strategic decision making | eco |
| Quantitative Methods | 85 · Chicca | Quantitative Methods for Social Sciences, quantitative methods | quant |
| Economic Policy | 85 · Chicca | Macroeconomics and Economic Policy | eco |
| Foundations of Economics | 85 · Chicca | Foundations of Economic Sciences | eco |
| Algebra | 85 · Chicca | Algebra and Geometry, algebra e geometria, algebra, linear algebra | quant |
| Metodo, critica e ricerca | 100 · 30 e lode | Metodo, critica e ricerca nelle discipline artistiche, metodo critica e ricerca, method and research in arts | — |
| Mind and Society | 100 · 30 e lode | intro to cognitive sciences, cognitive sciences | — |
| Incentives Design | 100 · 30 e lode | Incentives Design and Policy, incentives design | eco |
| Fisica | 100 · 30 e lode | Foundations of Physics, fisica, physics | quant |
| Digital Ethics | 100 · 30 e lode | Digital Ethics Seminar, digital ethics | seminar |
| Behavioural Skills | 100 · 30 e lode | Behavioural Skills Seminar, behavioral skills seminar, behavioural skills, behavioral skills | seminar |
| Tech Innovation | 100 · 30 e lode | Technological Innovation Seminars, technological innovation seminar, tech innovation seminar, technological innovation | seminar |
| AI Lab | 100 · 30 e lode | — | quant |
| IT Law | 100 · 30 e lode | Fundamentals of IT Law, fundamentals of information technology law, it law, information technology law | law |
| Jurisprudence | 100 · 30 e lode | General Jurisprudence, jurisprudence | law |
| Constitutional Law | 100 · 30 e lode | Transnational Constitutional Law | law |
| Historical Foundations of Law | 100 · 30 e lode | historical foundations | law |

Trappola: tesi, prova finale, thesis → «La tesi non è un esame (purtroppo o per fortuna).»

### Dove studiare (24 risposte)

Domande:

- Dimmi un posto dove studiare in Bocconi
- Dimmi un posto dove studiare in Bocconi — regola: (non la biblioteca)

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Biblioteca | 10 · Banale | Biblioteca (via Gobbi 5), biblioteca, library, biblio, gobbi 5, sala lettura, bibblioteca, bibloteca, la biblio | — |
| Aula libera | 15 · Furbetto | Un’aula vuota, aula vuota, aula libera, aule libere, aula, aule vuote, un aula libera, aula a caso | — |
| Aule studio Sarfatti | 30 · Comune | Aule studio di Sarfatti 25, aule studio sarfatti, aula studio sarfatti, sarfatti 25, aule studio, aula studio, aule studio di sarfatti, sarfatti, aule sarfatti, aulette sarfatti, aule studio sarfati | — |
| Velodromo | 30 · Comune | Velodromo (Leonardo Del Vecchio Building), velodromo, leonardo del vecchio, del vecchio, sraffa 13, piazza sraffa, velo, velodrome, aule studio velodromo | — |
| Gobbi 1 | 60 · Rara | Aule studio di via Gobbi 1 (aperte fino alle 2), gobbi 1, aule studio gobbi 1, aula studio gobbi, aula studio notturna, gobbi uno | — |
| Parco Ravizza | 60 · Rara | ravizza, parco, parco bocconi ravizza | — |
| Campus SANAA | 60 · Rara | Parco del nuovo campus (SANAA), parco bocconi, nuovo campus, campus sanaa, sanaa, parco del campus, campus nuovo, sana, sanna, sannaa, campus sana, campus sanna, sanaa campus, new campus, viale toscana, edificio sanaa, sanaa building | — |
| Residenza | 60 · Rara | In residenza, residenza, camera, residenza bocconi, dubini, spadolini, castiglioni, isonzo, javotte, bligny, in camera, stanza, aula studio residenza, aule studio residenza | — |
| Cubi Sarfatti | 60 · Rara | cubi, cubo, cubi di sarfatti, cubi sarfati, i cubi, cubicoli, pod, pods, box sarfatti, cubetti | — |
| Rettoria | 60 · Rara | rettoria san ferdinando, san ferdinando, chiesa, aula studio rettoria, aule studio rettoria | — |
| Phone booth | 85 · Chicca | Phone booth della biblioteca, phone booth, booth, phone booths, cabine | — |
| Sale gruppi | 85 · Chicca | Sale per lavori di gruppo, sala lavori di gruppo, sale lavori di gruppo, group room, group work room, sala gruppi, group study room | — |
| Roentgen | 85 · Chicca | Atrio del Roentgen (Grafton), roentgen, rontgen, grafton, grafton building, rongten, roengten, atrio roentgen | — |
| Sarfatti 10 | 85 · Chicca | Masters building (Sarfatti 10), sarfatti 10, masters building, sda, building executive | — |
| Green Mill | 85 · Chicca | green mill, greenmill, green mil | — |
| Aula studio Bligny | 85 · Chicca | residenza bligny, aula studio residenza bligny, aule studio bligny | — |
| Aula studio Isonzo | 85 · Chicca | residenza isonzo, aula studio residenza isonzo, aule studio isonzo | — |
| Aula studio Castiglioni | 85 · Chicca | residenza castiglioni, aula studio residenza castiglioni, aule studio castiglioni | — |
| Aula studio Dubini | 85 · Chicca | residenza dubini, aula studio residenza dubini, aule studio dubini | — |
| Aula studio Spadolini | 85 · Chicca | residenza spadolini, aula studio residenza spadolini, aule studio spadolini | — |
| Aula studio Residenza Bocconi | 85 · Chicca | aula studio residenza bocconi | — |
| Aula studio Javotte | 100 · 30 e lode | residenza javotte, aula studio residenza javotte, aule studio javotte | — |
| Aula studio Villaggio Olimpico | 100 · 30 e lode | villaggio olimpico, residenza villaggio olimpico, aula studio residenza villaggio olimpico, aule studio villaggio olimpico | — |
| Aula studio Aparto | 100 · 30 e lode | aparto, residenza aparto, aula studio residenza aparto, aule studio aparto | — |

Trappola: casa, a casa, letto, sport center, bocconi sport center, palestra → «Lì non si studia, dai. Riprova.»

### Residenze ed edifici (20 risposte)

Domande:

- Dimmi una residenza Bocconi — solo etichetta `res`
- Dimmi un edificio del campus Bocconi — solo etichetta `edif`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Residenza Bocconi | 10 · Banale | Residenza Bocconi (via Bocconi 12), residenza bocconi, bocconi | res |
| Velodromo | 10 · Banale | Velodromo (Leonardo Del Vecchio Building), velodromo, velo, leonardo del vecchio, sraffa 13 | edif |
| Sarfatti 25 | 10 · Banale | sarfatti, via sarfatti, sarfatti 25, edificio storico | edif |
| Bligny | 30 · Comune | Residenza Bligny, bligny | res |
| Isonzo | 30 · Comune | Residenza Isonzo, isonzo | res |
| Castiglioni | 30 · Comune | Residenza Castiglioni, castiglioni | res |
| Roentgen | 30 · Comune | Roentgen (Grafton Building), roentgen, rontgen, grafton, via roentgen | edif |
| Biblioteca | 30 · Comune | Biblioteca (Gobbi 5), biblioteca, library, gobbi 5 | edif |
| Campus SANAA | 30 · Comune | Nuovo campus SANAA (viale Toscana), sanaa, nuovo campus, campus sanaa, viale toscana, viale toscana 30 | edif |
| Dubini | 60 · Rara | Residenza Dubini, dubini | res |
| Spadolini | 60 · Rara | Residenza Spadolini, spadolini | res |
| Sarfatti 10 | 60 · Rara | Sarfatti 10 (Master e Executive building), sarfatti 10, masters building, building executive, sda | edif |
| Sport Center | 60 · Rara | Bocconi Sport Center, sport center, piscina, palestra | edif |
| Javotte | 85 · Chicca | Residenza Javotte, javotte | res |
| Villaggio Olimpico | 85 · Chicca | villaggio olimpico, olympic village, villaggio | res |
| Gobbi 1 | 85 · Chicca | via gobbi 1 | edif |
| Sraffa 11 | 85 · Chicca | piazza sraffa 11 | edif |
| Aparto | 100 · 30 e lode | aparto, giovenale, aparto giovenale | res |
| Sraffa 15 | 100 · 30 e lode | Sraffa 15 (Bocconi Alumni), sraffa 15, alumni, bocconi alumni, alumni clubhouse | edif |
| Chiesa | 100 · 30 e lode | Chiesa del campus (Rettoria San Ferdinando), chiesa, san ferdinando, rettoria san ferdinando | edif |

### Sigle e gergo (20 risposte)

Domande:

- Dimmi una parola o una sigla che capisce solo chi studia in Bocconi — **tolta dall’appello del giorno**

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| 30 e lode (30L) | 10 · Banale | 30l, 30 e lode, trenta e lode, lode | — |
| CFU | 10 · Banale | crediti, cfu | — |
| Appello | 10 · Banale | appelli, sessione | — |
| Matricola | 10 · Banale | matricole | — |
| Bocconiano | 15 · Furbetto | bocconiana, bocconiani | — |
| yoU@B | 30 · Comune | youb, you at b, agenda youb, youb pro | — |
| Blackboard | 30 · Comune | bboard, bb | — |
| Parziale | 30 · Comune | parziali, partial, midterm | — |
| Frequentante / non frequentante | 30 · Comune | frequentante, non frequentante, frequentanti, attending, non attending | — |
| Exchange | 30 · Comune | scambio, erasmus | — |
| Bocconi test | 30 · Comune | test bocconi, test di ammissione | — |
| Velo (il Velodromo) | 60 · Rara | velo | — |
| B in Touch | 60 · Rara | bintouch, b in touch point | — |
| ISU Bocconi | 60 · Rara | isu, borsa isu | — |
| Double degree | 60 · Rara | doppia laurea, dd | — |
| Free mover | 85 · Chicca | — | — |
| Desk finder (prenotazione posti studio) | 85 · Chicca | desk finder, study seats, prenotare il posto | — |
| Associazioni in Mostra | 85 · Chicca | associazioni in mostra | — |
| Comitato CASA | 100 · 30 e lode | casa, comitato casa | — |
| JobGate | 100 · 30 e lode | job gate | — |

### Associazioni (123 risposte)

Domande:

- Dimmi un’associazione studentesca Bocconi
- Dimmi un’associazione studentesca Bocconi — regola: (niente finanza); niente etichetta `fin`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| JEME | 10 · Banale | JEME Bocconi Studenti, jeme | man |
| BSCC | 10 · Banale | Bocconi Students Consulting Club, bscc, consulting club | man |
| BSIC | 10 · Banale | Bocconi Students Investment Club, bsic, investment club | fin |
| BSFS | 10 · Banale | Bocconi Students Finance Society, bsfs, finance society | fin |
| ESN | 30 · Comune | ESN Milano Bocconi (Erasmus Student Network), esn, erasmus student network, esn milano bocconi | int |
| Tortuga | 30 · Comune | Tortuga Studenti Bocconi, tortuga, bstsb, btsb, tsb | eco |
| Debate Club | 30 · Comune | Bocconi Students Debate Club, debate club, debate, bsdc, bdc | pol |
| WIF | 30 · Comune | Bocconi Students Women in Finance, wif, women in finance, bswif | fin |
| BSPEC | 30 · Comune | Bocconi Students Private Equity Club, private equity club, bspec, bspe | fin |
| Starting Finance | 30 · Comune | Starting Finance Club Studenti Bocconi, starting finance, starting finance club, sfc, bssf, bsf, bssfc, bsfc | fin |
| BSMAC | 30 · Comune | Bocconi Students M&A Circle, bsmac, m&a circle, ma circle, m&a | fin |
| Marketing Society | 30 · Comune | Bocconi Students Marketing Society, marketing society, bsms | man |
| Management Club | 30 · Comune | Bocconi Students Management Club, management club, bsmc, bmc | man |
| Entrepreneurship Club | 30 · Comune | Entrepreneurship Club Bocconi Students, entrepreneurship club, eclub, bsec, bec | man |
| BESA | 30 · Comune | Bocconi Economics Student Association, besa | eco |
| Minerva | 60 · Rara | Minerva Investment Management Society, minerva, bsmims, bmims, mims | fin |
| Black Swan | 60 · Rara | Black Swan Student Society, black swan, bsss, bss | fin |
| BSQF | 60 · Rara | Bocconi Students Quantitative Finance, quantitative finance, quant finance | fin |
| Fashion and Luxury | 60 · Rara | Bocconi Students for Fashion and Luxury, fashion and luxury, bsfl, bfl | man |
| Aleph | 60 · Rara | Aleph - Analisi Strategiche, aleph, analisi strategiche | pol |
| Politeia | 60 · Rara | Politeia Bocconi Students, politeia | pol |
| European Generation | 60 · Rara | eg, bseg, beg | pol |
| Gruppo Teatro | 60 · Rara | Gruppo Teatro Studenti Bocconi, gruppo teatro, teatro, bgt | arte |
| Marmalade | 60 · Rara | Marmalade Music, marmalade | arte |
| B.Wine | 60 · Rara | bwine, b wine, bsbw, bbw | hobby |
| Ski Club | 60 · Rara | Bocconi Students Ski Club, ski club, bssc ski, sci | hobby |
| Sailing Team | 60 · Rara | Bocconi Students Sailing Team, sailing team, vela, sailing, bsst, bst | hobby |
| HackLab | 60 · Rara | theHackLab Bocconi Students, hacklab, the hack lab, bshl, bhl | tech |
| BSML | 60 · Rara | Bocconi Students for Machine Learning, bsml, machine learning | tech |
| B.Lab | 60 · Rara | blab, b lab, bbl | pol |
| Astra | 60 · Rara | Astra Bocconi, astra | pol |
| IUS@B | 60 · Rara | iusb, ius at b, ius | law |
| Pendolari | 60 · Rara | Studenti Pendolari Bocconi, pendolari, studenti pendolari | — |
| Strategy Club | 60 · Rara | bssc | man |
| Asset Management Club | 60 · Rara | bsamc, asset management, bamc, amc, bsam, bam | fin |
| Venture Capital | 60 · Rara | bsvc, vc, bvc | fin |
| Real Estate | 60 · Rara | bsre | fin |
| Women in Business | 60 · Rara | wib, bswib, bswb, bwb | man |
| Family Business | 60 · Rara | family business association, bsfb, bfb, bsfba, bfba, fba | man |
| Ruy Lopez | 85 · Chicca | Bocconi Students Chess Club: Ruy Lopez Society, ruy lopez, chess club, scacchi, chess, bsrl, brl, bcc | hobby |
| Excel Skate | 85 · Chicca | Excel Skate Club, excel skate, skate club, skate | hobby |
| Baking | 85 · Chicca | Bocconi Baking Students Association, baking, bocconi baking | hobby |
| Surf Club | 85 · Chicca | Bocconi Students Surf Club, surf club, surf | hobby |
| Keiron | 85 · Chicca | Keiron - La Casa del Penalista, keiron, casa del penalista, bscp, bcp | law |
| Hephaestus | 85 · Chicca | Hephaestus Applied Artificial Intelligence Association, hephaestus | tech |
| Opera Society | 85 · Chicca | Bocconi Students Opera Society, opera society, opera, bsos, bos | arte |
| NOUS | 85 · Chicca | NOUS Bocconi Students for Philosophy, nous, philosophy | arte |
| DEA | 85 · Chicca | DEA - Dancing, Expressing, Assembling, dea, dancing expressing assembling | arte |
| Against Organized Crime | 85 · Chicca | Bocconi Students against Organized Crime, organized crime, bsaoc, baoc, aoc | — |
| Il Caffè | 85 · Chicca | Associazione il Caffè Studenti Bocconi, il caffe, associazione il caffe, caffe, bsac, bac | hobby |
| Res Ethica | 85 · Chicca | — | law |
| Tennis Club | 85 · Chicca | tennis, bstc, btc | hobby |
| Outdoor Community | 85 · Chicca | outdoor | hobby |
| Corporate Law Academy | 85 · Chicca | cla, bscla, bcla | law |
| International Law Society | 85 · Chicca | ils, bsils, bils | law |
| Law for AI | 85 · Chicca | bsla, bla | law |
| Blockchain | 85 · Chicca | blockchain association | tech |
| Cyber Security | 85 · Chicca | cybersecurity | tech |
| BLPSA | 85 · Chicca | live performance | arte |
| Film Productions | 85 · Chicca | film, bsfp, bfp | arte |
| Art Society | 85 · Chicca | art | arte |
| Smart Movie | 85 · Chicca | — | arte |
| Business&Arts | 85 · Chicca | business and arts | arte |
| Diplomacy | 85 · Chicca | diplomacy and international cooperation, bsdic, bdic, dic | pol |
| VOYCE | 85 · Chicca | — | pol |
| Milton Friedman Society | 85 · Chicca | studenti bocconiani liberali, liberali, bsmfs, bmfs, mfs, bssbl, sbl | eco |
| INSIGHT | 85 · Chicca | — | eco |
| INSUD | 85 · Chicca | — | — |
| Green Light for Business | 85 · Chicca | green light, bsglb, bglb, glb, bsgl, bgl | — |
| Alma | 85 · Chicca | psychology and wellbeing, bspw, bpw | — |
| Students for Humanity | 85 · Chicca | humanity, bssh, bsh | — |
| Mass Media and Culture | 85 · Chicca | mass media, bsmmc, bmmc, mmc | — |
| Dawn Advisory | 85 · Chicca | dawn, bsda, bda | man |
| Sport Management | 85 · Chicca | — | man |
| Hospitality Management | 85 · Chicca | hospitality, bshm, bhm | man |
| Capital Markets | 85 · Chicca | bscm, bcm | fin |
| Fintech Society | 85 · Chicca | fintech, bfs | fin |
| Value Investing | 85 · Chicca | bsvi, bvi | fin |
| Alternative Investments | 85 · Chicca | bsai, bai | fin |
| Emerging Markets | 85 · Chicca | — | fin |
| Financial Markets | 85 · Chicca | bsfm, bfm | fin |
| Etica e Metaetica | 100 · 30 e lode | Associazione Universitaria di Etica e Metaetica, etica e metaetica, metaetica | arte |
| Rettoria San Ferdinando | 100 · 30 e lode | Studenti Bocconi Rettoria San Ferdinando, rettoria san ferdinando, bsrsf, brsf, rsf | arte |
| Trophy Assets | 100 · 30 e lode | Bocconi Students for Trophy Assets, trophy assets, bsta, bta | fin |
| Commodities Society | 100 · 30 e lode | Bocconi Students Commodities Society, commodities society, commodities | fin |
| Forensic Finance | 100 · 30 e lode | Bocconi Students Forensic Finance Society, forensic finance, bsff, bff | fin |
| Badminton | 100 · 30 e lode | Bocconi Students Badminton Community, badminton | hobby |
| Bocconi d’Inchiostro | 100 · 30 e lode | Associazione Studentesca Letteraria Bocconi d’Inchiostro, bocconi dinchiostro, dinchiostro, inchiostro | arte |
| Gallery | 100 · 30 e lode | bocconi students gallery | arte |
| Shipping & Global Trade | 100 · 30 e lode | shipping, bssgt, sgt | fin |
| Distressed Investing | 100 · 30 e lode | restructuring | fin |
| Energy & Infrastructure | 100 · 30 e lode | energy and infrastructure finance, bsei, bei, bseif, beif, eif | fin |
| Behavioral Insights | 100 · 30 e lode | bsbi, bbi | eco |
| Social Equity | 100 · 30 e lode | social equity in education and development, bsseed, bseed, seed | eco |
| Economic Society | 100 · 30 e lode | economic society for bocconi students, bsesbs, besbs, esbs | eco |
| Liberi Oltre le Illusioni | 100 · 30 e lode | loli, bsloli, bloli | eco |
| ReThink | 100 · 30 e lode | — | eco |
| AI and Neuroscience | 100 · 30 e lode | bsan, ban | tech |
| Mathematical Sciences | 100 · 30 e lode | — | tech |
| Women in STEM | 100 · 30 e lode | stem, bsws, bws | tech |
| B-ESG | 100 · 30 e lode | besg | fin |
| Students for ESG | 100 · 30 e lode | esg | — |
| Neuroscience for Economic and Societal Challenges | 100 · 30 e lode | neuroscience, bsnesc, bnesc, nesc | — |
| Students for PMI | 100 · 30 e lode | pmi | man |
| Business Entertainment | 100 · 30 e lode | beat, bsbe, bbe | man |
| Luxury Society | 100 · 30 e lode | — | man |
| Advocacy & Litigation | 100 · 30 e lode | advocacy, bsal, bal | law |
| Law for the Fine Arts | 100 · 30 e lode | bslfa, blfa, lfa | law |
| RO@B | 100 · 30 e lode | roab, romanian students | int |
| African Student Association | 100 · 30 e lode | basa, bsasa, asa | int |
| Brazilian Students | 100 · 30 e lode | — | int |
| Chinese Student Association | 100 · 30 e lode | bcsa, bscsa, csa | int |
| Spanish and Latino | 100 · 30 e lode | latino, bssl, bsl | int |
| Greek Students | 100 · 30 e lode | — | int |
| German Society | 100 · 30 e lode | — | int |
| Polish Society | 100 · 30 e lode | bsps, bps | int |
| Turkish Students | 100 · 30 e lode | bsts, bts | int |
| Nordic Students | 100 · 30 e lode | bsns, bns | int |
| Lebanese Students | 100 · 30 e lode | — | int |
| Ukrainian Students | 100 · 30 e lode | bsus, bus | int |
| Jewish Student Association | 100 · 30 e lode | bsjsa, bjsa, jsa | int |
| South Asian Students | 100 · 30 e lode | bssas, sas | int |
| Students from the US | 100 · 30 e lode | american students, bssfu, bsfu, sfu | int |

### Aperitivo e serate (44 risposte)

Domande:

- Dimmi dove fare aperitivo vicino alla Bocconi — solo etichetta `ape`
- Dimmi dove si fa serata da bocconiani

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Navigli | 10 · Banale | Navigli / Darsena, navigli, darsena, naviglio, i navigli, naviglio grande, navili | zona |
| Lime Light | 10 · Banale | limelight, lime | club |
| Old Fashion | 10 · Banale | oldfashion, old fashioned, old fashon, oldfashon | club |
| Colonne | 30 · Comune | Colonne di San Lorenzo, colonne, san lorenzo, le colonne, colonne san lorenzo | zona |
| Magazzini Generali | 30 · Comune | magazzini, magazini generali | club |
| Gattullo | 30 · Comune | pasticceria gattullo, gatullo, gattulo | ape |
| Fonderie Milanesi | 30 · Comune | fonderie, fonderia, fonderie milano | ape |
| TOM | 30 · Comune | tom milano, tom club, the tom, molino delle armi | club |
| MOM | 30 · Comune | mom milano | club |
| Circle | 30 · Comune | circle milano, the circle | club |
| Volt | 30 · Comune | volt milano, volt club | club |
| Gattopardo | 30 · Comune | gattopardo cafe, il gattopardo, gatopardo | club |
| Hollywood | 30 · Comune | — | club |
| Il Fortino | 30 · Comune | fortino | ape |
| Maravea | 60 · Rara | — | ape |
| Dahlia Lab | 60 · Rara | dahlia | ape |
| Bagni Misteriosi | 60 · Rara | bagni misteriosi, bagni, bagni misteriosi franco parenti | ape |
| Taxi Blues | 60 · Rara | taxi blues | ape |
| Fabrique | 60 · Rara | fabrique milano | club |
| Desco | 60 · Rara | il desco, desco milano | club |
| Dazi | 60 · Rara | dazi milano, i dazi | ape, club |
| Terrazza Duomo | 60 · Rara | terraza duomo, terrazza duomo 21, terrazza del duomo | ape |
| Officine Sbiellate | 60 · Rara | officine, sbiellate, officine sbiellate milano | club, ape |
| Just Me | 60 · Rara | justme | club |
| Apollo | 60 · Rara | — | club |
| Mag Café | 60 · Rara | mag, mag cafe | ape |
| Cascina Cuccagna | 60 · Rara | cuccagna | ape |
| Santeria | 60 · Rara | la santeria, santeria toscana | ape |
| Bones | 60 · Rara | bones pub | ape |
| Vipi | 85 · Chicca | — | ape |
| VIVA | 85 · Chicca | VIVA (Porta Lodovica), viva | ape |
| Boutique | 85 · Chicca | La Boutique del panino e della birra, boutique del panino, boutique della birra, la boutique | ape |
| Mo.Sto | 85 · Chicca | Mo.Sto Bistrot, mosto, mo sto, most | ape |
| Lacerba | 85 · Chicca | — | ape |
| The Spirit | 85 · Chicca | spirit | ape |
| Patushino | 85 · Chicca | Patuscino, patuscino milano, patuschino, patusino, patushin | club |
| La Cieca | 85 · Chicca | cieca | ape |
| Macchi | 85 · Chicca | macchi milano | ape |
| Surfer’s Garden | 85 · Chicca | surfers garden, surfer garden | ape |
| Bar La Strada | 85 · Chicca | la strada | ape |
| Venti136 | 85 · Chicca | venti 136 | ape |
| Rita | 85 · Chicca | rita cocktails | ape |
| Chiosco del parco | 85 · Chicca | chiosco, chiosco beethoven, chiosco ravizza | ape |
| Pravda | 100 · 30 e lode | — | ape |

Trappola: biblioteca, library → «In biblioteca non si fa serata. Ci hai provato.»

### Modelli e teoremi (70 risposte)

Domande:

- Dimmi un modello o un teorema del primo anno
- Dimmi un modello o un teorema — regola: (di microeconomia); solo etichetta `micro`
- Dimmi un modello o un teorema — regola: (di macroeconomia); solo etichetta `macro`
- Dimmi un teorema — regola: (di matematica); solo etichetta `mate`
- Dimmi un teorema o una distribuzione — regola: (di statistica); solo etichetta `stat`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Domanda e offerta | 10 · Banale | supply and demand, incrocio domanda offerta | micro |
| Elasticità | 10 · Banale | elasticita della domanda, elasticity | micro |
| Cobb-Douglas | 10 · Banale | cobb douglas, funzione cobb douglas | micro |
| Monopolio | 10 · Banale | monopoly | micro |
| Concorrenza perfetta | 10 · Banale | perfect competition | micro |
| Equilibrio di Nash | 10 · Banale | nash, nash equilibrium | micro |
| IS-LM | 10 · Banale | islm, is lm | macro |
| Moltiplicatori di Lagrange | 10 · Banale | lagrangiana, lagrangian, metodo dei moltiplicatori | mate |
| De l’Hôpital | 10 · Banale | de lhopital, hopital, lhopital, de l hopital, regola di de l hopital | mate |
| Teorema del limite centrale | 10 · Banale | tlc, clt, limite centrale, central limit theorem | stat |
| Teorema di Bayes | 10 · Banale | bayes, bayes theorem | stat |
| Distribuzione normale | 10 · Banale | normale, gaussiana, gaussian, normal distribution | stat |
| Regressione lineare (OLS) | 10 · Banale | ols, regressione, minimi quadrati, linear regression | stat |
| Dilemma del prigioniero | 30 · Comune | prisoner dilemma, prisoners dilemma | micro |
| Modello di Cournot | 30 · Comune | cournot, duopolio di cournot | micro |
| Modello di Bertrand | 30 · Comune | bertrand, paradosso di bertrand | micro |
| Surplus del consumatore | 30 · Comune | surplus, consumer surplus | micro |
| Effetto reddito ed effetto sostituzione | 30 · Comune | effetto reddito, effetto sostituzione, income effect, substitution effect | micro |
| Ottimo di Pareto | 30 · Comune | pareto, efficienza paretiana, pareto efficiency | micro |
| Saggio marginale di sostituzione | 30 · Comune | sms, mrs, marginal rate of substitution | micro |
| AD-AS | 30 · Comune | adas, as ad, domanda aggregata offerta aggregata | macro |
| Modello di Solow | 30 · Comune | solow, solow swan | macro |
| Curva di Phillips | 30 · Comune | phillips | macro |
| Moltiplicatore keynesiano | 30 · Comune | moltiplicatore, keynesian multiplier, croce keynesiana, keynesian cross | macro |
| Teorema di Lagrange (valor medio) | 30 · Comune | teorema di lagrange, teorema del valor medio, valor medio, mean value theorem | mate |
| Teorema di Weierstrass | 30 · Comune | weierstrass | mate |
| Sviluppo di Taylor | 30 · Comune | taylor, formula di taylor, serie di taylor, polinomio di taylor | mate |
| Teorema fondamentale del calcolo integrale | 30 · Comune | teorema fondamentale del calcolo, torricelli, torricelli barrow, fundamental theorem of calculus | mate |
| Matrice Hessiana | 30 · Comune | hessiana, hessian | mate |
| Regola della catena | 30 · Comune | chain rule, derivata della funzione composta | mate |
| Integrazione per parti | 30 · Comune | per parti, integration by parts | mate |
| Legge dei grandi numeri | 30 · Comune | lgn, grandi numeri, law of large numbers | stat |
| t di Student | 30 · Comune | t student, student t, distribuzione t | stat |
| Test d’ipotesi | 30 · Comune | test di ipotesi, hypothesis testing, p value | stat |
| Intervallo di confidenza | 30 · Comune | confidence interval | stat |
| Distribuzione binomiale | 30 · Comune | binomiale, binomial | stat |
| Modello di Stackelberg | 60 · Rara | stackelberg | micro |
| Equazione di Slutsky | 60 · Rara | slutsky | micro |
| Scatola di Edgeworth | 60 · Rara | edgeworth, edgeworth box | micro |
| Teoremi del benessere | 60 · Rara | primo teorema del benessere, secondo teorema del benessere, welfare theorems | micro |
| Bene di Giffen | 60 · Rara | giffen, giffen good | micro |
| Preferenze di Leontief | 60 · Rara | leontief, perfetti complementi, perfect complements | micro |
| Concorrenza monopolistica | 60 · Rara | monopolistic competition | micro |
| Discriminazione di prezzo | 60 · Rara | price discrimination | micro |
| Regola di Taylor (politica monetaria) | 60 · Rara | regola di taylor, taylor rule | macro |
| Mundell-Fleming | 60 · Rara | mundell fleming, mundell | macro |
| Legge di Okun | 60 · Rara | okun | macro |
| Teoria quantitativa della moneta | 60 · Rara | mv=py, mv py, equazione quantitativa, quantity theory of money | macro |
| Teorema degli zeri (Bolzano) | 60 · Rara | bolzano, teorema degli zeri | mate |
| Teorema di Rolle | 60 · Rara | rolle | mate |
| Regola di Cramer | 60 · Rara | cramer | mate |
| Teorema di Rouché-Capelli | 60 · Rara | rouche capelli, rouche, capelli | mate |
| Distribuzione di Poisson | 60 · Rara | poisson | stat |
| Chi quadro | 60 · Rara | chi quadrato, chi square | stat |
| Disuguaglianza di Chebyshev | 60 · Rara | chebyshev, cebicev, chebychev | stat |
| Indice di Lerner | 85 · Chicca | lerner, lerner index | micro |
| Modello di Hotelling | 85 · Chicca | hotelling | micro |
| Teorema di Coase | 85 · Chicca | coase | micro |
| Equivalenza ricardiana | 85 · Chicca | ricardian equivalence | macro |
| Curva di Laffer | 85 · Chicca | laffer | macro |
| Trilemma (impossible trinity) | 85 · Chicca | trilemma, impossible trinity, triangolo di impossibilita | macro |
| Regola aurea (golden rule) | 85 · Chicca | golden rule, regola aurea, regola d oro | macro |
| Teorema di Schwarz | 85 · Chicca | schwarz, schwartz | mate |
| Condizioni di Kuhn-Tucker | 85 · Chicca | kuhn tucker, kkt, karush kuhn tucker | mate |
| Teorema di Fermat | 85 · Chicca | fermat | mate |
| Teorema della funzione implicita (Dini) | 85 · Chicca | dini, funzione implicita, implicit function theorem | mate |
| Disuguaglianza di Markov | 85 · Chicca | markov | stat |
| Teorema di Gauss-Markov | 85 · Chicca | gauss markov | stat |
| Modello di Ramsey | 100 · 30 e lode | ramsey, ramsey cass koopmans | macro |
| Teorema dell’inviluppo | 100 · 30 e lode | inviluppo, envelope theorem | mate |

Trappola: lagrange → «Quale Lagrange? Scrivi “moltiplicatori di Lagrange” o “teorema di Lagrange”.»

### Aziende per lo stage (103 risposte)

Domande:

- Dimmi un’azienda dove i bocconiani fanno lo stage
- Dimmi una banca dove fare lo stage — solo etichetta `bank`
- Dimmi una società di consulenza — regola: (niente McKinsey, BCG o Bain); solo etichetta `cons`; niente etichetta `mbb`
- Dimmi un’azienda dove fare lo stage — regola: (niente banche né consulenza); solo etichetta `corp`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| McKinsey | 10 · Banale | mckinsey & company, mck | cons, mbb |
| BCG | 10 · Banale | boston consulting group, boston consulting | cons, mbb |
| Bain | 10 · Banale | bain & company, bain and company | cons, mbb |
| Deloitte | 10 · Banale | — | cons, big4 |
| PwC | 10 · Banale | pricewaterhousecoopers | cons, big4 |
| EY | 10 · Banale | ernst & young, ernst and young | cons, big4 |
| Goldman Sachs | 10 · Banale | goldman, gs | bank |
| J.P. Morgan | 10 · Banale | jp morgan, jpmorgan, jpm | bank |
| KPMG | 30 · Comune | — | cons, big4 |
| Accenture | 30 · Comune | — | cons |
| Morgan Stanley | 30 · Comune | ms | bank |
| Bank of America | 30 · Comune | bofa, bank of america merrill lynch, boa | bank |
| Mediobanca | 30 · Comune | — | bank |
| Intesa Sanpaolo | 30 · Comune | intesa, isp | bank |
| UniCredit | 30 · Comune | — | bank |
| L’Oréal | 30 · Comune | loreal | corp |
| P&G | 30 · Comune | Procter & Gamble, p&g, pg, procter, procter and gamble | corp |
| Google | 30 · Comune | alphabet | corp, tech |
| Amazon | 30 · Comune | — | corp, tech |
| Kearney | 60 · Rara | at kearney | cons |
| Roland Berger | 60 · Rara | — | cons |
| Oliver Wyman | 60 · Rara | — | cons |
| Capgemini | 60 · Rara | — | cons |
| Citi | 60 · Rara | citigroup, citibank | bank |
| Barclays | 60 · Rara | — | bank |
| UBS | 60 · Rara | — | bank |
| Deutsche Bank | 60 · Rara | db | bank |
| BNP Paribas | 60 · Rara | bnp | bank |
| HSBC | 60 · Rara | — | bank |
| Rothschild | 60 · Rara | rothschild & co | bank |
| Lazard | 60 · Rara | — | bank |
| Blackstone | 60 · Rara | — | fondi, bank |
| BlackRock | 60 · Rara | — | fondi |
| Unilever | 60 · Rara | — | corp |
| Nestlé | 60 · Rara | nestle | corp |
| Ferrero | 60 · Rara | — | corp |
| Barilla | 60 · Rara | — | corp |
| Luxottica | 60 · Rara | essilorluxottica | corp |
| LVMH | 60 · Rara | — | corp |
| Kering | 60 · Rara | — | corp |
| Gucci | 60 · Rara | — | corp |
| Prada | 60 · Rara | — | corp |
| Ferrari | 60 · Rara | — | corp |
| Eni | 60 · Rara | — | corp |
| Enel | 60 · Rara | — | corp |
| Generali | 60 · Rara | assicurazioni generali | corp |
| Microsoft | 60 · Rara | — | corp, tech |
| Apple | 60 · Rara | — | corp, tech |
| Bending Spoons | 60 · Rara | — | corp, tech |
| BCE | 60 · Rara | ecb, banca centrale europea | pub, bank |
| Strategy& | 85 · Chicca | strategy and, strategyand, strategy | cons |
| L.E.K. | 85 · Chicca | lek, lek consulting | cons |
| Arthur D. Little | 85 · Chicca | adl, arthur d little | cons |
| Simon-Kucher | 85 · Chicca | simon kucher | cons |
| The European House – Ambrosetti | 85 · Chicca | ambrosetti, teha | cons |
| Evercore | 85 · Chicca | — | bank |
| Houlihan Lokey | 85 · Chicca | — | bank |
| Moelis | 85 · Chicca | — | bank |
| Jefferies | 85 · Chicca | — | bank |
| Nomura | 85 · Chicca | — | bank |
| Société Générale | 85 · Chicca | societe generale, socgen | bank |
| Equita | 85 · Chicca | — | bank |
| KKR | 85 · Chicca | — | fondi, bank |
| Carlyle | 85 · Chicca | — | fondi, bank |
| CVC | 85 · Chicca | — | fondi |
| Ardian | 85 · Chicca | — | fondi |
| Amundi | 85 · Chicca | — | fondi |
| Armani | 85 · Chicca | giorgio armani | corp |
| Moncler | 85 · Chicca | — | corp |
| Pirelli | 85 · Chicca | — | corp |
| Campari | 85 · Chicca | — | corp |
| Lavazza | 85 · Chicca | — | corp |
| Leonardo | 85 · Chicca | — | corp |
| Allianz | 85 · Chicca | — | corp |
| Meta | 85 · Chicca | facebook | corp, tech |
| Satispay | 85 · Chicca | — | corp, tech |
| Revolut | 85 · Chicca | — | corp, tech |
| Banca d’Italia | 85 · Chicca | bankitalia, banca ditalia | pub, bank |
| Commissione europea | 85 · Chicca | blue book, european commission, commissione ue, ue | pub |
| Bulgari | 85 · Chicca | bvlgari | corp |
| Red Bull | 85 · Chicca | — | corp |
| Nike | 85 · Chicca | — | corp |
| Coca-Cola | 85 · Chicca | coca cola, coke | corp |
| PepsiCo | 85 · Chicca | pepsi | corp |
| Danone | 85 · Chicca | — | corp |
| Poste Italiane | 85 · Chicca | poste | corp |
| CDP | 85 · Chicca | cassa depositi e prestiti | bank |
| Centerview | 100 · 30 e lode | Centerview Partners, centerview | bank |
| PJT Partners | 100 · 30 e lode | pjt | bank |
| Perella Weinberg | 100 · 30 e lode | perella | bank |
| Vitale & Co | 100 · 30 e lode | vitale | bank |
| Permira | 100 · 30 e lode | — | fondi |
| Scalapay | 100 · 30 e lode | — | corp, tech |
| OCSE | 100 · 30 e lode | oecd | pub |
| Fondo Monetario Internazionale | 100 · 30 e lode | fmi, imf | pub |
| Consob | 100 · 30 e lode | — | pub |
| Citadel | 100 · 30 e lode | — | fondi |
| Jane Street | 100 · 30 e lode | — | fondi |
| Optiver | 100 · 30 e lode | — | fondi |
| Bridgewater | 100 · 30 e lode | — | fondi |
| Elliott | 100 · 30 e lode | — | fondi |
| Exor | 100 · 30 e lode | — | corp |
| Lamborghini | 100 · 30 e lode | — | corp |

Trappola: bocconi, universita bocconi → «Lavorare per la Bocconi non conta. Ci hai provato.»

### Lauree magistrali (20 risposte)

Domande:

- Dimmi una laurea magistrale della Bocconi
- Dimmi una laurea magistrale della Bocconi — regola: (non IM, Finance o DSBA)

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| International Management (IM) | 10 · Banale | im, international management, im global experience, im concentrations | — |
| Finance (FIN) | 10 · Banale | finance, fin, msc finance, finance global experience | — |
| Data Science and Business Analytics (DSBA) | 30 · Comune | dsba, data science and business analytics, data science | — |
| Marketing Management (MM) | 30 · Comune | mm, marketing management, marketing | — |
| Accounting and Financial Management (AFM) | 30 · Comune | afm, afc, accounting and financial management, amministrazione finanza aziendale e controllo | — |
| Economics and Management in Arts, Culture, Media and Entertainment (ACME) | 60 · Rara | acme | — |
| Economic and Social Sciences (ESS) | 60 · Rara | ess, economic and social sciences | — |
| Innovation, Technology and Entrepreneurship (INTENT) | 60 · Rara | intent, emit, innovation technology and entrepreneurship, economics and management of innovation and technology | — |
| Politics and Policy Analysis (PPA) | 60 · Rara | ppa, politics and policy analysis | — |
| Artificial Intelligence (MSc AI) | 60 · Rara | artificial intelligence, msc ai, ai | — |
| Transformative Sustainability (TS) | 60 · Rara | transformative sustainability, ts | — |
| CEMS MIM | 60 · Rara | cems, im cems, cems mim | — |
| Government and International Organizations (GIO) | 85 · Chicca | gio, economics and management of government and international organizations | — |
| Cyber Risk Strategy and Governance | 85 · Chicca | cyber, cyber risk, cyber risk strategy and governance | — |
| Double Degree LSE-Bocconi | 85 · Chicca | lse bocconi, double degree lse | — |
| Double Degree Sciences Po-Bocconi | 85 · Chicca | sciences po bocconi, double degree sciences po | — |
| IM Asia – China MIM | 85 · Chicca | china mim, im asia | — |
| IM – Double Degree ESSEC (Luxury) | 85 · Chicca | essec, essec luxury, dd essec | — |
| Data Analytics and AI in Health Sciences (DAIHS) | 100 · 30 e lode | daihs, health sciences | — |
| MA in Global Law (GLOBE) | 100 · 30 e lode | globe, global law for organizations, ma global law | — |

Trappola: cleam, biem, bief, bemacs, cleacc, bess, big, bai, wbb, clef → «Quella è una triennale: qui servono le magistrali.»

Trappola: mba, sda, emba → «L’MBA è della SDA: non è una laurea magistrale.»

Trappola: giurisprudenza, legge → «Giurisprudenza è a ciclo unico, non una magistrale biennale.»

### Exchange (163 risposte)

Domande:

- Dimmi un’università dove andare in exchange
- Dimmi un’università dove andare in exchange — regola: (in Europa); solo etichetta `eu`
- Dimmi un’università dove andare in exchange — regola: (negli Stati Uniti); solo etichetta `usa`
- Dimmi un’università dove andare in exchange — regola: (in Asia o Oceania); solo etichetta `asia,oce`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| HEC Paris | 10 · Banale | hec | eu |
| London School of Economics (LSE) | 10 · Banale | lse, london school of economics | eu |
| ESADE | 10 · Banale | esade business school | eu |
| New York University (NYU) | 10 · Banale | nyu, new york university, stern | usa |
| Columbia University | 10 · Banale | columbia | usa |
| University of California (Berkeley, UCLA…) | 10 · Banale | berkeley, uc berkeley, ucla, uc, university of california, ucsd, uc san diego, uc davis, uc santa barbara, ucsb, uc irvine | usa |
| Copenhagen Business School (CBS) | 30 · Comune | cbs, copenhagen business school, copenhagen | eu |
| Stockholm School of Economics | 30 · Comune | sse, stockholm school of economics, stockholm | eu |
| Universität St. Gallen (HSG) | 30 · Comune | st gallen, hsg, san gallo | eu |
| WU Wien | 30 · Comune | wu, wu vienna, vienna, wirtschaftsuniversitat wien | eu |
| Erasmus University Rotterdam (RSM) | 30 · Comune | rsm, rotterdam, erasmus rotterdam, erasmus university | eu |
| Maastricht University | 30 · Comune | maastricht | eu |
| Sciences Po | 30 · Comune | scienze po, sciencespo | eu |
| Universitat Pompeu Fabra (UPF) | 30 · Comune | upf, pompeu fabra | eu |
| Universidad Carlos III de Madrid | 30 · Comune | carlos iii, uc3m, carlos 3 | eu |
| IE University | 30 · Comune | ie, ie madrid, instituto de empresa | eu |
| Nova SBE (Lisbona) | 30 · Comune | nova, nova sbe, nova lisbona, universidade nova de lisboa | eu |
| Católica Lisbon | 30 · Comune | catolica, catolica lisbon, universidade catolica portuguesa | eu |
| University College London (UCL) | 30 · Comune | ucl, university college london | eu |
| King’s College London | 30 · Comune | kcl, kings college, kings college london | eu |
| University of Warwick | 30 · Comune | warwick | eu |
| University of Edinburgh | 30 · Comune | edinburgh | eu |
| ESSEC | 30 · Comune | essec business school | eu |
| Cornell University | 30 · Comune | cornell | usa |
| University of Pennsylvania | 30 · Comune | upenn, penn, wharton | usa |
| University of Michigan | 30 · Comune | michigan, ross | usa |
| University of Southern California (USC) | 30 · Comune | usc, southern california | usa |
| UT Austin | 30 · Comune | texas austin, university of texas at austin, mccombs | usa |
| Boston College | 30 · Comune | — | usa |
| Boston University | 30 · Comune | bu | usa |
| Northwestern University | 30 · Comune | northwestern | usa |
| University of Chicago | 30 · Comune | uchicago, chicago | usa |
| McGill University | 30 · Comune | mcgill | nord |
| University of Toronto | 30 · Comune | toronto, rotman, uoft | nord |
| University of British Columbia (UBC) | 30 · Comune | ubc, british columbia, sauder | nord |
| University of Hong Kong (HKU) | 30 · Comune | hku, hong kong university | asia |
| HKUST | 30 · Comune | hong kong university of science and technology | asia |
| National University of Singapore (NUS) | 30 · Comune | nus | asia |
| Singapore Management University (SMU) | 30 · Comune | smu | asia |
| University of Melbourne | 30 · Comune | melbourne | oce |
| University of Sydney | 30 · Comune | sydney, usyd | oce |
| KU Leuven | 60 · Rara | leuven | eu |
| Solvay (Université libre de Bruxelles) | 60 · Rara | solvay, ulb | eu |
| Aalto University | 60 · Rara | aalto | eu |
| Frankfurt School of Finance & Management | 60 · Rara | frankfurt school | eu |
| LMU München | 60 · Rara | lmu, munich, monaco di baviera, ludwig maximilian | eu |
| Universität Mannheim | 60 · Rara | mannheim | eu |
| TU München | 60 · Rara | tum, technische universitat munchen | eu |
| WHU | 60 · Rara | whu otto beisheim | eu |
| Humboldt-Universität zu Berlin | 60 · Rara | humboldt | eu |
| Freie Universität Berlin | 60 · Rara | freie universitat, fu berlin | eu |
| Trinity College Dublin | 60 · Rara | trinity, tcd | eu |
| University College Dublin (UCD) | 60 · Rara | ucd | eu |
| Universiteit van Amsterdam (UvA) | 60 · Rara | uva, amsterdam | eu |
| Tilburg University | 60 · Rara | tilburg | eu |
| NHH (Bergen) | 60 · Rara | nhh, norwegian school of economics | eu |
| BI Norwegian Business School | 60 · Rara | bi oslo, bi norwegian | eu |
| Lund University | 60 · Rara | lund | eu |
| Uppsala University | 60 · Rara | uppsala | eu |
| Université Paris Dauphine | 60 · Rara | dauphine, paris dauphine | eu |
| Panthéon-Sorbonne (Paris 1) | 60 · Rara | sorbonne, paris 1, pantheon sorbonne | eu |
| EDHEC | 60 · Rara | — | eu |
| emlyon | 60 · Rara | em lyon, emlyon business school | eu |
| École Polytechnique | 60 · Rara | polytechnique | eu |
| HEC Lausanne (UNIL) | 60 · Rara | unil, lausanne, hec lausanne | eu |
| Universität Zürich | 60 · Rara | uzh, zurigo, zurich | eu |
| University of St Andrews | 60 · Rara | st andrews | eu |
| University of Bath | 60 · Rara | bath | eu |
| University of Bristol | 60 · Rara | bristol | eu |
| University of Manchester | 60 · Rara | manchester | eu |
| Universidad de Navarra | 60 · Rara | navarra | eu |
| Charles University (Praga) | 60 · Rara | charles university, praga, prague | eu |
| Carnegie Mellon | 60 · Rara | cmu, carnegie mellon university | usa |
| Johns Hopkins | 60 · Rara | jhu, johns hopkins university | usa |
| Dartmouth College | 60 · Rara | dartmouth | usa |
| Emory University | 60 · Rara | emory | usa |
| Princeton University | 60 · Rara | princeton | usa |
| UNC Chapel Hill | 60 · Rara | unc, north carolina, kenan flagler | usa |
| University of Virginia | 60 · Rara | uva virginia, darden, virginia | usa |
| Washington University in St. Louis | 60 · Rara | washu, wustl | usa |
| Georgia Tech | 60 · Rara | georgia institute of technology | usa |
| Tulane University | 60 · Rara | tulane | usa |
| Babson College | 60 · Rara | babson | usa |
| HEC Montréal | 60 · Rara | hec montreal | nord |
| Queen’s University | 60 · Rara | queens university, queens | nord |
| Fudan University | 60 · Rara | fudan | asia |
| Peking University | 60 · Rara | pku, beida, pechino | asia |
| Tsinghua University | 60 · Rara | tsinghua | asia |
| Keio University | 60 · Rara | keio | asia |
| Waseda University | 60 · Rara | waseda | asia |
| Seoul National University | 60 · Rara | snu, seoul national | asia |
| Yonsei University | 60 · Rara | yonsei | asia |
| Korea University | 60 · Rara | — | asia |
| Nanyang Technological University (NTU) | 60 · Rara | ntu, nanyang | asia |
| CUHK | 60 · Rara | chinese university of hong kong | asia |
| UNSW Sydney | 60 · Rara | unsw, new south wales | oce |
| Monash University | 60 · Rara | monash | oce |
| Australian National University (ANU) | 60 · Rara | anu, australian national university | oce |
| University of Queensland | 60 · Rara | queensland, uq | oce |
| University of Auckland | 60 · Rara | auckland | oce |
| FGV São Paulo | 60 · Rara | fgv, getulio vargas, fundacao getulio vargas | latam |
| INSPER | 60 · Rara | — | latam |
| Universidad de San Andrés | 85 · Chicca | san andres, udesa | latam |
| Universidad Torcuato Di Tella | 85 · Chicca | di tella, torcuato di tella, utdt | latam |
| ITAM | 85 · Chicca | — | latam |
| Tec de Monterrey | 85 · Chicca | monterrey, tecnologico de monterrey | latam |
| Pontificia Universidad Católica de Chile | 85 · Chicca | puc chile, catolica de chile | latam |
| Universidad de Chile | 85 · Chicca | — | latam |
| Universidade de São Paulo (USP) | 85 · Chicca | usp, sao paulo | latam |
| Koç University | 85 · Chicca | koc | eu |
| Boğaziçi University | 85 · Chicca | bogazici | eu |
| Sabancı University | 85 · Chicca | sabanci | eu |
| Bilkent University | 85 · Chicca | bilkent | eu |
| Corvinus (Budapest) | 85 · Chicca | corvinus, budapest | eu |
| Warsaw School of Economics (SGH) | 85 · Chicca | sgh, varsavia, warsaw | eu |
| University of Economics Prague | 85 · Chicca | vse | eu |
| Universidad de Deusto | 85 · Chicca | deusto | eu |
| Jönköping University | 85 · Chicca | jonkoping | eu |
| Université du Luxembourg | 85 · Chicca | lussemburgo, luxembourg | eu |
| Toulouse School / Toulouse 1 Capitole | 85 · Chicca | toulouse, tse, toulouse 1 | eu |
| SKEMA | 85 · Chicca | skema business school | eu |
| NEOMA | 85 · Chicca | neoma business school | eu |
| IÉSEG | 85 · Chicca | ieseg | eu |
| KEDGE | 85 · Chicca | kedge business school | eu |
| Estonian Business School | 85 · Chicca | ebs tallinn, tallinn | eu |
| University of Essex | 85 · Chicca | essex | eu |
| Lancaster University | 85 · Chicca | lancaster | eu |
| Loughborough University | 85 · Chicca | loughborough | eu |
| University of Strathclyde | 85 · Chicca | strathclyde | eu |
| Aston University | 85 · Chicca | aston | eu |
| Brigham Young University | 85 · Chicca | byu | usa |
| Case Western Reserve | 85 · Chicca | case western | usa |
| Rensselaer Polytechnic Institute | 85 · Chicca | rpi, rensselaer | usa |
| San Diego State University | 85 · Chicca | sdsu, san diego state | usa |
| University of Richmond | 85 · Chicca | richmond | usa |
| Virginia Tech | 85 · Chicca | — | usa |
| Brandeis University | 85 · Chicca | brandeis | usa |
| Simon Fraser University | 85 · Chicca | simon fraser, sfu | nord |
| University of Victoria | 85 · Chicca | uvic | nord |
| UQAM | 85 · Chicca | universite du quebec a montreal | nord |
| Chulalongkorn University | 85 · Chicca | chulalongkorn | asia |
| Thammasat University | 85 · Chicca | thammasat | asia |
| Sungkyunkwan University | 85 · Chicca | skku, sungkyunkwan | asia |
| Hanyang University | 85 · Chicca | hanyang | asia |
| National Chengchi University (Taipei) | 85 · Chicca | nccu, chengchi, taipei | asia |
| Universiti Malaya | 85 · Chicca | malaya, kuala lumpur | asia |
| Renmin University | 85 · Chicca | renmin | asia |
| Shanghai Jiao Tong | 85 · Chicca | sjtu, jiao tong | asia |
| Sun Yat-sen University | 85 · Chicca | sun yat sen, sysu | asia |
| Lingnan University | 85 · Chicca | lingnan | asia |
| Ritsumeikan APU | 85 · Chicca | ritsumeikan, apu | asia |
| University of Otago | 85 · Chicca | otago | oce |
| Victoria University of Wellington | 85 · Chicca | wellington | oce |
| University of Western Australia | 85 · Chicca | uwa, perth | oce |
| RMIT University | 85 · Chicca | rmit | oce |
| Kuwait University | 100 · 30 e lode | kuwait | asia |
| American University in Dubai | 100 · 30 e lode | aud, dubai | asia |
| ESCA Casablanca | 100 · 30 e lode | esca, casablanca | africa |
| Stellenbosch University | 100 · 30 e lode | stellenbosch | africa |
| Universidad Técnica Federico Santa María | 100 · 30 e lode | santa maria, utfsm | latam |
| Universidad Católica del Uruguay | 100 · 30 e lode | uruguay, montevideo | latam |
| Taylor’s University (Malesia) | 100 · 30 e lode | taylors university | asia |
| Nagoya University of Commerce and Business | 100 · 30 e lode | nucb, nagoya | asia |

Trappola: harvard, stanford, mit, oxford, cambridge, yale → «Magari! Ma non è tra le università partner per l’exchange triennale.»

### Bocconiani famosi (55 risposte)

Domande:

- Dimmi un bocconiano famoso — regola: (studenti, docenti o rettori)
- Dimmi un bocconiano famoso
- Dimmi un politico bocconiano — regola: (studenti, docenti o rettori); solo etichetta `pol`
- Dimmi un manager o imprenditore bocconiano — solo etichetta `biz`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Mario Monti | 10 · Banale | monti | pol, eco |
| Chiara Ferragni | 10 · Banale | ferragni | pop |
| Ferdinando Bocconi (il fondatore) | 15 · Furbetto | ferdinando bocconi, luigi bocconi, bocconi | pop |
| Francesco Billari (rettore) | 30 · Comune | billari | eco |
| Andrea Agnelli | 30 · Comune | agnelli | biz, pop |
| Salvatore Aranzulla | 30 · Comune | aranzulla | pop |
| Clarence Seedorf | 30 · Comune | seedorf | pop |
| Beppe Sala | 30 · Comune | sala, giuseppe sala | pol |
| Andrea Sironi | 60 · Rara | sironi | eco, biz |
| Guido Tabellini | 60 · Rara | tabellini | eco |
| Gianmario Verona | 60 · Rara | verona | eco |
| Tito Boeri | 60 · Rara | boeri | eco |
| Francesco Giavazzi | 60 · Rara | giavazzi | eco |
| Luigi Zingales | 60 · Rara | zingales | eco |
| Nouriel Roubini | 60 · Rara | roubini | eco |
| Vittorio Colao | 60 · Rara | colao | biz, pol |
| Pierre Casiraghi | 60 · Rara | casiraghi | pop |
| Beatrice Borromeo | 60 · Rara | borromeo | pop |
| Federico Marchetti | 60 · Rara | marchetti | biz |
| Luca de Meo | 60 · Rara | de meo | biz |
| Marco Tronchetti Provera | 60 · Rara | tronchetti, tronchetti provera | biz |
| Emma Bonino | 60 · Rara | bonino | pol |
| Marco Cappato | 60 · Rara | cappato | pol |
| Giancarlo Giorgetti | 60 · Rara | giorgetti | pol |
| Daniela Santanchè | 60 · Rara | santanche | pol |
| Cecilia Sala | 60 · Rara | — | pop |
| Urbano Cairo | 60 · Rara | cairo | biz |
| Emma Marcegaglia | 60 · Rara | marcegaglia | biz |
| Alberto Alesina | 85 · Chicca | alesina | eco |
| Oriana Bandiera | 85 · Chicca | bandiera | eco |
| Tommaso Padoa-Schioppa | 85 · Chicca | padoa schioppa, tps | eco, pol |
| Corrado Passera | 85 · Chicca | passera | biz, pol |
| Alessandro Profumo | 85 · Chicca | profumo | biz |
| Paolo Scaroni | 85 · Chicca | scaroni | biz |
| Francesco Milleri | 85 · Chicca | milleri | biz |
| Fabio De’Longhi | 85 · Chicca | de longhi, delonghi | biz |
| Renato Soru | 85 · Chicca | soru | biz, pol |
| Valerio Massimo Manfredi | 85 · Chicca | manfredi, valerio manfredi | pop |
| Vittorio Grilli | 85 · Chicca | grilli | eco, pol |
| Fabrizio Saccomanni | 85 · Chicca | saccomanni | eco, pol |
| Flavio Cattaneo | 85 · Chicca | cattaneo | biz |
| Carlo Scognamiglio | 85 · Chicca | scognamiglio | pol |
| Philippe Daverio | 85 · Chicca | daverio | pop |
| Irene Tinagli | 85 · Chicca | tinagli | pol |
| Andrea Enria | 100 · 30 e lode | enria | eco |
| Carla Sozzani | 100 · 30 e lode | sozzani | pop |
| Aimone di Savoia | 100 · 30 e lode | aimone, aimone di savoia | pop |
| Vittorio Gallinari | 100 · 30 e lode | gallinari | pop |
| Francesca Cornelli | 100 · 30 e lode | cornelli | eco |
| Leopoldo Sabbatini (primo rettore) | 100 · 30 e lode | sabbatini | eco |
| Marco Zanni | 100 · 30 e lode | zanni | pol |
| Silvia Sardone | 100 · 30 e lode | sardone | pol |
| Lara Comi | 100 · 30 e lode | comi | pol |
| Pasquale Saraceno | 100 · 30 e lode | saraceno | eco |
| Furio Cicogna | 100 · 30 e lode | cicogna | biz |

Trappola: mario draghi, draghi → «Draghi non ha studiato in Bocconi (Sapienza e MIT).»

Trappola: enrico letta, letta → «Letta non ha studiato in Bocconi.»

### Sport (23 risposte)

Domande:

- Dimmi uno sport che si fa in Bocconi
- Dimmi uno sport che si fa al Bocconi Sport Center — solo etichetta `bsc`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Nuoto | 10 · Banale | piscina, swimming, vasca olimpionica | bsc |
| Palestra / fitness | 10 · Banale | palestra, fitness, gym, pesi, virgin active | bsc |
| Correre per prendere il posto in biblioteca | 15 · Furbetto | correre in biblioteca, corsa al posto | — |
| Basket | 30 · Comune | pallacanestro, basketball | bsc |
| Pallavolo | 30 · Comune | volley, volleyball | bsc |
| Futsal | 30 · Comune | Calcio a 5, calcetto, futsal, calcio a cinque | bsc |
| Corsa (pista indoor) | 30 · Comune | corsa, running, pista, atletica | bsc |
| Rugby | 30 · Comune | — | — |
| Calcio | 60 · Rara | Calcio a 11, calcio, football, soccer | — |
| Tennis | 60 · Rara | — | — |
| Vela | 60 · Rara | sailing | — |
| Sci | 60 · Rara | ski, sciare | — |
| Lacrosse | 60 · Rara | — | — |
| Golf | 60 · Rara | — | — |
| Surf | 85 · Chicca | — | — |
| Badminton | 85 · Chicca | — | — |
| Skateboard | 85 · Chicca | skate | — |
| Pallanuoto | 85 · Chicca | water polo, waterpolo | — |
| Canottaggio | 85 · Chicca | rowing, canottieri | — |
| Ping pong | 85 · Chicca | tennistavolo, tennis tavolo, table tennis | — |
| Cheerleading | 85 · Chicca | cheer, cheerleader | — |
| Polo | 100 · 30 e lode | — | — |
| Esports | 100 · 30 e lode | e sports, videogiochi, gaming | — |

Trappola: scacchi, chess → «Gli scacchi hanno un club, ma qui chiediamo sport veri.»

Trappola: pellicani, pellicano → «Pellicani sono tutte le squadre. Dimmi lo sport.»

### Eventi Bocconi (14 risposte)

Domande:

- Dimmi un evento dell’anno in Bocconi

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Bocconi&Jobs | 10 · Banale | bocconi and jobs, bocconi jobs, career fair, career day | — |
| Open Day | 10 · Banale | — | — |
| Cerimonia di laurea | 10 · Banale | laurea, graduation, proclamazione, graduation day | — |
| La sessione d’esame | 15 · Furbetto | sessione, sessione desame, esami, appelli | — |
| Associazioni in Mostra | 30 · Comune | associazioni in mostra | — |
| Welcome Days | 30 · Comune | welcome day, welcome | — |
| Test di ammissione | 30 · Comune | bocconi test, test bocconi, test di ingresso | — |
| Bocconi Run | 60 · Rara | run | — |
| Graduate Open Days | 60 · Rara | graduate open day | — |
| Inaugurazione dell’anno accademico | 60 · Rara | inaugurazione, inaugurazione anno accademico | — |
| Open Day for University Students | 85 · Chicca | open day university students | — |
| Bocconi&Jobs abroad | 85 · Chicca | bocconi jobs abroad | — |
| Tornei intramural | 85 · Chicca | intramural, tornei interni | — |
| Career fair di settore | 100 · 30 e lode | career fair di settore, fiera di settore | — |

### Professori (45 risposte)

Domande:

- Dimmi un professore della Bocconi — regola: (vale anche ricercatore o assistente)
- Dimmi un professore della Bocconi — regola: (con una j, k, w, x o y nel cognome); solo etichetta `strane`
- Dimmi un professore italiano della Bocconi — solo etichetta `ita`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Mario Monti | 10 · Banale | monti | — |
| Francesco Billari | 10 · Banale | billari, rettore | — |
| Tito Boeri | 30 · Comune | boeri | — |
| Francesco Giavazzi | 30 · Comune | giavazzi | — |
| Guido Tabellini | 30 · Comune | tabellini | — |
| Gianmario Verona | 60 · Rara | verona | — |
| Andrea Sironi | 60 · Rara | sironi | — |
| Stefano Caselli | 60 · Rara | caselli | — |
| Roberto Perotti | 60 · Rara | perotti | — |
| Carlo Favero | 60 · Rara | favero, carlo ambrogio favero | — |
| Marta Cartabia | 60 · Rara | cartabia | — |
| Carlo Altomonte | 60 · Rara | altomonte | — |
| Tommaso Monacelli | 60 · Rara | monacelli | — |
| Nicola Gennaioli | 60 · Rara | gennaioli | — |
| Luigi Einaudi | 60 · Rara | einaudi | — |
| Massimo Marinacci | 85 · Chicca | marinacci | — |
| Fabio Maccheroni | 85 · Chicca | maccheroni | — |
| Gianmarco Ottaviano | 85 · Chicca | ottaviano | — |
| Andrea Beltratti | 85 · Chicca | beltratti | — |
| Vincenzo Galasso | 85 · Chicca | galasso | — |
| Paola Profeta | 85 · Chicca | profeta | — |
| Chiara Fumagalli | 85 · Chicca | fumagalli | — |
| Elena Carletti | 85 · Chicca | carletti | — |
| Francesco Corielli | 85 · Chicca | corielli | — |
| Pierpaolo Battigalli | 85 · Chicca | battigalli | — |
| Massimo Morelli | 85 · Chicca | morelli | — |
| Maristella Botticini | 85 · Chicca | botticini | — |
| Stefano Rossi | 85 · Chicca | rossi | — |
| Massimiliano Marcellino | 85 · Chicca | marcellino | — |
| Francesco Decarolis | 85 · Chicca | decarolis, de carolis | — |
| Valentina Bosetti | 85 · Chicca | bosetti | — |
| Andrea Fosfuri | 100 · 30 e lode | fosfuri | — |
| Antonella Trigari | 100 · 30 e lode | trigari | — |
| Massimo Guidolin | 100 · 30 e lode | guidolin | — |
| Francesco Saita | 100 · 30 e lode | saita | — |
| Alberto Grando | 100 · 30 e lode | grando | — |
| Dirk Hovy | 100 · 30 e lode | hovy | — |
| Michele Polo | 100 · 30 e lode | polo | — |
| Emanuele Borgonovo | 100 · 30 e lode | borgonovo | — |
| Antonella Carù | 100 · 30 e lode | caru | — |
| Erika Deserranno | 100 · 30 e lode | deserranno | — |
| Igor Pruenster | 100 · 30 e lode | pruenster, prunster | — |
| Riccardo Zecchina | 100 · 30 e lode | zecchina | — |
| Severino Salvemini | 100 · 30 e lode | salvemini | — |
| Pietro Veronesi | 100 · 30 e lode | veronesi | — |

Trappola: draghi, mario draghi → «Draghi non ha insegnato in Bocconi.»

### Muro delle donazioni (24 risposte)

Domande:

- Dimmi un nome sul muro delle donazioni Bocconi

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Del Vecchio | 10 · Banale | leonardo del vecchio, fondazione del vecchio, fondazione leonardo del vecchio | — |
| Ferrero | 30 · Comune | — | — |
| Deutsche Bank | 30 · Comune | db | — |
| Intesa Sanpaolo | 30 · Comune | intesa | — |
| Eni | 30 · Comune | — | — |
| Generali | 60 · Rara | generali assicurazioni | — |
| EY | 60 · Rara | ernst & young | — |
| KPMG | 60 · Rara | — | — |
| Campari | 60 · Rara | campari group | — |
| De Agostini | 60 · Rara | — | — |
| Fondazione Agnelli | 60 · Rara | agnelli | — |
| Carlo De Benedetti | 85 · Chicca | de benedetti | — |
| BNL | 85 · Chicca | bnp paribas, bnl bnp paribas | — |
| Algebris | 85 · Chicca | — | — |
| AXA | 85 · Chicca | axa research fund | — |
| AIDAF | 100 · 30 e lode | — | — |
| Fondazione Boroli | 100 · 30 e lode | boroli | — |
| Fondazione Merloni | 100 · 30 e lode | merloni | — |
| Fondazione Invernizzi | 100 · 30 e lode | invernizzi | — |
| Parazzini | 100 · 30 e lode | enrico parazzini | — |
| Abbagnano | 100 · 30 e lode | carlo abbagnano | — |
| Beccalli | 100 · 30 e lode | carlo beccalli | — |
| Bronzini Vender | 100 · 30 e lode | carlo bronzini vender | — |
| Dondena | 100 · 30 e lode | alberto dondena | — |

### Macchinetta (61 risposte)

Domande:

- Dimmi una cosa che si prende alla macchinetta
- Dimmi uno snack della macchinetta — solo etichetta `snack`
- Dimmi cosa bere alla macchinetta — regola: (non il caffè); solo etichetta `drink`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Caffè espresso | 10 · Banale | caffe, espresso, caffe espresso, caffe normale, caffe corto, coffee | drink, caldo |
| Acqua | 10 · Banale | acqua naturale, acqua frizzante, bottiglietta d acqua, bottiglia d acqua, water | drink |
| Coca-Cola | 10 · Banale | coca, coca cola, coca zero, coke, diet coke | drink |
| Kinder Bueno | 10 · Banale | bueno, kinder bueno white, bueno white | snack |
| Patatine | 10 · Banale | patatine, chips, crisps, san carlo, patatine san carlo, patatine in busta | snack |
| Il resto | 15 · Furbetto | resto, monete, spiccioli | — |
| Zucchero | 15 · Furbetto | zucchero extra, senza zucchero | — |
| Cappuccino | 30 · Comune | cappuccio | drink, caldo |
| Caffè macchiato | 30 · Comune | macchiato, caffe macchiato | drink, caldo |
| Cioccolata calda | 30 · Comune | cioccolata, cioccolato caldo, hot chocolate | drink, caldo |
| Estathé | 30 · Comune | estathe, te freddo, the freddo, ice tea, iced tea, te alla pesca | drink |
| Red Bull | 30 · Comune | redbull | drink |
| Twix | 30 · Comune | — | snack |
| KitKat | 30 · Comune | kit kat | snack |
| Tuc | 30 · Comune | crackers tuc | snack |
| Caffè lungo | 60 · Rara | lungo, caffe americano, americano | drink, caldo |
| Ginseng | 60 · Rara | caffe al ginseng, ginseng | drink, caldo |
| Mokaccino | 60 · Rara | mocaccino, moccaccino, mokaccino, moka, caffe al cioccolato | drink, caldo |
| Tè caldo | 60 · Rara | te, the, te al limone, the al limone, te caldo, tea | drink, caldo |
| Latte macchiato | 60 · Rara | — | drink, caldo |
| Monster | 60 · Rara | monster energy | drink |
| Fanta | 60 · Rara | — | drink |
| Succo di frutta | 60 · Rara | succo, succhi di frutta, succo alla pera, succo all albicocca, juice | drink |
| Limonata | 60 · Rara | limonata, lemonade | drink |
| Mars | 60 · Rara | — | snack |
| Snickers | 60 · Rara | — | snack |
| M&M’s | 60 · Rara | m&m, mm, m&ms, emmenems | snack |
| Pringles | 60 · Rara | — | snack |
| Crackers | 60 · Rara | cracker, crackers integrali, crackers salati | snack |
| Taralli | 60 · Rara | tarallini | snack |
| Kinder Delice | 60 · Rara | delice | snack |
| Loacker | 60 · Rara | wafer, wafer loacker | snack |
| Ringo | 60 · Rara | — | snack |
| Barretta proteica | 60 · Rara | barretta, barrette proteiche, protein bar, proteica | snack |
| Cornetto confezionato | 60 · Rara | cornetto, croissant, brioche, merendina | snack |
| Caramelle gommose | 60 · Rara | haribo, orsetti gommosi, caramelle, gommose | snack |
| Gomme da masticare | 60 · Rara | gomme, chewing gum, vigorsol, brooklyn, big babol | snack |
| Caffè ristretto | 85 · Chicca | ristretto | drink, caldo |
| Caffè doppio | 85 · Chicca | doppio, doppio espresso, espresso doppio | drink, caldo |
| Caffè decaffeinato | 85 · Chicca | deca, decaffeinato, dek, caffe deca, decaf | drink, caldo |
| Orzo | 85 · Chicca | caffe d orzo, orzo | drink, caldo |
| Marocchino | 85 · Chicca | marocchino | drink, caldo |
| Latte caldo | 85 · Chicca | latte | drink, caldo |
| Acqua calda | 85 · Chicca | acqua bollente, solo acqua calda, acqua calda per la tisana | drink, caldo |
| Sprite | 85 · Chicca | — | drink |
| Gatorade | 85 · Chicca | powerade | drink |
| Lemonsoda | 85 · Chicca | lemon soda | drink |
| Aranciata | 85 · Chicca | aranciata san pellegrino, san pellegrino | drink |
| Chinotto | 85 · Chicca | — | drink |
| Kinder Cereali | 85 · Chicca | cereali kinder | snack |
| Duplo | 85 · Chicca | — | snack |
| Oro Saiwa | 85 · Chicca | oro saiwa, biscotti saiwa | snack |
| Fonzies | 85 · Chicca | — | snack |
| Schiacciatine | 85 · Chicca | schiacciatine mulino bianco | snack |
| Mentos | 85 · Chicca | — | snack |
| Fiesta | 85 · Chicca | fiesta ferrero | snack |
| Bounty | 85 · Chicca | — | snack |
| Lion | 85 · Chicca | — | snack |
| Pocket Coffee | 85 · Chicca | pocket coffe | snack |
| Frutta secca | 85 · Chicca | mandorle, arachidi, noccioline, anacardi, mix di frutta secca | snack |
| Tramezzino | 85 · Chicca | tramezzini, panino, sandwich, toast | snack |

Trappola: schiscetta, pranzo al sacco, baracchino → «La schiscetta te la porti da casa: dalla macchinetta non esce.»

Trappola: birra, spritz, vino, alcol, negroni → «Magari. Alla macchinetta niente alcol.»

### Tipi di internship (72 risposte)

Domande:

- Dimmi un tipo di internship — regola: (il settore o il ruolo, non l’azienda); solo etichetta `ruolo`
- Dimmi un tipo di internship — regola: (niente IB né consulting); solo etichetta `ruolo`
- Dimmi una divisione o un team di una banca d’investimento — solo etichetta `ib`
- Dimmi un formato di internship — regola: (la durata o il periodo, non il settore); solo etichetta `formato`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Investment Banking | 10 · Banale | ib, ibd, investment banking, banca d investimento, banking | ruolo |
| Consulting | 10 · Banale | consulenza, management consulting, strategy consulting, consulenza strategica, consulenza direzionale | ruolo |
| M&A | 10 · Banale | m&a, mergers and acquisitions, fusioni e acquisizioni, m e a | ruolo, ib |
| Summer internship | 10 · Banale | summer, stage estivo, internship estiva, summer analyst | formato |
| Private Equity | 30 · Comune | pe | ruolo |
| Marketing | 30 · Comune | digital marketing, marketing digitale | ruolo |
| Audit | 30 · Comune | revisione, revisione contabile, auditing, revisione di bilancio | ruolo |
| Sales & Trading | 30 · Comune | s&t, sales and trading, trading, markets, global markets | ruolo, ib |
| Asset Management | 30 · Comune | am, gestione patrimoniale, asset manager | ruolo, ib |
| Equity Research | 30 · Comune | er, ricerca azionaria | ruolo, ib |
| ECM | 30 · Comune | equity capital markets | ib |
| DCM | 30 · Comune | debt capital markets | ib |
| Stage curriculare | 30 · Comune | curriculare, tirocinio curriculare, stage con crediti | formato |
| Off-cycle | 30 · Comune | off cycle, off cycle internship, offcycle | formato |
| Spring week | 30 · Comune | spring insight, spring insight week, spring weeks, spring | formato |
| Transaction Services | 60 · Rara | ts, tas, transaction advisory, transaction advisory services, due diligence | ruolo |
| Corporate Finance | 60 · Rara | finanza aziendale, corporate finance advisory | ruolo |
| Venture Capital | 60 · Rara | vc | ruolo |
| Hedge Fund | 60 · Rara | hf, hedge funds | ruolo |
| Data Science | 60 · Rara | data analytics, data analyst, data scientist, analytics, business analytics | ruolo |
| Strategy | 60 · Rara | corporate strategy, strategia, strategia aziendale | ruolo |
| Risorse umane | 60 · Rara | hr, human resources, talent acquisition, recruiting, people | ruolo |
| Sales | 60 · Rara | commerciale, vendite, area commerciale | ruolo |
| Comunicazione | 60 · Rara | pr, public relations, ufficio stampa, communication, communications | ruolo |
| ESG | 60 · Rara | sostenibilita, sustainability, csr | ruolo |
| Startup | 60 · Rara | start up, stage in startup, startup internship | ruolo |
| Moda e lusso | 60 · Rara | moda, lusso, luxury, fashion, fashion and luxury | ruolo |
| Private Banking | 60 · Rara | wealth management, private banker, gestione patrimoni, wm | ruolo, ib |
| Risk Management | 60 · Rara | risk, rischio, gestione del rischio, risk manager | ruolo, ib |
| Leveraged Finance | 60 · Rara | levfin, lev fin, leveraged | ib |
| Restructuring | 60 · Rara | ristrutturazioni, ristrutturazione, rx | ruolo, ib |
| Coverage | 60 · Rara | industry coverage, industry group, country coverage | ib |
| Corporate Banking | 60 · Rara | corporate bank | ib |
| Winter internship | 60 · Rara | winter, stage invernale | formato |
| Stage extracurriculare | 60 · Rara | extracurriculare, tirocinio extracurriculare, stage dopo la laurea | formato |
| Part-time | 60 · Rara | part time, stage part time | formato |
| Stage all’estero | 60 · Rara | estero, internship abroad, stage estero, abroad | formato |
| Business Development | 85 · Chicca | bd, biz dev, sviluppo commerciale | ruolo |
| Product Management | 85 · Chicca | product manager, product | ruolo |
| Brand Management | 85 · Chicca | brand manager, brand | ruolo |
| Supply Chain | 85 · Chicca | logistica, procurement, acquisti, operations e supply chain | ruolo |
| Controlling | 85 · Chicca | controllo di gestione, fp&a, fpa, financial planning and analysis, controller | ruolo |
| Tax | 85 · Chicca | fiscale, tax advisory, consulenza fiscale, tasse | ruolo |
| Legal | 85 · Chicca | legale, ufficio legale, studio legale, law firm | ruolo |
| Software Engineering | 85 · Chicca | software engineer, swe, developer, sviluppatore, programmatore | ruolo |
| Public Policy | 85 · Chicca | policy, istituzioni, public sector, settore pubblico, pubblica amministrazione, government | ruolo |
| Corporate Development | 85 · Chicca | corp dev, corporate development | ruolo |
| Assicurazioni | 85 · Chicca | insurance, assicurativo, settore assicurativo | ruolo |
| Non profit | 85 · Chicca | ong, ngo, no profit, terzo settore, charity | ruolo |
| Real Estate | 85 · Chicca | immobiliare, re | ruolo, ib |
| Credit | 85 · Chicca | credito, private credit, credit analyst | ruolo, ib |
| Quant | 85 · Chicca | strats, quantitative, quant analyst, quantitative research | ruolo, ib |
| Compliance | 85 · Chicca | — | ruolo, ib |
| Operations | 85 · Chicca | back office, middle office, ops | ruolo, ib |
| FIG | 85 · Chicca | financial institutions group, financial institutions | ib |
| TMT | 85 · Chicca | technology media and telecom, technology media telecom | ib |
| Financial Sponsors | 85 · Chicca | sponsors, fsg, financial sponsor group | ib |
| Consumer & Retail | 85 · Chicca | consumer and retail, consumer, retail, crg | ib |
| Industrials | 85 · Chicca | industrial, industriali | ib |
| Structuring | 85 · Chicca | strutturazione | ib |
| Insight day | 85 · Chicca | insight days, discovery day, open day aziendale | formato |
| Virtual internship | 85 · Chicca | virtual, forage, job simulation, virtual experience | formato |
| Da remoto | 85 · Chicca | remote, remoto, smart working, remote internship | formato |
| Healthcare | 100 · 30 e lode | healthcare coverage, health care | ib |
| Energy | 100 · 30 e lode | natural resources, power and utilities, energia, power & utilities | ib |
| Acquisition Finance | 100 · 30 e lode | acquisition finance | ib |
| Transaction Banking | 100 · 30 e lode | global transaction banking, gtb | ib |
| Investor Relations | 100 · 30 e lode | ir, relazioni con gli investitori | ruolo |
| Family Office | 100 · 30 e lode | — | ruolo |
| Trade Marketing | 100 · 30 e lode | — | ruolo |
| Think tank | 100 · 30 e lode | — | ruolo |
| Placement year | 100 · 30 e lode | industrial placement, year in industry, sandwich year, gap year in azienda | formato |

Trappola: mckinsey, bcg, bain, goldman sachs, goldman, jp morgan, jpmorgan, morgan stanley, deloitte, pwc, kpmg, ey, unicredit, intesa, intesa sanpaolo, mediobanca, loreal, l oreal, amazon, google → «Quella è un’azienda: qui serve il tipo di internship.»

Trappola: graduate program, graduate, grad scheme, graduate programme → «Il graduate program è già un lavoro, non un’internship.»

Trappola: erasmus, exchange, double degree, doppia laurea → «Quello è un periodo all’estero per studiare, non un’internship.»

### Lingue (34 risposte)

Domande:

- Dimmi una lingua che si studia in Bocconi — solo etichetta `lingua`
- Dimmi una lingua che si studia in Bocconi — regola: (non inglese, francese, spagnolo o tedesco); solo etichetta `lingua`
- Dimmi una certificazione di lingua — regola: (di qualsiasi lingua); solo etichetta `cert`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Inglese | 10 · Banale | english, business english | lingua |
| Spagnolo | 10 · Banale | spanish, espanol, castigliano | lingua |
| Francese | 10 · Banale | french, francais | lingua |
| IELTS | 10 · Banale | ielts academic | cert |
| TOEFL | 10 · Banale | toefl ibt | cert |
| Tedesco | 30 · Comune | german, deutsch | lingua |
| Italiano | 30 · Comune | italian, italiano per stranieri, italian for foreigners | lingua |
| Cinese | 30 · Comune | chinese, mandarino, cinese mandarino, mandarin | lingua |
| Cambridge C1 Advanced | 30 · Comune | cae, c1 advanced, cambridge advanced, cambridge c1, advanced | cert |
| Cambridge B2 First | 30 · Comune | fce, b2 first, first certificate, cambridge b2, cambridge first, first | cert |
| DELF | 30 · Comune | delf b2, delf b1, delf c1 | cert |
| DELE | 30 · Comune | dele b2, dele b1, dele c1 | cert |
| Goethe-Zertifikat | 30 · Comune | goethe, goethe zertifikat, goethe institut | cert |
| Arabo | 60 · Rara | arabic | lingua |
| Russo | 60 · Rara | russian | lingua |
| Portoghese | 60 · Rara | portuguese, portugues, brasiliano | lingua |
| Giapponese | 60 · Rara | japanese | lingua |
| Cambridge C2 Proficiency | 60 · Rara | cpe, c2 proficiency, cambridge c2, proficiency | cert |
| DALF | 60 · Rara | dalf c1, dalf c2 | cert |
| HSK | 60 · Rara | hsk1, hsk 1, hsk 2, hsk 3 | cert |
| JLPT | 60 · Rara | jlpt n5, jlpt n4, jlpt n3 | cert |
| Duolingo English Test | 60 · Rara | duolingo, det | cert |
| PTE Academic | 85 · Chicca | pte, pearson | cert |
| TOEIC | 85 · Chicca | — | cert |
| Trinity | 85 · Chicca | trinity ise, ise | cert |
| TestDaF | 85 · Chicca | test daf | cert |
| SIELE | 85 · Chicca | — | cert |
| CILS | 85 · Chicca | — | cert |
| CELI | 85 · Chicca | — | cert |
| ILA | 100 · 30 e lode | ila a1, certificazione ila | cert |
| TORFL | 100 · 30 e lode | trki | cert |
| PLIDA | 100 · 30 e lode | — | cert |
| CELPE-Bras | 100 · 30 e lode | celpe bras, celpe | cert |
| CAPLE | 100 · 30 e lode | ciple, deple, diple | cert |

Trappola: latino, greco, greco antico, latin, ancient greek → «Latino e greco sono rimasti al liceo.»

Trappola: excel, python, r, sql, matlab, stata, java, c++ → «Quella non è una lingua, anche se in Bocconi la parlano tutti.»

Trappola: gmat, gre, sat, tolc, cfa, ecdl, test bocconi → «Quella non è una certificazione di lingua.»

### Formule di Excel (77 risposte)

Domande:

- Dimmi una formula di Excel
- Dimmi una formula di Excel — regola: (niente SOMMA, MEDIA, SE o CERCA.VERT)
- Dimmi una formula di Excel per la finanza — solo etichetta `fin`
- Dimmi una formula di Excel per la statistica — solo etichetta `stat`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| SOMMA (SUM) | 10 · Banale | somma, sum, somma automatica, autosum | base |
| MEDIA (AVERAGE) | 10 · Banale | media, average | stat |
| SE (IF) | 10 · Banale | se, if | base |
| CERCA.VERT (VLOOKUP) | 10 · Banale | cerca.vert, cerca vert, vlookup, cercavert | base |
| MAX | 30 · Comune | massimo | stat |
| MIN | 30 · Comune | minimo | stat |
| CONTA.SE (COUNTIF) | 30 · Comune | conta.se, conta se, countif | base |
| SOMMA.SE (SUMIF) | 30 · Comune | somma.se, somma se, sumif | base |
| CERCA.X (XLOOKUP) | 30 · Comune | cerca.x, cerca x, xlookup, cercax | base |
| VAN (NPV) | 30 · Comune | van, npv, valore attuale netto, net present value | fin |
| TIR.COST (IRR) | 30 · Comune | tir.cost, tir cost, irr, tir, tasso interno di rendimento, internal rate of return | fin |
| INDICE e CONFRONTA (INDEX MATCH) | 30 · Comune | indice confronta, index match, index e match, indice + confronta, index+match | base |
| SOMMA.PIÙ.SE (SUMIFS) | 60 · Rara | somma.più.se, somma più se, sumifs, somma piu se | base |
| CONTA.PIÙ.SE (COUNTIFS) | 60 · Rara | conta.più.se, conta più se, countifs, conta piu se | base |
| MEDIA.SE (AVERAGEIF) | 60 · Rara | media.se, media se, averageif | stat |
| CONTA.VALORI (COUNTA) | 60 · Rara | conta.valori, conta valori, counta | base |
| CONTA.NUMERI (COUNT) | 60 · Rara | conta.numeri, conta numeri, count, conta | base |
| INDICE (INDEX) | 60 · Rara | indice, index | base |
| CONFRONTA (MATCH) | 60 · Rara | confronta, match | base |
| CERCA.ORIZZ (HLOOKUP) | 60 · Rara | cerca.orizz, cerca orizz, hlookup | base |
| SE.ERRORE (IFERROR) | 60 · Rara | se.errore, se errore, iferror | base |
| E (AND) | 60 · Rara | e, and | base |
| O (OR) | 60 · Rara | o, or | base |
| ARROTONDA (ROUND) | 60 · Rara | arrotonda, round | base |
| CONCATENA (CONCATENATE) | 60 · Rara | concatena, concatenate, concat, concatenare | base |
| RATA (PMT) | 60 · Rara | rata, pmt | fin |
| MEDIANA (MEDIAN) | 60 · Rara | mediana, median | stat |
| DEV.ST (STDEV) | 60 · Rara | dev.st, dev st, stdev, deviazione standard, dev st c, stdev.s, dev.st.c | stat |
| MATR.SOMMA.PRODOTTO (SUMPRODUCT) | 60 · Rara | matr.somma.prodotto, matr somma prodotto, sumproduct, sommaprodotto | base, fin |
| OGGI (TODAY) | 60 · Rara | oggi, today | base |
| SINISTRA (LEFT) | 60 · Rara | sinistra, left | base |
| VAL.FUT (FV) | 85 · Chicca | val.fut, val fut, fv, valore futuro, future value | fin |
| VA (PV) | 85 · Chicca | va, pv, valore attuale, present value | fin |
| TASSO (RATE) | 85 · Chicca | tasso, rate | fin |
| NUM.RATE (NPER) | 85 · Chicca | num.rate, num rate, nper | fin |
| VAN.X (XNPV) | 85 · Chicca | van.x, van x, xnpv | fin |
| TIR.X (XIRR) | 85 · Chicca | tir.x, tir x, xirr | fin |
| VAR | 85 · Chicca | varianza, var.c, var.s | stat |
| CORRELAZIONE (CORREL) | 85 · Chicca | correlazione, correl | stat |
| COVARIANZA (COVARIANCE) | 85 · Chicca | covarianza, covariance, covarianza.c, covariance.s, covar | stat |
| PENDENZA (SLOPE) | 85 · Chicca | pendenza, slope | stat |
| INTERCETTA (INTERCEPT) | 85 · Chicca | intercetta, intercept | stat |
| DISTRIB.NORM (NORM.DIST) | 85 · Chicca | distrib.norm, distrib norm, norm.dist, norm dist, distrib norm n, normdist | stat |
| INV.NORM (NORM.INV) | 85 · Chicca | inv.norm, inv norm, norm.inv, norm inv, norminv | stat |
| PERCENTILE | 85 · Chicca | — | stat |
| QUARTILE | 85 · Chicca | — | stat |
| MODA (MODE) | 85 · Chicca | moda, mode, moda.sngl | stat |
| RANGO (RANK) | 85 · Chicca | rango, rank | stat |
| ADESSO (NOW) | 85 · Chicca | adesso, now | base |
| DATA (DATE) | 85 · Chicca | data, date | base |
| ANNO (YEAR) | 85 · Chicca | anno, year | base |
| DESTRA (RIGHT) | 85 · Chicca | destra, right | base |
| STRINGA.ESTRAI (MID) | 85 · Chicca | stringa.estrai, stringa estrai, mid | base |
| LUNGHEZZA (LEN) | 85 · Chicca | lunghezza, len | base |
| ANNULLA.SPAZI (TRIM) | 85 · Chicca | annulla.spazi, annulla spazi, trim | base |
| SCARTO (OFFSET) | 85 · Chicca | scarto, offset | base |
| CASUALE (RAND) | 85 · Chicca | casuale, rand | stat |
| PIÙ.SE (IFS) | 85 · Chicca | più.se, più se, ifs, piu se | base |
| FILTRO (FILTER) | 85 · Chicca | filtro, filter | base |
| UNICI (UNIQUE) | 85 · Chicca | unici, unique | base |
| ORDINA (SORT) | 85 · Chicca | ordina, sort | base |
| TESTO (TEXT) | 85 · Chicca | testo, text | base |
| REGR.LIN (LINEST) | 100 · 30 e lode | regr.lin, regr lin, linest, regressione lineare | stat |
| INDIRETTO (INDIRECT) | 100 · 30 e lode | indiretto, indirect | base |
| MATR.PRODOTTO (MMULT) | 100 · 30 e lode | matr.prodotto, matr prodotto, mmult | stat |
| MATR.INVERSA (MINVERSE) | 100 · 30 e lode | matr.inversa, matr inversa, minverse | stat |
| CASUALE.TRA (RANDBETWEEN) | 100 · 30 e lode | casuale.tra, casuale tra, randbetween | stat |
| GRANDE (LARGE) | 100 · 30 e lode | grande, large | stat |
| PICCOLO (SMALL) | 100 · 30 e lode | piccolo, small | stat |
| SCEGLI (CHOOSE) | 100 · 30 e lode | scegli, choose | base |
| LET | 100 · 30 e lode | — | base |
| LAMBDA | 100 · 30 e lode | — | base |
| MAIUSC (UPPER) | 100 · 30 e lode | maiusc, upper | base |
| AMMORT.COST (SLN) | 100 · 30 e lode | ammort.cost, ammort cost, sln, ammortamento | fin |
| PREZZO (PRICE) | 100 · 30 e lode | prezzo, price | fin |
| REND (YIELD) | 100 · 30 e lode | rend, yield, rendimento | fin |
| DURATA (DURATION) | 100 · 30 e lode | durata, duration | fin |

Trappola: pivot, tabella pivot, pivot table, grafico, macro, vba, ricerca obiettivo, goal seek, risolutore, solver, ctrl c, ctrl v, ctrl z, copia incolla → «Quello si fa in Excel, ma non è una formula.»

### Software e linguaggi (44 risposte)

Domande:

- Dimmi un software che si usa nei corsi Bocconi — regola: (programmi, linguaggi o banche dati); solo etichetta `sw`
- Dimmi un linguaggio di programmazione che si usa in Bocconi — solo etichetta `code`
- Dimmi un software o una banca dati per la finanza — solo etichetta `fin`
- Dimmi un software che si usa nei corsi Bocconi — regola: (niente Excel, Python o R); solo etichetta `sw`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Excel | 10 · Banale | microsoft excel, fogli di calcolo, spreadsheet | sw |
| Python | 10 · Banale | py, python 3 | sw, code |
| R | 10 · Banale | linguaggio r, r language, r studio, rstudio | sw, code |
| ChatGPT | 15 · Furbetto | chat gpt, gpt, openai, claude, copilot, gemini, intelligenza artificiale, ai | sw |
| Stata | 30 · Comune | — | sw, code |
| MATLAB | 30 · Comune | matlab | sw, code |
| SQL | 30 · Comune | mysql, postgresql, postgres, sqlite | sw, code |
| Bloomberg | 30 · Comune | bloomberg terminal, terminale bloomberg | sw, fin |
| PowerPoint | 30 · Comune | power point, ppt | sw |
| Word | 60 · Rara | microsoft word | sw |
| Jupyter | 60 · Rara | jupyter notebook, jupyterlab, notebook | sw |
| Google Colab | 60 · Rara | colab | sw |
| Visual Studio Code | 60 · Rara | vs code, vscode, visual studio | sw |
| Tableau | 60 · Rara | — | sw |
| Power BI | 60 · Rara | powerbi | sw |
| Julia | 60 · Rara | — | sw, code |
| GitHub | 60 · Rara | git | sw |
| LaTeX | 60 · Rara | latex, overleaf | sw |
| Wolfram Alpha | 60 · Rara | wolfram, wolframalpha | sw |
| Java | 85 · Chicca | — | sw, code |
| C++ | 85 · Chicca | cpp, c plus plus | sw, code |
| JavaScript | 85 · Chicca | js | sw, code |
| HTML | 85 · Chicca | html css, css | sw |
| SAS | 85 · Chicca | — | sw, code |
| SPSS | 85 · Chicca | ibm spss | sw |
| EViews | 85 · Chicca | e views, eviews | sw |
| Anaconda | 85 · Chicca | spyder | sw |
| VBA | 85 · Chicca | visual basic, macro excel | sw, code |
| Refinitiv | 85 · Chicca | eikon, refinitiv eikon, lseg, lseg workspace, thomson reuters | sw, fin |
| Capital IQ | 85 · Chicca | capiq, cap iq, s&p capital iq | sw, fin |
| FactSet | 85 · Chicca | fact set | sw, fin |
| Orbis | 85 · Chicca | bureau van dijk, bvd | sw, fin |
| AIDA | 85 · Chicca | — | sw, fin |
| PitchBook | 85 · Chicca | pitch book | sw, fin |
| Morningstar | 85 · Chicca | — | sw, fin |
| Mathematica | 100 · 30 e lode | wolfram mathematica | sw, code |
| Gretl | 100 · 30 e lode | — | sw |
| Minitab | 100 · 30 e lode | — | sw |
| Datastream | 100 · 30 e lode | refinitiv datastream | sw, fin |
| WRDS | 100 · 30 e lode | wharton research data services | sw, fin |
| Compustat | 100 · 30 e lode | — | sw, fin |
| CRSP | 100 · 30 e lode | — | sw, fin |
| Mergermarket | 100 · 30 e lode | merger market | sw, fin |
| Dealogic | 100 · 30 e lode | — | sw, fin |

Trappola: blackboard, you@b, youb, teams, outlook, whatsapp → «Quella è un’app per stare in Bocconi, non un software dei corsi.»

### App e siti (38 risposte)

Domande:

- Dimmi un’app o un sito che usa ogni bocconiano
- Dimmi un’app o un sito della Bocconi — regola: (quelli dell’università); solo etichetta `uff`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| yoU@B | 10 · Banale | you@b, youatb, you at b, youb, you b, agenda dello studente, you@b pro, youb pro | uff |
| Blackboard | 10 · Banale | bboard, bb, blackboard learn | uff |
| WhatsApp | 10 · Banale | gruppi whatsapp, gruppo del corso, whatsapp | — |
| ChatGPT | 15 · Furbetto | chat gpt, gpt, claude, gemini, copilot | — |
| Sito della Bocconi | 30 · Comune | unibocconi, unibocconi.it, sito bocconi, sito unibocconi | uff |
| Outlook | 30 · Comune | mail bocconi, email bocconi, posta bocconi, studbocconi, mail, email, posta | uff |
| Microsoft Teams | 30 · Comune | teams | uff |
| LinkedIn | 30 · Comune | linkedin | — |
| Instagram | 30 · Comune | insta, ig | — |
| Satispay | 30 · Comune | — | — |
| Egea | 60 · Rara | libreria egea, egea online, bocconi university press | uff |
| Career Service | 60 · Rara | career service, bocconi career service, career portal, jobs and internships, career | uff |
| Google Drive | 60 · Rara | drive, google docs | — |
| Telegram | 60 · Rara | — | — |
| Wooclap | 60 · Rara | — | — |
| Notion | 60 · Rara | — | — |
| Studocu | 60 · Rara | stu docu | — |
| Docsity | 60 · Rara | — | — |
| GoodNotes | 60 · Rara | good notes | — |
| Zoom | 60 · Rara | — | — |
| Financial Times | 60 · Rara | ft, ft.com | — |
| Quizlet | 85 · Chicca | — | — |
| Kahoot | 85 · Chicca | kahoot! | — |
| Mentimeter | 85 · Chicca | menti | — |
| Discord | 85 · Chicca | — | — |
| Deliveroo | 85 · Chicca | — | — |
| Glovo | 85 · Chicca | — | — |
| Too Good To Go | 85 · Chicca | toogoodtogo, tgtg | — |
| Notability | 85 · Chicca | — | — |
| Anki | 85 · Chicca | — | — |
| Glassdoor | 85 · Chicca | — | — |
| Investopedia | 85 · Chicca | — | — |
| Il Sole 24 Ore | 85 · Chicca | sole 24 ore, il sole, sole24ore | — |
| Yahoo Finance | 85 · Chicca | — | — |
| TradingView | 85 · Chicca | trading view | — |
| Duolingo | 85 · Chicca | — | — |
| Forage | 85 · Chicca | theforage | — |
| Wall Street Oasis | 100 · 30 e lode | wso | — |

Trappola: excel, python, stata, matlab, bloomberg → «Quello è un software dei corsi: qui servono app e siti di tutti i giorni.»

### Come arrivare in Bocconi (36 risposte)

Domande:

- Dimmi come si arriva in Bocconi — regola: (un mezzo, una linea o una fermata)
- Dimmi una linea per arrivare in Bocconi — regola: (metro, tram, bus o treno); solo etichetta `linea`
- Dimmi una fermata dove scendere per la Bocconi — solo etichetta `fermata`
- Dimmi un mezzo in sharing per arrivare in Bocconi — solo etichetta `sharing`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Tram 9 | 10 · Banale | 9, il 9, tram nove, nove | linea |
| Porta Romana | 10 · Banale | fermata porta romana, metro porta romana | fermata |
| BikeMi | 10 · Banale | bike mi | sharing |
| Lime | 10 · Banale | — | sharing |
| A piedi | 15 · Furbetto | camminando, walking, a piedi, di corsa, correndo | — |
| M3 (linea gialla) | 30 · Comune | m3, metro gialla, linea gialla, gialla, metro 3 | linea |
| M2 (linea verde) | 30 · Comune | m2, metro verde, linea verde, verde, metro 2 | linea |
| M4 (linea blu) | 30 · Comune | m4, metro blu, linea blu, blu, metro 4 | linea |
| Fermata Via Bocconi | 30 · Comune | via bocconi, fermata bocconi, bocconi sarfatti | fermata |
| Porta Genova | 30 · Comune | fermata porta genova, metro porta genova | fermata |
| Dott | 30 · Comune | tier, tier dott | sharing |
| Bicicletta | 30 · Comune | bici, bike, in bici, bicicletta propria | — |
| Monopattino | 30 · Comune | monopattino elettrico, e-scooter, monopattini | — |
| Tram 15 | 60 · Rara | 15, il 15, tram quindici | linea |
| Bus 71 | 60 · Rara | 71, il 71, autobus 71 | linea |
| Crocetta | 60 · Rara | fermata crocetta, metro crocetta | fermata |
| Piazza Tricolore | 60 · Rara | tricolore, fermata tricolore | fermata |
| RideMovi | 60 · Rara | ride movi, movi, mobike | sharing |
| Enjoy | 60 · Rara | enjoy car sharing | sharing |
| Macchina | 60 · Rara | auto, car, in macchina, automobile | — |
| Motorino | 60 · Rara | scooter, moto, vespa, in moto | — |
| Taxi | 60 · Rara | — | — |
| Uber | 60 · Rara | — | — |
| Car sharing | 60 · Rara | carsharing | — |
| Bus 79 | 85 · Chicca | 79, il 79, autobus 79 | linea |
| Bus 59 | 85 · Chicca | 59, il 59, autobus 59 | linea |
| S9 | 85 · Chicca | treno s9, suburbana s9, linea s9 | linea |
| Castelbarco | 85 · Chicca | viale toscana, toscana castelbarco, fermata castelbarco | fermata |
| Milano Tibaldi | 85 · Chicca | tibaldi, stazione tibaldi | fermata |
| Bird | 85 · Chicca | — | sharing |
| Cooltra | 85 · Chicca | — | sharing |
| MiMoto | 85 · Chicca | mi moto | sharing |
| Acciona | 85 · Chicca | acciona moto | sharing |
| Share Now | 85 · Chicca | sharenow, car2go | sharing |
| Zity | 85 · Chicca | — | sharing |
| Bus 167 | 100 · 30 e lode | 167, il 167, autobus 167 | linea |

Trappola: m1, metro rossa, linea rossa, rossa, m5, metro lilla, linea lilla, lilla → «Quella metro non passa vicino alla Bocconi: dovresti cambiare.»

Trappola: elicottero, jet privato, limousine, autista → «Così ci arrivano solo quelli sul muro delle donazioni.»

### Schiscetta (44 risposte)

Domande:

- Dimmi cosa c’è nella schiscetta del bocconiano
- Dimmi un primo da portare nella schiscetta — solo etichetta `primo`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Pasta al pesto | 10 · Banale | pesto, pasta pesto, pasta col pesto, trofie al pesto | primo |
| Pasta al pomodoro | 10 · Banale | pasta al sugo, pasta pomodoro, pasta col pomodoro, pasta al pomodoro, pasta sugo, pasta in bianco | primo |
| Riso e pollo | 10 · Banale | pollo e riso, riso pollo, pollo riso, riso con pollo | primo |
| Avanzi della cena | 15 · Furbetto | avanzi, avanzi di ieri, gli avanzi, avanzi della mamma, quello che c era in frigo, avanzi del giorno prima | — |
| Insalata di riso | 30 · Comune | riso freddo | primo |
| Pasta fredda | 30 · Comune | insalata di pasta, pasta fredda | primo |
| Pasta al ragù | 30 · Comune | ragu, pasta al ragu, bolognese, pasta alla bolognese | primo |
| Pasta col tonno | 30 · Comune | pasta tonno, pasta al tonno | primo |
| Lasagne | 30 · Comune | lasagna | primo |
| Cotoletta | 30 · Comune | cotoletta alla milanese, milanese, cotolette | secondo |
| Petto di pollo | 30 · Comune | pollo, pollo alla piastra, pollo grigliato | secondo |
| Insalata | 30 · Comune | insalatona, insalata mista | — |
| Panino | 30 · Comune | sandwich, toast, panino fatto in casa | — |
| Pasta al forno | 60 · Rara | pasta forno, timballo | primo |
| Pasta alla carbonara | 60 · Rara | carbonara | primo |
| Pasta con le zucchine | 60 · Rara | pasta zucchine, pasta alle zucchine | primo |
| Risotto | 60 · Rara | risotto alla milanese | primo |
| Couscous | 60 · Rara | cous cous, cuscus | primo |
| Insalata di farro | 60 · Rara | farro | primo |
| Poke | 60 · Rara | poke bowl, bowl, poke fatto in casa | — |
| Polpette | 60 · Rara | polpette al sugo | secondo |
| Frittata | 60 · Rara | omelette | secondo |
| Parmigiana | 60 · Rara | parmigiana di melanzane | secondo |
| Verdure grigliate | 60 · Rara | verdure, zucchine grigliate, melanzane grigliate | secondo |
| Caprese | 60 · Rara | mozzarella e pomodoro, mozzarella | secondo |
| Bresaola | 60 · Rara | bresaola e rucola, bresaola rucola grana | secondo |
| Piadina | 60 · Rara | piada | — |
| Frutta | 60 · Rara | mela, banana, frutta tagliata | — |
| Gnocchi | 85 · Chicca | gnocchi al pomodoro | primo |
| Pasta e fagioli | 85 · Chicca | — | primo |
| Frittata di pasta | 85 · Chicca | — | primo |
| Pasta e broccoli | 85 · Chicca | pasta con i broccoli, orecchiette alle cime di rapa, orecchiette | primo |
| Quinoa | 85 · Chicca | insalata di quinoa | primo |
| Minestrone | 85 · Chicca | zuppa, vellutata, minestra | primo |
| Legumi | 85 · Chicca | ceci, lenticchie, fagioli, insalata di ceci | secondo |
| Uova sode | 85 · Chicca | uova, uovo sodo, uovo | secondo |
| Salmone | 85 · Chicca | salmone al forno | secondo |
| Pollo al curry | 85 · Chicca | curry, riso al curry | secondo |
| Tofu | 85 · Chicca | — | secondo |
| Hummus | 85 · Chicca | hummus e verdure | — |
| Wrap | 85 · Chicca | tortilla | — |
| Yogurt | 85 · Chicca | yogurt greco | — |
| Burrito | 100 · 30 e lode | — | — |
| Tagliata | 100 · 30 e lode | tagliata di manzo | secondo |

Trappola: mensa, panino del bar, bar, mensa bocconi, deliveroo, glovo → «Quella non è una schiscetta: la schiscetta te la porti da casa.»

### Supermercati (8 risposte)

Domande:

- Dimmi un supermercato vicino alla Bocconi — regola: (la catena basta)

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Carrefour Express | 10 · Banale | carrefour, carrefour express porta vigentina, carrefour express cosseria | — |
| Pam | 10 · Banale | pam local, pam panorama, pam sabotino, pam porta vigentina | — |
| Esselunga | 30 · Comune | esselunga de angeli, laesse, la esse | — |
| Ok Sigma | 60 · Rara | sigma, oksigma, sigma viale bligny | — |
| Conad | 60 · Rara | conad tuday, tuday, conad castelbarco | — |
| NaturaSì | 60 · Rara | naturasi, natura si, naturasi porta lodovica | — |
| Unes | 85 · Chicca | u2, unes giulio romano | — |
| Il Viaggiator Goloso | 100 · 30 e lode | viaggiator goloso | — |

### Cose da portare all’esame (31 risposte)

Domande:

- Dimmi una cosa da portarsi a un esame
- Dimmi una cosa da portarsi a un esame — regola: (niente penna, calcolatrice o documento)

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Penna | 10 · Banale | biro, penne, penna nera, penna blu, bic, pilot | — |
| Calcolatrice | 10 · Banale | calcolatrice scientifica, casio, calcolatrice casio, calcolatrice non programmabile | — |
| Documento d’identità | 10 · Banale | carta d identita, documento, passaporto, id, carta di identita, documento di identita | — |
| Acqua | 10 · Banale | bottiglietta, bottiglia d acqua, acqua naturale | — |
| Fortuna | 15 · Furbetto | culo, tanta fortuna, la fortuna, speranza, preghiera | — |
| Ansia | 15 · Furbetto | l ansia, stress, panico, agitazione | — |
| Cervello | 15 · Furbetto | il cervello, testa, la testa, neuroni | — |
| Tessera Bocconi | 30 · Comune | tessera universitaria, badge, bocconi card, tesserino, student card, tessera | — |
| Matita | 30 · Comune | matite, portamine | — |
| Gomma | 30 · Comune | gomma da cancellare, gomme | — |
| Orologio | 30 · Comune | orologio da polso | — |
| Cioccolato | 30 · Comune | cioccolata, barretta di cioccolato, cioccolatino, kinder | — |
| Borraccia | 30 · Comune | — | — |
| Caffè | 30 · Comune | caffe, un caffe, caffe prima dell esame | — |
| Evidenziatore | 60 · Rara | evidenziatori | — |
| Righello | 60 · Rara | riga, squadretta | — |
| Correttore | 60 · Rara | bianchetto, scolorina, penna cancellabile, frixion | — |
| Fazzoletti | 60 · Rara | kleenex, fazzoletto | — |
| Caramelle | 60 · Rara | caramella, mentine, gomme da masticare, chewing gum | — |
| Codice civile | 60 · Rara | codice, codici, codice commentato, codice penale, costituzione | — |
| Formulario | 60 · Rara | cheat sheet, foglio delle formule, formula sheet, foglio formule | — |
| Laptop | 60 · Rara | pc, computer, portatile, computer portatile | — |
| Occhiali | 60 · Rara | occhiali da vista | — |
| Felpa | 60 · Rara | maglione, cardigan, giacca, sciarpa | — |
| Tavole statistiche | 85 · Chicca | tavole, tavole della normale, tavola della t, tavole della t di student, tavole della chi quadro | — |
| Caricabatterie | 85 · Chicca | caricatore, caricabatteria, power bank, powerbank | — |
| Tappi per le orecchie | 85 · Chicca | tappi, earplugs, tappi orecchie | — |
| Elastico per capelli | 85 · Chicca | elastico, mollette, mollettone, pinza per capelli | — |
| Banana | 85 · Chicca | — | — |
| Portafortuna | 85 · Chicca | amuleto, santino, rosario, cornetto rosso, corno | — |
| Libretto | 100 · 30 e lode | libretto universitario, statino | — |

Trappola: bigliettino, bigliettini, foglietto, cartucce, telefono, cellulare, smartphone, smartwatch, auricolari, airpods, libro, appunti → «Quello all’esame non si può portare. Bel tentativo.»
<!-- risposte:fine -->

## 6. Da dove vengono i dati

| Cosa | Fonte |
|---|---|
| Modello Krillion | [krillion.cc](https://krillion.cc/), [regole](https://dear-passengers.com/play/krillion/) |
| Corsi triennali (nomi nuovi) | [unibocconi.it – Lauree triennali](https://www.unibocconi.it/it/corsi-di-studio/lauree-triennali) |
| Corsi triennali (sigle) | [unibocconi.it – Undergraduate School](https://unibocconi.it/en/about-us/organization/schools/undergraduate-school), documenti SUA dei singoli corsi |
| Esami | [Esami non riconoscibili, trienni 2025-26 (PDF)](https://didattica.unibocconi.it/feed_front/allegati/Esami_non_riconoscibili_Trienni_guida_2025-2620251009102524.pdf), learning outcomes CLEAM 2024-25 |
| Aule e aule studio | [unibocconi.it – Aule](https://www.unibocconi.it/it/campus/edifici-e-aule/aule), [Classrooms (EN)](https://www.unibocconi.it/en/campus/buildings-and-classrooms/classrooms) |
| Aula Foglia | [News Bocconi, 2011](https://www.unibocconi.it/it/news/al-velodromo-unaula-dedicata-ad-antonio-foglia) |
| Aule N38 e N39 | [News Bocconi – "Non chiamatele aule"](https://www.unibocconi.it/it/news/non-chiamatele-aule) |
| Mensa e bar del campus | [unibocconi.it – Punti ristoro](https://www.unibocconi.it/it/entrare-bocconi/corsi-di-laurea-triennale-e-giurisprudenza/agevolazioni/punti-ristoro-aa-2027-28), [Dining areas](https://www.unibocconi.it/en/programs/current-students/dining-areas) |
| Locali dove mangiare vicino | [Food guide di B.Lab](https://s3.blabbocconi.it/guide/GUIDE%20DISCOVERY/FOOD%20GUIDE%20ENG%20(1).pdf), [Wikivoyage – Quartiere Bocconi](https://it.wikivoyage.org/wiki/Quartiere_Bocconi_(Milano)), [Puntarella Rossa](https://www.puntarellarossa.it/2019/10/07/pausa-pranzo-bocconi-milano/), [Conosco un Posto](https://www.conoscounposto.com/pausa-pranzo-bocconi/), [TheFork – Bocconi](https://www.thefork.it/ristoranti/milano-c348156/bocconi-a1165), guida per studenti internazionali, Wanderlog, TripAdvisor |
| Mense, aule studio, serate (aggiunte del 4 dicembre) | Indicazioni di chi studia in Bocconi: Mensa Sarfatti sotto i Leoni, Mensa Rettoria, Bar SDA, Cubi Sarfatti, Rettoria, TOM, Gattopardo, Officine Sbiellate, Patushino, Positano Street, Fahrad |
| Biblioteca | [lib.unibocconi.it](https://lib.unibocconi.it/en/screens/join-library), [Named study rooms](https://lib.unibocconi.it/en/screens/named-study-rooms) |
| Residenze | [unibocconi.it – Alloggi](https://www.unibocconi.it/it/studenti-iscritti/alloggi-campus), [Housing](https://www.unibocconi.it/alloggi) |
| Edifici | [unibocconi.it – Edifici](https://unibocconi.it/en/campus/buildings-and-classrooms/buildings), Wikipedia (Velodromo) |
| Associazioni | [unibocconi.it – Elenco delle associazioni](https://unibocconi.it/it/studenti-iscritti/campus-life/attivita-studentesche/elenco-delle-associazioni) |
| Aperitivo e serate | Zero.eu, Sluurpy, PosDo, Spotahome, Foursquare, Milan Airports (locali entro 500 m dal campus) |
| Modelli e teoremi | Programmi standard dei corsi del primo anno: nessuna fonte Bocconi specifica |
| Aziende per lo stage | Elenco di aziende note: nessuna fonte che confermi gli stage |
| Lauree magistrali | [unibocconi.it – Classi e posti MSc](https://www.unibocconi.it/it/entrare-bocconi/corsi-di-laurea-magistrale/ammissione/classi-e-posti-msc) |
| Exchange | [Brochure exchange triennali 2025-26 (PDF)](https://unibocconi.it/sites/default/files/Brochure%20Undergraduate-2025_26.pdf) |
| Bocconiani famosi | [Wikipedia – Bocconi University](https://en.wikipedia.org/wiki/Bocconi_University), [EduRank](https://edurank.org/uni/bocconi-university/alumni), [Bocconi People](https://unibocconi.it/en/about-us/history-and-identity/history-and-mission/bocconi-people) |
| Professori | [Economics – people](https://economics.unibocconi.eu/people), [Finance – people](https://finance.unibocconi.eu/people), [Elenco docenti](https://didattica.unibocconi.eu/docenti/proff_ord_alfa.php), [Professori emeriti](https://www.unibocconi.it/en/faculty-and-research/faculty/emeritus-professors), [Rettorato](https://www.unibocconi.it/en/about-us/organization/rectorate), [Consiglio di amministrazione](https://www.unibocconi.it/en/about-us/organization/university-board) |
| Muro delle donazioni | [Bocconi Giving – aziende e fondazioni](https://giving.unibocconi.it/en/celebrating-our-donors/corporations-and-foundations), [alumni e privati](https://giving.unibocconi.it/en/celebrating-our-donors/alumni-and-individuals) |
| Sport | [News Bocconi sul Bocconi Sport Center](https://www.unibocconi.it/it/news/lo-sport-bocconi-ha-una-casa-tutta-nuova), [Each their own sport](https://unibocconi.it/en/news/each-their-own-sport), [Bocconi Sport Team – Varsity Teams](https://www.bocconisport.eu/en/root-for-us) |
| Eventi | [Bocconi&Jobs](https://www.unibocconi.it/it/studenti-iscritti/career-services/incontrare-gli-employer/bocconijobs), [Open Day](https://www.unibocconi.it/it/eventi/open-day), news Bocconi |

## 7. Da fare e da verificare

- **Da fare in Supabase** (chi ha la dashboard, nel SQL Editor):
  1. Rilanciare `supabase/schema.sql`: serve perché le partite senza soprannome vengano salvate e contino per la rarità. Non cancella dati.
  2. Nascondere il nome di prova: `update public.plays set hidden = true where name = 'Giacomo villa';`
- **Tutti i pesi** sono stime: con la rarità dal vivo pesano sempre meno.
- **Exchange**: elenco dalla brochure 2025-26; le partnership cambiano ogni anno.
- **Aziende**: elenco di aziende note, non di dove i bocconiani fanno davvero lo stage.
- **Bocconiani famosi**: le fonti mescolano alumni, docenti e chi ha frequentato senza laurearsi. Draghi e Letta sono trappole.
- **Professori**: alcuni nomi (Verona, Marinacci, Maccheroni, Profeta, Pruenster, Zecchina) non sono confermati sulle pagine lette.
- **Muro delle donazioni**: i nomi vengono dall'elenco online di Bocconi Giving, non dal muro vero: vanno controllati con una foto del muro.
- **Sport**: padel, rugby e altri non sono confermati.
- **Corsi**: dal 2027-28 ci sono nomi nuovi; valgono sia le sigle vecchie sia i nomi nuovi, ma non è confermato quale nome nuovo corrisponda a quale sigla.
- **Locali**: aprono e chiudono spesso, vanno ricontrollati.

## 8. Decisioni prese

- Nome **Bokkillion**. Stile pixel e punteggio-orario di Giack; rarità dalla folla, livelli (con Furbetto 15), database e classifica di Mikel.
- Categorie di Mikel + quelle di Giack (professori, muro delle donazioni, più posti dove mangiare, squadre sportive) + le sue correzioni.
- Solo appello del giorno, Classifica e Archivio: niente partita libera né sfida.
- Soprannome facoltativo, chiesto solo a fine appello.
- Pagina iniziale pulita come Krillion, senza testi lunghi; niente libretto durante il gioco.
- Appello #1 = 4 dicembre 2026. Tolta la domanda su sigle e gergo; "Dimmi un bocconiano famoso" senza limiti.
- Dal 13 dicembre 2026 l’appello non ripete le categorie dei 2 giorni prima né le domande uscite negli ultimi 7 giorni (prima ogni giorno era sorteggiato da solo e il 13 era quasi uguale al 12). Gli appelli fino al 12 dicembre restano com’erano.

## 9. Prossimi passi possibili

1. **Rivedere i pesi** con chi studia in Bocconi, a partire da aziende, locali e associazioni.
2. **Più domande per categoria**, così l'appello si ripete meno.
3. **Pagina "Risposte"** come quella di Krillion: cosa hanno risposto tutti negli appelli chiusi.
4. **Stanza multigiocatore** in tempo reale, come le private room di Krillion.
