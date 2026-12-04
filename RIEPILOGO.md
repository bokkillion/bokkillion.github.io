# Bocconillion: riepilogo del progetto

Tutto quello che sappiamo finora sul gioco: da dove nasce, come funziona, come sono costruite categorie e rarità, da dove vengono i dati e cosa resta da verificare.

- **Gioco pubblico**: https://amendolamikel77-afk.github.io/Bokkilion/
- **Anteprima su claude.ai**: https://claude.ai/artifact/Mx64bruVsHWiQbm8Y8cvqB (senza classifica)
- **Codice**: `index.html` (il gioco), `data.js` (categorie, domande, risposte, pesi), `filter.js` (filtro nomi), `config.js` (collegamento al database), `supabase/schema.sql` (database)
- **Versione**: v3 pubblica, 4 dicembre 2026

## 0. Versione pubblica (QR in biblioteca)

- **Sito pubblico**: https://amendolamikel77-afk.github.io/Bokkilion/ (GitHub Pages dalla cartella principale del ramo `main`). Chiunque lo apre senza account.
- **Poster**: `poster/Bocconillion-poster-A4.pdf` (A4 da stampare) e `poster/Bocconillion-QR.png` (solo QR). Il QR porta al sito pubblico. Si rigenerano con `tools/make_poster.py`.
- **Database**: progetto Supabase gratuito `bocconillion` (Irlanda, eu-west-1). Il sito usa solo la chiave pubblica "publishable" in `config.js`; la tabella `plays` è chiusa e si usa solo attraverso 4 funzioni:
  - `submit_play`: salva una partita. Controlla il nome (formato e filtro parolacce), il giorno (oggi o ieri per l'appello), che il punteggio sia la somma di livelli validi, le risposte, al massimo 40 partite al giorno per dispositivo e una sola partita in classifica al giorno per dispositivo.
  - `leaderboard`: classifica di un giorno (solo appello del giorno, prime 100 posizioni).
  - `my_rank`: la tua posizione.
  - `get_counts`: quante persone diverse hanno dato ogni risposta (per la rarità dal vivo).
- **Nome**: alla prima apertura si sceglie un soprannome (2-20 caratteri, lettere, numeri, spazi e `. _ ' -`), che si può cambiare dall'intestazione. Il filtro blocca parolacce, insulti, bestemmie, termini razzisti, omofobi o nazisti, anche scritti con numeri o simboli (`P0rc0 D10`, `Ka$$o`) o con lettere ripetute. Lo stesso filtro gira nel browser (`filter.js`) e nel database (`bocc_is_bad`), quindi non si aggira dal sito.
- **Classifica**: scheda "Classifica" (oggi e ieri), le prime 5 nella home, le prime 10 e la tua posizione a fine appello. Conta solo il primo appello del giorno.
- **Editor "Categorie e pesi"**: nascosto al pubblico; si apre con `#editor` in fondo all'indirizzo.
- **Privacy**: si salvano solo soprannome, punteggi, risposte e un codice casuale del browser. Niente email né account. Nota in fondo alla pagina, con la dicitura "gioco non ufficiale, non affiliato all'Università Bocconi".
- **Il link claude.ai** resta un'anteprima: lì la classifica non funziona, perché la pagina non può collegarsi a Supabase.

### Moderazione

- **Togliere qualcuno dalla classifica**: Supabase → Table Editor → `plays` → metti `hidden` a `true` sulla riga. Oppure nel SQL Editor: `update public.plays set hidden = true where name = 'Nome';`. Le righe nascoste spariscono anche dal calcolo della rarità.
- **Aggiungere parole vietate**: modifica le liste in `tools/build_db.py`, esegui `python3 tools/build_db.py`, fai push (aggiorna `filter.js`) e rilancia `supabase/schema.sql` nel SQL Editor: non cancella dati.

### Limiti da sapere

- Il punteggio è calcolato nel browser: il database controlla che sia coerente, ma chi scrive uno script può inviarne uno falso. Si rimedia nascondendo la riga.
- Chi cancella i dati del browser ottiene un nuovo codice e può rifare l'appello con un altro nome.
- Supabase gratuito mette in pausa il progetto dopo circa una settimana senza nessuna richiesta: con gente che gioca ogni giorno non succede. Se succede, si riattiva dalla dashboard.
- Prima di appendere il poster in biblioteca conviene chiedere il permesso.

## 1. Il modello: Krillion

**Krillion** ("The Daily Dive", krillion.cc) è il gioco da cui partiamo:

- 7 domande aperte al giorno, 25 secondi ciascuna, una risposta scritta per domanda; "Pass" vale zero.
- La rarità dipende da quanti giocatori danno la stessa risposta, quindi i livelli cambiano man mano che si gioca.
- Sei livelli: Plankton 10, Too clever 15, Schooler 30, Rare 60, Deep cut 85, One in a krillion 100. Ogni punto = 10 m di profondità (700 punti = 7.000 m).
- Risposte sbagliate rifiutate senza penalità; per gli errori di battitura propone la correzione.
- A fine partita: quanti altri giocatori hanno dato ogni risposta, il confronto con tutti, il conto alla rovescia al prossimo appello, "Challenge a friend".
- Condivisione a quadratini colorati (bianco, arancione, blu, rosso, viola, giallo, nero) senza svelare le risposte.
- Serie di giorni e registro salvati nel browser, modalità Unlimited, archivio dei giorni passati (non allunga la serie), pacchetti a tema, stanze private multigiocatore, pagina con le risposte dei giorni chiusi.

## 2. Come funziona Bocconillion (v2)

Cosa abbiamo preso da Krillion e come l'abbiamo adattato:

| Krillion | Bocconillion |
|---|---|
| The Daily Dive #N | **Appello #N** (il #1 è il 3 dicembre 2026), uguale per tutti, si chiude a mezzanotte (ora italiana) |
| Begin descent | "Inizia l'appello" |
| Profondità in metri | **Voto di laurea**: 66 + 44 × punti / 700, max 110, lode da 660 punti |
| 6 livelli + miss | Banale 10, **Furbetto 15**, Comune 30, Rara 60, Chicca 85, 30 e lode 100, Passata 0 |
| Rarità dalle risposte dei giocatori | Uguale, mescolata con i pesi di partenza (sotto) |
| "Quanti l'hanno detta" | Dopo ogni risposta e a fine appello: "detta da X su N altri giocatori" |
| Confronto con tutti | "Meglio del X% dei giocatori di questo appello" |
| Countdown | "Prossimo appello tra hh:mm:ss" |
| Challenge a friend | "Sfida un amico": link con le stesse 7 domande e i punti da battere (`#sfida-codice-punti`) |
| Share a quadratini | Stessi colori: ⬜ 🟧 🟦 🟥 🟪 🟨 ⬛ |
| Logbook e streak | Registro nel browser: giorni di fila, appelli giocati, media, record |
| Archive | Archivio degli ultimi 30 appelli, rigiocabili, non contano per la serie |
| Unlimited | Partita libera (domande a caso da tutte le categorie) |

Rimangono dalla v1: libretto laterale, trappole, editor "Categorie e pesi", risposte non riconosciute.

### La rarità dalle risposte vere

- Ogni giocatore che ha l'accesso in scrittura salva un solo documento `plays/<suo id>` con l'ultima risposta data a ogni domanda e i punti di ogni appello.
- Per ogni domanda si conta quante persone (escluso te) hanno dato ciascuna risposta.
- **Mescola con i pesi di partenza**: ogni peso vale come 6 giocatori finti (10 → 35% dei giocatori, 30 → 16%, 60 → 7%, 85 → 3%, 100 → 1%). Quota = (persone che l'hanno detta + 6 × quota del peso) / (persone che hanno risposto + 6).
- Soglie: da 25% in su Banale, da 11% Comune, da 5% Rara, da 2% Chicca, sotto 30 e lode. I "Furbetti" valgono sempre 15.
- Con zero giocatori il gioco usa esattamente i pesi di partenza; più gente gioca, più contano i dati veri.

**Chi può contribuire**: sul link claude.ai i dati li legge chiunque possa aprire il gioco, ma li scrive solo chi è Contributor o Editor (per chi è fuori dall'organizzazione: invitato via email come Editor). Chi ha solo la visualizzazione gioca con i pesi di partenza e la rarità calcolata dagli altri, ma le sue risposte non vengono contate. Su GitHub Pages il database non c'è: il gioco funziona solo con i pesi di partenza.

### Riconoscimento delle risposte

- Minuscole, accenti, spazi e punteggiatura non contano (`E1.01` = `e101`).
- Prefissi ignorati: "aula", "esame di", "corso di", "BSc in", "bar", "pizzeria", "trattoria", "il/la/lo", "in", "al/alla"…
- Ogni risposta ha una lista di alias (sigle, nomi in inglese, soprannomi).
- **Autocorrezione**:
  - Confronto "largo": doppie, h, y/i, k/c, j/i, x/cs non contano (`Javote` = `Javotte`).
  - Errori di battitura (lettere invertite, mancanti, in più): 1 errore fino a 5 lettere, 2 fino a 11, 3 oltre.
  - Parole a metà (`econometr`), parole parziali o in ordine diverso (`trattoria amici`, `women finance`). Parole vuote ("di", "Bocconi Students", "university", "aula", "via"…) ignorate.
  - Un solo candidato chiaro: accettato in automatico, con "Hai scritto «…»" nella schermata del voto.
  - Più candidati: fino a 3 bottoni "Intendevi…"; Invio di nuovo sceglie il primo.
  - Codici con numeri (aule) devono essere esatti.
  - Se la risposta esiste ma la regola tra parentesi la esclude, lo dice.

### Domande e regole

- Ogni domanda può chiedere una o più etichette (es. solo aule "del Velodromo", exchange "in Asia o Oceania"), escluderne (es. "niente economisti né politici") o escludere risposte precise (es. "non IM, Finance o DSBA").
- L'appello del giorno sceglie 7 categorie diverse su 16, una domanda per categoria, con un seme basato sulla data: è uguale per tutti.

## 3. Le 16 categorie

| Categoria | Risposte | Domande possibili |
|---|---|---|
| Corsi triennali | 17 | 3 |
| Dove mangiare | 18 | 4 |
| Aule | 140 | 4 |
| Esami | 47 | 5 |
| Dove studiare | 15 | 2 |
| Residenze ed edifici | 20 | 2 |
| Sigle e gergo | 20 | 1 |
| Associazioni | 52 | 2 |
| Aperitivo e serate | 27 | 2 |
| Modelli e teoremi | 70 | 5 |
| Aziende per lo stage | 88 | 4 |
| Lauree magistrali | 20 | 2 |
| Exchange | 163 | 4 |
| Bocconiani famosi | 40 | 2 |
| Sport | 15 | 2 |
| Eventi Bocconi | 14 | 1 |
| **Totale** | **766** | **45** |

Categorie 1-9 dalla v1; 10-16 aggiunte nella v2 (modelli e teoremi, aziende per lo stage, lauree magistrali, exchange, bocconiani famosi, sport, eventi).

## 4. I pesi di partenza

| Peso | Nome | Voto | Quadratino | Significato |
|---|---|---|---|---|
| 0 | Passata | — | ⬛ | Passata o tempo scaduto |
| 10 | Banale | 18 | ⬜ | La dicono quasi tutti |
| 15 | Furbetto | 21 | 🟧 | Giusta ma paracula (es. la schiscetta, "la sessione d'esame", Ferdinando Bocconi); vale sempre 15 |
| 30 | Comune | 24 | 🟦 | La dice tanta gente |
| 60 | Rara | 27 | 🟥 | La dicono in pochi |
| 85 | Chicca | 30 | 🟪 | Quasi nessuno |
| 100 | 30 e lode | 30L | 🟨 | Una su mille |

**Sono tutti una mia stima**. Criteri: 10 = le prime cose che vengono in mente; 30 = note quasi a tutti ma non le prime; 60 = serve conoscere bene il campus o il proprio corso; 85 = specifiche di un solo corso o angolo; 100 = quasi nessuno le sa. Con la rarità dal vivo pesano sempre meno.

## 5. Tutte le risposte, categoria per categoria

### Corsi triennali (17 risposte)

Domande:

- Dimmi un corso di laurea triennale della Bocconi
- Dimmi un corso triennale della Bocconi — regola: (non CLEAM, BIEM o BIEF)
- Dimmi un corso triennale insegnato in inglese — regola: (sigla o nome, vale tutto); solo etichetta `en`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| CLEAM – Economia aziendale e management | 10 · Banale | cleam, economia aziendale e management, economia aziendale | it |
| BIEM – International Economics and Management | 10 · Banale | biem, international economics and management | en |
| BIEF – International Economics and Finance | 10 · Banale | bief, international economics and finance | en |
| BEMACS – Economics, Management and Computer Science | 30 · Comune | bemacs, economics management and computer science | en |
| CLEACC – Arte, Cultura e Comunicazione | 30 · Comune | cleacc, economics and management for arts culture and communication, economia e management per arte cultura e comunicazione, arte cultura e comunicazione | it, en |
| BSc in Management | 30 · Comune | management, bsc in management | en |
| BSc in Finance | 30 · Comune | finance, bsc in finance | en |
| BESS – Economic and Social Sciences | 60 · Rara | bess, economic and social sciences | en |
| BIG – International Politics and Government | 60 · Rara | big, ipg, international politics and government, politics and government | en |
| BAI – Mathematical and Computing Sciences for AI | 60 · Rara | bai, mathematical and computing sciences for artificial intelligence, mathematical and computing sciences for ai, artificial intelligence, ai | en |
| BSc in Economics | 60 · Rara | economics, bsc in economics | en |
| BSc in Management and Computer Science | 60 · Rara | management and computer science | en |
| BSc in Management for the Arts and Cultures | 85 · Chicca | management for the arts and cultures, arts and cultures | en |
| WBB – World Bachelor in Business | 85 · Chicca | wbb, world bachelor in business, world bachelor | en |
| Bachelor in Global Law | 85 · Chicca | global law, bgl, bachelor in global law | en |
| CLEF – Economia e finanza | 85 · Chicca | clef, economia e finanza | it |
| Double Degree HEC-Bocconi (Data, Society and Organisations) | 100 · 30 e lode | hec, hec bocconi, double degree hec, data society and organisations, double degree | en |

Trappola: giurisprudenza, legge, law → «Giurisprudenza è a ciclo unico: 5 anni, non vale come triennale.»

Trappola: emit, acme, ess, msc, magistrale, im, mm, afc, dsba → «Quella è una magistrale: qui si gioca solo in triennale.»

### Dove mangiare (18 risposte)

Domande:

- Dimmi un posto dove mangiare in Bocconi — regola: (dentro il campus o lì attorno)
- Dimmi un posto dove mangiare vicino alla Bocconi — regola: (fuori dal campus); solo etichetta `fuori`
- Dimmi dove fare colazione prima di lezione — solo etichetta `colazione`
- Dimmi una pizza vicino alla Bocconi — solo etichetta `pizza`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Mensa di via Bocconi 12 (Pellegrini) | 10 · Banale | mensa, mensa bocconi, bocconi 12, pellegrini, self service, mensa pellegrini, mensa via bocconi | campus |
| Bar di Sarfatti 25 | 10 · Banale | bar sarfatti, sarfatti 25, bar sarfatti 25, compass, bar compass, bar del sarfatti, paninoteca sarfatti, bar sotto | campus, colazione |
| Schiscetta nell’area self-catering (Bocconi 12, piano -1) | 15 · Furbetto | schiscetta, self catering, area self catering, pranzo al sacco, baracchino | campus |
| GUD | 30 · Comune | gud, bar gud | campus, colazione |
| Green Mill | 30 · Comune | green mill, greenmill | fuori, colazione |
| Bocconi Giusti | 30 · Comune | bocconi giusti, giusti | fuori, pizza |
| Pizzeria Italia 1 | 60 · Rara | italia 1, italia uno, pizzeria italia, pizzeria italia 1 | fuori, pizza |
| La Centrale (Castelbarco 27) | 60 · Rara | la centrale, centrale, castelbarco | campus, colazione |
| Trattoria Amici Miei | 60 · Rara | amici miei | fuori |
| Il Fortino | 60 · Rara | fortino, il fortino | fuori |
| Meatcrew | 60 · Rara | meatcrew, meat crew | fuori |
| Misushi | 60 · Rara | misushi, mi sushi | fuori |
| Pizza AM | 60 · Rara | pizza am, pizzaam | fuori, pizza |
| Caffè Letterario (SDA) | 85 · Chicca | caffe letterario, letterario | campus, colazione |
| Delicious Baobing | 85 · Chicca | baobing, bao bing, delicious baobing | fuori |
| Taxi Blues | 85 · Chicca | taxi blues | fuori |
| Momondo | 85 · Chicca | momondo | fuori, pizza |
| Giodocet | 85 · Chicca | giodocet | fuori, colazione |

Trappola: casa, a casa, mamma, da mamma → «Bel tentativo, ma deve essere in Bocconi o lì attorno.»

### Aule (140 risposte)

Domande:

- Dimmi il nome di un’aula della Bocconi
- Dimmi un’aula della Bocconi — regola: (del Velodromo); solo etichetta `velodromo`
- Dimmi un’aula della Bocconi — regola: (con un nome, non un numero o una sigla); solo etichetta `nome`
- Dimmi un’aula della Bocconi — regola: (di via Sarfatti 25); solo etichetta `sarfatti`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Aule 1, 2, 3, 4, 5, 11, 12, 13, 14, 15, 16, 101, 21, 22, 23, 24, 25, 26, 201, 202, 203, 204, 205, 31, 32, 33, 34, 35, 36, 301, 302, 41, 42, 43, 44 | 30 · Comune | — | sarfatti,numero |
| Aule N01, N02, N03, N04, N05, N06, N07, N08, N10, N11, N12, N13, N14, N15, N16, N17, N18, N19, N20, N21, N22, N23, N24, N25, N26, N27, N28, N29, N30, N31, N32, N33, N34, N35, N36, N37 | 30 · Comune | — | velodromo,numero |
| Aule 4a, 4b, 4c | 60 · Rara | — | sarfatti,numero |
| Aule A, B, C, D, E, F | 60 · Rara | — | sarfatti,lettera |
| Aule AS01, AS03 | 60 · Rara | — | roentgen |
| Aule N38, N39 | 85 · Chicca | — | velodromo,numero |
| Aule U02, U03 | 85 · Chicca | — | sarfatti |
| Aule E1.01, E1.02, E1.03, E1.04, E1.05, E1.06, E1.07, E1.08, E2.01, E2.02, E2.03, E2.04, E2.05, E2.06, E2.07, E2.08, E3.01, E3.02, E3.03, E3.04, E3.05, E3.06, M0.02, M0.03, M0.04, M0.05, M0.06, M1.01, M1.02, M1.03, M1.04, M1.05, M1.06, M2.02, M2.03, M2.04, M2.05, M2.06 | 100 · 30 e lode | — | sarfatti10 |
| Aula Magna | 10 · Banale | magna, aula magna roentgen | nome, roentgen |
| Aula Manfredini | 60 · Rara | Manfredini | nome, sarfatti |
| Aula Zappa | 60 · Rara | Zappa | nome, sarfatti |
| Aula Notari | 85 · Chicca | Notari | nome, sarfatti |
| Aula Perego | 85 · Chicca | Perego | nome, sarfatti |
| Aula Franceschi | 85 · Chicca | Franceschi | nome, sarfatti |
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
| Matematica – Modulo 1 (Generale) | 10 · Banale | matematica, mate, matematica generale, matematica 1, mathematics, maths, math, matematica modulo 1, matematica generale e finanziaria | quant |
| Microeconomia | 10 · Banale | micro, microeconomics, economia modulo 1, economics module 1 | eco |
| Macroeconomia | 10 · Banale | macro, macroeconomics, economia modulo 2, economics module 2 | eco |
| Statistica | 10 · Banale | statistics, stat, stats | quant |
| Economia aziendale e gestione delle imprese | 10 · Banale | economia aziendale, gestione delle imprese, management, fundamentals of management, principles of management | — |
| Bilancio (Financial Accounting) | 10 · Banale | bilancio, financial accounting, accounting, contabilita, ragioneria | — |
| Matematica – Modulo 2 (Applicata) | 30 · Comune | matematica applicata, matematica 2, mate 2, applied mathematics, matematica modulo 2 | quant |
| Diritto privato | 30 · Comune | private law, privato, diritto modulo 1, private and business law | law |
| Diritto pubblico | 30 · Comune | public law, pubblico, diritto modulo 2 | law |
| Diritto commerciale | 30 · Comune | commerciale, business law | law |
| Computer Science | 30 · Comune | informatica, cs, coding, programmazione | quant |
| Sistema finanziario (Financial Markets and Institutions) | 30 · Comune | sistema finanziario, financial markets and institutions, fmi, financial markets | — |
| Finanza aziendale | 30 · Comune | corporate finance | — |
| Marketing | 30 · Comune | — | — |
| Lingua straniera | 30 · Comune | inglese, english, business english, lingua inglese, francese, spagnolo, tedesco, cinese, portoghese, russo, arabo, seconda lingua | — |
| Introduction to the Legal System | 60 · Rara | legal system, intro to the legal system | law |
| Storia economica | 60 · Rara | economic history | — |
| Scienza delle finanze | 60 · Rara | public economics | eco |
| Econometria | 60 · Rara | econometrics | quant |
| Seminario di Critical Thinking | 60 · Rara | critical thinking, critical thinking seminar | seminar |
| Seminari di Business Ethics | 60 · Rara | business ethics, etica, business ethics e responsabilita sociale | seminar |
| Seminario di Leadership e competenze manageriali | 60 · Rara | leadership, leadership and managerial skills, competenze manageriali, leadership seminar | seminar |
| Machine Learning | 60 · Rara | ml | quant |
| Computer Programming | 60 · Rara | — | quant |
| Mathematical Analysis | 60 · Rara | analisi, analisi matematica, analisi 1, calculus | quant |
| Probability | 60 · Rara | probabilita, calcolo delle probabilita | quant |
| Estetica (Philosophy of Art) | 85 · Chicca | estetica, philosophy of art | — |
| Political Science and Comparative Politics | 85 · Chicca | political science, comparative politics, scienza politica | — |
| Policy Evaluation | 85 · Chicca | — | — |
| Logic and Methodology of Social Sciences | 85 · Chicca | logic and methodology | — |
| Strategic Decision Making and Markets | 85 · Chicca | strategic decision making | eco |
| Quantitative Methods for Social Sciences | 85 · Chicca | quantitative methods | quant |
| Macroeconomics and Economic Policy | 85 · Chicca | — | eco |
| Foundations of Economic Sciences | 85 · Chicca | — | eco |
| Algebra and Geometry | 85 · Chicca | algebra e geometria, algebra, linear algebra | quant |
| Metodo, critica e ricerca nelle discipline artistiche | 100 · 30 e lode | metodo critica e ricerca, method and research in arts | — |
| Mind and Society | 100 · 30 e lode | intro to cognitive sciences, cognitive sciences | — |
| Incentives Design and Policy | 100 · 30 e lode | incentives design | eco |
| Foundations of Physics | 100 · 30 e lode | fisica, physics | quant |
| Digital Ethics Seminar | 100 · 30 e lode | digital ethics | seminar |
| Behavioural Skills Seminar | 100 · 30 e lode | behavioral skills seminar, behavioural skills | seminar |
| Technological Innovation Seminars | 100 · 30 e lode | technological innovation seminar, tech innovation seminar | seminar |
| AI Lab | 100 · 30 e lode | — | quant |
| Fundamentals of IT Law | 100 · 30 e lode | fundamentals of information technology law, it law, information technology law | law |
| General Jurisprudence | 100 · 30 e lode | jurisprudence | law |
| Transnational Constitutional Law | 100 · 30 e lode | — | law |
| Historical Foundations of Law | 100 · 30 e lode | — | law |

Trappola: tesi, prova finale, thesis → «La tesi non è un esame (purtroppo o per fortuna).»

### Dove studiare (15 risposte)

Domande:

- Dimmi un posto dove studiare in Bocconi
- Dimmi un posto dove studiare in Bocconi — regola: (non la biblioteca)

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Biblioteca (via Gobbi 5) | 10 · Banale | biblioteca, library, biblio, gobbi 5, sala lettura | — |
| Un’aula vuota | 15 · Furbetto | aula vuota, aula libera, aule libere, aula | — |
| Aule studio di Sarfatti 25 | 30 · Comune | aule studio sarfatti, aula studio sarfatti, sarfatti 25, aule studio, aula studio | — |
| Velodromo (Leonardo Del Vecchio Building) | 30 · Comune | velodromo, leonardo del vecchio, del vecchio, sraffa 13, piazza sraffa | — |
| Aule studio di via Gobbi 1 (aperte fino alle 2) | 60 · Rara | gobbi 1, aule studio gobbi 1, aula studio gobbi, aula studio notturna | — |
| Aule studio di via Bocconi 12 | 60 · Rara | bocconi 12, aule studio bocconi 12, aula studio bocconi 12 | — |
| Parco Ravizza | 60 · Rara | ravizza | — |
| Parco del nuovo campus (SANAA) | 60 · Rara | parco bocconi, nuovo campus, campus sanaa, sanaa, parco del campus, campus nuovo | — |
| In residenza | 60 · Rara | residenza, camera, residenza bocconi, dubini, spadolini, castiglioni, isonzo, javotte, bligny | — |
| Phone booth della biblioteca | 85 · Chicca | phone booth, booth | — |
| Sale per lavori di gruppo | 85 · Chicca | sala lavori di gruppo, sale lavori di gruppo, group room, group work room, sala gruppi | — |
| Atrio del Roentgen (Grafton) | 85 · Chicca | roentgen, rontgen, grafton, grafton building | — |
| Masters building (Sarfatti 10) | 85 · Chicca | sarfatti 10, masters building, sda, building executive | — |
| Green Mill | 85 · Chicca | green mill, greenmill | — |
| Named study rooms della biblioteca | 100 · 30 e lode | named study rooms, sale dedicate | — |

Trappola: casa, a casa, letto, sport center, bocconi sport center, palestra → «Lì non si studia, dai. Riprova.»

### Residenze ed edifici (20 risposte)

Domande:

- Dimmi una residenza Bocconi — solo etichetta `res`
- Dimmi un edificio del campus Bocconi — solo etichetta `edif`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Residenza Bocconi (via Bocconi 12) | 10 · Banale | residenza bocconi | res |
| Velodromo (Leonardo Del Vecchio Building) | 10 · Banale | velodromo, velo, leonardo del vecchio, sraffa 13 | edif |
| Sarfatti 25 | 10 · Banale | sarfatti, via sarfatti, sarfatti 25, edificio storico | edif |
| Residenza Bligny | 30 · Comune | bligny | res |
| Residenza Isonzo | 30 · Comune | isonzo | res |
| Residenza Castiglioni | 30 · Comune | castiglioni | res |
| Roentgen (Grafton Building) | 30 · Comune | roentgen, rontgen, grafton, via roentgen | edif |
| Biblioteca (Gobbi 5) | 30 · Comune | biblioteca, library, gobbi 5 | edif |
| Nuovo campus SANAA (viale Toscana) | 30 · Comune | sanaa, nuovo campus, campus sanaa, viale toscana, viale toscana 30 | edif |
| Residenza Dubini | 60 · Rara | dubini | res |
| Residenza Spadolini | 60 · Rara | spadolini | res |
| Sarfatti 10 (Master e Executive building) | 60 · Rara | sarfatti 10, masters building, building executive, sda | edif |
| Bocconi Sport Center | 60 · Rara | sport center, piscina, palestra | edif |
| Residenza Javotte | 85 · Chicca | javotte | res |
| Villaggio Olimpico | 85 · Chicca | villaggio olimpico, olympic village, villaggio | res |
| Gobbi 1 | 85 · Chicca | via gobbi 1 | edif |
| Sraffa 11 | 85 · Chicca | piazza sraffa 11 | edif |
| Aparto Giovenale | 100 · 30 e lode | aparto, giovenale, aparto giovenale | res |
| Sraffa 15 (Bocconi Alumni) | 100 · 30 e lode | sraffa 15, alumni, bocconi alumni | edif |
| Chiesa del campus (Rettoria San Ferdinando) | 100 · 30 e lode | chiesa, san ferdinando, rettoria san ferdinando | edif |

### Sigle e gergo (20 risposte)

Domande:

- Dimmi una parola o una sigla che capisce solo chi studia in Bocconi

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

### Associazioni (52 risposte)

Domande:

- Dimmi un’associazione studentesca Bocconi
- Dimmi un’associazione studentesca Bocconi — regola: (niente finanza); esclude `fin`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| JEME Bocconi Studenti | 10 · Banale | jeme | man |
| Bocconi Students Consulting Club | 10 · Banale | bscc, consulting club | man |
| Bocconi Students Investment Club | 10 · Banale | bsic, investment club | fin |
| Bocconi Students Finance Society | 10 · Banale | bsfs, finance society | fin |
| ESN Milano Bocconi (Erasmus Student Network) | 30 · Comune | esn, erasmus student network | int |
| Tortuga Studenti Bocconi | 30 · Comune | tortuga | eco |
| Bocconi Students Debate Club | 30 · Comune | debate club, debate | pol |
| Bocconi Students Women in Finance | 30 · Comune | wif, women in finance | fin |
| Bocconi Students Private Equity Club | 30 · Comune | private equity club, bspec | fin |
| Starting Finance Club Studenti Bocconi | 30 · Comune | starting finance, starting finance club | fin |
| Bocconi Students M&A Circle | 30 · Comune | bsmac, m&a circle, ma circle | fin |
| Bocconi Students Marketing Society | 30 · Comune | marketing society | man |
| Bocconi Students Management Club | 30 · Comune | management club | man |
| Entrepreneurship Club Bocconi Students | 30 · Comune | entrepreneurship club | man |
| Bocconi Economics Student Association | 30 · Comune | besa | eco |
| Minerva Investment Management Society | 60 · Rara | minerva | fin |
| Black Swan Student Society | 60 · Rara | black swan | fin |
| Bocconi Students Quantitative Finance | 60 · Rara | quantitative finance | fin |
| Bocconi Students for Fashion and Luxury | 60 · Rara | fashion and luxury | man |
| Aleph - Analisi Strategiche | 60 · Rara | aleph | pol |
| Politeia Bocconi Students | 60 · Rara | politeia | pol |
| European Generation | 60 · Rara | — | pol |
| Gruppo Teatro Studenti Bocconi | 60 · Rara | gruppo teatro, teatro | arte |
| Marmalade Music | 60 · Rara | marmalade | arte |
| B.Wine | 60 · Rara | bwine, b wine | hobby |
| Bocconi Students Ski Club | 60 · Rara | ski club | hobby |
| Bocconi Students Sailing Team | 60 · Rara | sailing team, vela | hobby |
| theHackLab Bocconi Students | 60 · Rara | hacklab, the hack lab | tech |
| Bocconi Students for Machine Learning | 60 · Rara | bsml, machine learning | tech |
| B.Lab | 60 · Rara | blab, b lab | pol |
| Astra Bocconi | 60 · Rara | astra | pol |
| IUS@B | 60 · Rara | iusb, ius at b | law |
| Studenti Pendolari Bocconi | 60 · Rara | pendolari | — |
| Bocconi Students Chess Club: Ruy Lopez Society | 85 · Chicca | ruy lopez, chess club, scacchi | hobby |
| Excel Skate Club | 85 · Chicca | excel skate, skate club | hobby |
| Bocconi Baking Students Association | 85 · Chicca | baking | hobby |
| Bocconi Students Surf Club | 85 · Chicca | surf club | hobby |
| Keiron - La Casa del Penalista | 85 · Chicca | keiron | law |
| Hephaestus Applied Artificial Intelligence Association | 85 · Chicca | hephaestus | tech |
| Bocconi Students Opera Society | 85 · Chicca | opera society | arte |
| NOUS Bocconi Students for Philosophy | 85 · Chicca | nous | arte |
| DEA - Dancing, Expressing, Assembling | 85 · Chicca | dea | arte |
| Bocconi Students against Organized Crime | 85 · Chicca | organized crime | — |
| Associazione il Caffè Studenti Bocconi | 85 · Chicca | il caffe, associazione il caffe | hobby |
| Res Ethica | 85 · Chicca | — | law |
| Associazione Universitaria di Etica e Metaetica | 100 · 30 e lode | etica e metaetica, metaetica | arte |
| Studenti Bocconi Rettoria San Ferdinando | 100 · 30 e lode | rettoria san ferdinando | arte |
| Bocconi Students for Trophy Assets | 100 · 30 e lode | trophy assets | fin |
| Bocconi Students Commodities Society | 100 · 30 e lode | commodities society | fin |
| Bocconi Students Forensic Finance Society | 100 · 30 e lode | forensic finance | fin |
| Bocconi Students Badminton Community | 100 · 30 e lode | badminton | hobby |
| Associazione Studentesca Letteraria Bocconi d’Inchiostro | 100 · 30 e lode | bocconi dinchiostro, dinchiostro | arte |

### Aperitivo e serate (27 risposte)

Domande:

- Dimmi dove fare aperitivo vicino alla Bocconi — solo etichetta `ape`
- Dimmi dove si fa serata da bocconiani

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Navigli / Darsena | 10 · Banale | navigli, darsena, naviglio | zona |
| Lime Light | 10 · Banale | limelight, lime | club |
| Colonne di San Lorenzo | 30 · Comune | colonne, san lorenzo | zona |
| Magazzini Generali | 30 · Comune | magazzini | club |
| Gattullo | 30 · Comune | — | ape |
| Fonderie Milanesi | 30 · Comune | fonderie | ape |
| TOM | 30 · Comune | tom milano | club |
| MOM | 30 · Comune | mom milano | club |
| Circle | 30 · Comune | circle milano, the circle | club |
| Volt | 30 · Comune | volt milano, volt club | club |
| Gattopardo | 30 · Comune | gattopardo cafe, il gattopardo | club |
| Maravea | 60 · Rara | — | ape |
| Dahlia Lab | 60 · Rara | dahlia | ape |
| Bagni Misteriosi | 60 · Rara | bagni misteriosi | ape |
| Taxi Blues | 60 · Rara | taxi blues | ape |
| Fabrique | 60 · Rara | fabrique milano | club |
| Desco | 60 · Rara | il desco, desco milano | club |
| Dazi | 60 · Rara | dazi milano, i dazi | ape, club |
| Terrazza Duomo | 60 · Rara | terraza duomo, terrazza duomo 21, terrazza del duomo | ape |
| Vipi | 85 · Chicca | — | ape |
| VIVA (Porta Lodovica) | 85 · Chicca | viva | ape |
| La Boutique del panino e della birra | 85 · Chicca | boutique del panino, boutique della birra | ape |
| Mo.Sto Bistrot | 85 · Chicca | mosto, mo sto | ape |
| Lacerba | 85 · Chicca | — | ape |
| The Spirit | 85 · Chicca | spirit | ape |
| Patuscino | 85 · Chicca | patuscino milano | club |
| Pravda | 100 · 30 e lode | — | ape |

Trappola: biblioteca, library → «In biblioteca non si fa serata. Ci hai provato.»

TOM, MOM, Circle, Volt, Desco, Terrazza Duomo, Dazi, Gattopardo, Fabrique e Patuscino aggiunti su indicazione dell'utente (4 dicembre); pesi stimati, etichette da confermare.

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

### Aziende per lo stage (88 risposte)

Domande:

- Dimmi un’azienda dove i bocconiani fanno lo stage
- Dimmi una banca dove fare lo stage — solo etichetta `bank`
- Dimmi una società di consulenza — regola: (niente McKinsey, BCG o Bain); solo etichetta `cons`; esclude `mbb`
- Dimmi un’azienda dove fare lo stage — regola: (niente banche né consulenza); solo etichetta `corp`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| McKinsey | 10 · Banale | mckinsey & company, mck | cons, mbb |
| BCG | 10 · Banale | boston consulting group | cons, mbb |
| Bain | 10 · Banale | bain & company | cons, mbb |
| Deloitte | 10 · Banale | — | cons, big4 |
| PwC | 10 · Banale | pricewaterhousecoopers | cons, big4 |
| EY | 10 · Banale | ernst & young, ernst and young | cons, big4 |
| Goldman Sachs | 10 · Banale | goldman, gs | bank |
| J.P. Morgan | 10 · Banale | jp morgan, jpmorgan, jpm | bank |
| KPMG | 30 · Comune | — | cons, big4 |
| Accenture | 30 · Comune | — | cons |
| Morgan Stanley | 30 · Comune | ms | bank |
| Bank of America | 30 · Comune | bofa, bank of america merrill lynch | bank |
| Mediobanca | 30 · Comune | — | bank |
| Intesa Sanpaolo | 30 · Comune | intesa | bank |
| UniCredit | 30 · Comune | — | bank |
| L’Oréal | 30 · Comune | loreal | corp |
| Procter & Gamble | 30 · Comune | p&g, pg, procter | corp |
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
| Blackstone | 60 · Rara | — | fondi |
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
| BCE | 60 · Rara | ecb, banca centrale europea | pub |
| Strategy& | 85 · Chicca | strategy and, strategyand | cons |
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
| KKR | 85 · Chicca | — | fondi |
| Carlyle | 85 · Chicca | — | fondi |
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
| Banca d’Italia | 85 · Chicca | bankitalia, banca ditalia | pub |
| Commissione europea | 85 · Chicca | blue book, european commission | pub |
| Centerview Partners | 100 · 30 e lode | centerview | bank |
| PJT Partners | 100 · 30 e lode | pjt | bank |
| Perella Weinberg | 100 · 30 e lode | perella | bank |
| Vitale & Co | 100 · 30 e lode | vitale | bank |
| Permira | 100 · 30 e lode | — | fondi |
| Scalapay | 100 · 30 e lode | — | corp, tech |
| OCSE | 100 · 30 e lode | oecd | pub |
| Fondo Monetario Internazionale | 100 · 30 e lode | fmi, imf | pub |
| Consob | 100 · 30 e lode | — | pub |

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
- Dimmi un’università dove andare in exchange — regola: (in Asia o Oceania); solo etichetta `asia, oce`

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

### Bocconiani famosi (40 risposte)

Domande:

- Dimmi un bocconiano famoso — regola: (studenti, docenti o rettori)
- Dimmi un bocconiano famoso — regola: (niente economisti né politici); esclude `eco, pol`

| Risposta | Peso di partenza | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Mario Monti | 10 · Banale | monti | pol, eco |
| Chiara Ferragni | 10 · Banale | ferragni | pop |
| Ferdinando Bocconi (il fondatore) | 15 · Furbetto | ferdinando bocconi, luigi bocconi, bocconi | pop |
| Francesco Billari (rettore) | 30 · Comune | billari | eco |
| Andrea Agnelli | 30 · Comune | agnelli | biz, pop |
| Salvatore Aranzulla | 30 · Comune | aranzulla | pop |
| Clarence Seedorf | 30 · Comune | seedorf | pop |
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
| Andrea Enria | 100 · 30 e lode | enria | eco |
| Carla Sozzani | 100 · 30 e lode | sozzani | pop |
| Aimone di Savoia | 100 · 30 e lode | aimone, aimone di savoia | pop |
| Vittorio Gallinari | 100 · 30 e lode | gallinari | pop |
| Francesca Cornelli | 100 · 30 e lode | cornelli | eco |
| Leopoldo Sabbatini (primo rettore) | 100 · 30 e lode | sabbatini | eco |

Trappola: mario draghi, draghi → «Draghi non ha studiato in Bocconi (Sapienza e MIT).»

Trappola: enrico letta, letta → «Letta non ha studiato in Bocconi.»

### Sport (15 risposte)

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
| Calcio a 5 | 30 · Comune | calcetto, futsal, calcio a cinque | bsc |
| Corsa (pista indoor) | 30 · Comune | corsa, running, pista, atletica | bsc |
| Calcio a 11 | 60 · Rara | calcio, football, soccer | — |
| Tennis | 60 · Rara | — | — |
| Vela | 60 · Rara | sailing | — |
| Sci | 60 · Rara | ski, sciare | — |
| Surf | 85 · Chicca | — | — |
| Badminton | 85 · Chicca | — | — |
| Skateboard | 85 · Chicca | skate | — |
| Polo | 100 · 30 e lode | — | — |

Trappola: scacchi, chess → «Gli scacchi hanno un club, ma qui chiediamo sport veri.»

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

## 6. Da dove vengono i dati

| Cosa | Fonte |
|---|---|
| Regole di Krillion | [dear-passengers.com/play/krillion](https://dear-passengers.com/play/krillion/) |
| Corsi triennali (nomi nuovi) | [unibocconi.it – Lauree triennali](https://www.unibocconi.it/it/corsi-di-studio/lauree-triennali) |
| Corsi triennali (sigle) | [unibocconi.it – Undergraduate School](https://unibocconi.it/en/about-us/organization/schools/undergraduate-school), documenti SUA dei singoli corsi |
| Esami | [Esami non riconoscibili, trienni 2025-26 (PDF)](https://didattica.unibocconi.it/feed_front/allegati/Esami_non_riconoscibili_Trienni_guida_2025-2620251009102524.pdf), learning outcomes CLEAM 2024-25 |
| Aule e aule studio | [unibocconi.it – Aule](https://www.unibocconi.it/it/campus/edifici-e-aule/aule), [Classrooms (EN)](https://www.unibocconi.it/en/campus/buildings-and-classrooms/classrooms) |
| Aula Foglia | [News Bocconi, 2011](https://www.unibocconi.it/it/news/al-velodromo-unaula-dedicata-ad-antonio-foglia) |
| Aule N38 e N39 | [News Bocconi – "Non chiamatele aule"](https://www.unibocconi.it/it/news/non-chiamatele-aule) |
| Mensa e bar del campus | [unibocconi.it – Punti ristoro](https://www.unibocconi.it/it/entrare-bocconi/corsi-di-laurea-triennale-e-giurisprudenza/agevolazioni/punti-ristoro-aa-2027-28), [Dining areas](https://www.unibocconi.it/en/programs/current-students/dining-areas) |
| Locali dove mangiare vicino | [Food guide di B.Lab](https://s3.blabbocconi.it/guide/GUIDE%20DISCOVERY/FOOD%20GUIDE%20ENG%20(1).pdf), guida per studenti internazionali (Taxi Blues, Momondo), recensioni Wanderlog (Bocconi Giusti), blog studenti (Green Mill), TripAdvisor (Delicious Baobing) |
| Biblioteca | [lib.unibocconi.it](https://lib.unibocconi.it/en/screens/join-library), [Named study rooms](https://lib.unibocconi.it/en/screens/named-study-rooms) |
| Residenze | [unibocconi.it – Alloggi](https://www.unibocconi.it/it/studenti-iscritti/alloggi-campus), [Housing](https://www.unibocconi.it/alloggi) (Villaggio Olimpico, Aparto Giovenale) |
| Edifici | [unibocconi.it – Edifici](https://unibocconi.it/en/campus/buildings-and-classrooms/buildings), Wikipedia (Velodromo) |
| Associazioni | [unibocconi.it – Elenco delle associazioni](https://unibocconi.it/it/studenti-iscritti/campus-life/attivita-studentesche/elenco-delle-associazioni) |
| Modelli e teoremi | Programmi standard dei corsi del primo anno (micro, macro, matematica, statistica): nessuna fonte Bocconi specifica |
| Aziende per lo stage | Elenco di aziende note; nessuna fonte che confermi gli stage per ciascuna |
| Lauree magistrali | [unibocconi.it – Classi e posti MSc](https://www.unibocconi.it/it/entrare-bocconi/corsi-di-laurea-magistrale/ammissione/classi-e-posti-msc) |
| Exchange | [Brochure exchange triennali 2025-26 (PDF)](https://unibocconi.it/sites/default/files/Brochure%20Undergraduate-2025_26.pdf) |
| Bocconiani famosi | [Wikipedia – Bocconi University](https://en.wikipedia.org/wiki/Bocconi_University) (alumni, docenti, rettori) |
| Sport | [News Bocconi sul Bocconi Sport Center](https://www.unibocconi.it/it/news/lo-sport-bocconi-ha-una-casa-tutta-nuova), [Each their own sport](https://unibocconi.it/en/news/each-their-own-sport) |
| Eventi | [Bocconi&Jobs](https://www.unibocconi.it/it/studenti-iscritti/career-services/incontrare-gli-employer/bocconijobs), [Open Day](https://www.unibocconi.it/it/eventi/open-day), news Bocconi (Bocconi Run, Associazioni in Mostra) |
| Modello Krillion | [krillion.cc](https://krillion.cc/) |
| Aperitivo e serate | Zero.eu (locali entro 500 m: Vipi, VIVA, Gattullo, Mo.Sto, La Boutique del panino e della birra), Sluurpy (Maravea), PosDo (Dahlia Lab), Spotahome (Lime Light, Magazzini Generali), Foursquare/Flawless (Fonderie Milanesi, Lacerba, The Spirit), Milan Airports (Pravda) |

## 7. Cose da verificare

- **Exchange**: l'elenco viene dalla brochure triennale 2025-26 (manca la parte del Giappone oltre Keio, Nagoya, Ritsumeikan, Waseda). Le partnership cambiano ogni anno.
- **Aziende**: è un elenco di aziende note, non una lista di dove i bocconiani fanno davvero lo stage.
- **Bocconiani famosi**: presi dall'elenco di Wikipedia, che mescola alumni, docenti e chi ha frequentato senza laurearsi (es. Chiara Ferragni). Draghi e Letta sono trappole: non hanno studiato in Bocconi.
- **Sport**: oltre a quelli del Bocconi Sport Center (nuoto, fitness, basket, pallavolo, calcio a 5, corsa) ho messo quelli delle associazioni e delle squadre; padel, rugby e altri non sono confermati.
- **Rarità dal vivo**: funziona solo per chi ha accesso in scrittura all'artifact (vedi sezione 2). Per un gioco davvero aperto serve un backend pubblico.

- **Tutti i pesi** sono stimati (sezione 4).
- **Corsi**: dal 2027-28 il sito usa nomi nuovi (BSc in Management, Finance, Economics, Management and Computer Science, Management for the Arts and Cultures). Nel gioco valgono sia le sigle vecchie sia i nomi nuovi, come risposte separate. Non è confermato quale nome nuovo corrisponda a quale sigla (es. Economics = BESS?). CLEF compare nei report 2024-25 ma non più nell'elenco nuovo.
- **GUD**: la guida di B.Lab lo chiama "bar ufficiale" dentro un edificio Bocconi, ma non dice quale.
- **Financial Market Data Room**: il sito italiano la mette in Sarfatti 25 (seminterrato), quello inglese in Roentgen 1 (piano terra). Nel gioco non ha un edificio.
- **Aula Foglia**: si sa che è nel Velodromo, non quale numero N.
- **Locali**: aperture e chiusure cambiano spesso, va controllato che siano ancora aperti (soprattutto Lime Light).
- **Biblioteca**: gli orari serali non sono chiari, quindi manca una domanda tipo "dove studiare dopo le 22".
- **Esami**: nomi e anni cambiano tra coorti. Alcuni esami generici (Marketing, Finanza aziendale, Lingua straniera) non vengono da una fonte Bocconi precisa.

## 8. Decisioni prese finora

- Formato: pagina HTML pubblicata come artifact su claude.ai (con database per la rarità) + questa repo (`index.html` + `data.js`).
- Nome: **Bocconillion**. Repo: `amendolamikel77-afk/Bokkilion` (pubblica).
- Categorie: 5 iniziali + 4 della v1 + 7 della v2 (scelte: 1, 2, 3, 4, 5, 7, 8 della lista proposta). Scartate per ora: funzioni Excel/Python, come arrivi in Bocconi, frasi da sessione.
- v2 costruita sul modello di Krillion: appello numerato, rarità dalla folla, livello Furbetto, sfida, archivio, registro.
- Pesi: mie stime, usati come punto di partenza della rarità dal vivo.

## 9. Prossimi passi possibili

1. **Far giocare gli amici**: condividere l'artifact da claude.ai invitandoli come Editor, così le loro risposte contano per la rarità.
2. **Backend pubblico** (es. Supabase o Firebase) + GitHub Pages, per avere la rarità vera senza account Claude.
3. **Pagina "Risposte"** come quella di Krillion: cosa hanno risposto tutti negli appelli chiusi.
4. **Rivedere i pesi** di partenza con chi studia in Bocconi, a partire da aziende, locali e associazioni.
5. **Più domande per categoria**, così l'appello si ripete meno.
6. **Stanza multigiocatore** in tempo reale, come le private room di Krillion.
