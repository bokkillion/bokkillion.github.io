# Bocconillion: riepilogo del progetto

Tutto quello che sappiamo finora sul gioco: da dove nasce, come funziona, come sono costruite le categorie e i pesi, da dove vengono i dati e cosa resta da verificare.

- **Gioco online**: https://claude.ai/artifact/Mx64bruVsHWiQbm8Y8cvqB (privato finché non lo condividi)
- **Codice**: `index.html` in questa repo, un unico file che si apre nel browser
- **Stato**: aggiornato al 3 dicembre 2026

## 1. L'idea: Krillion a tema Bocconi

Il modello è **Krillion**, un gioco nel browser:

- 7 domande aperte al giorno, 25 secondi ciascuna, una risposta scritta per domanda.
- Vince la risposta **più rara**: le risposte date da molti valgono poco, quelle date da pochi valgono tanto.
- Sei fasce di punteggio: Plankton 10, Too clever 15, Schooler 30, Rare 60, Deep cut 85, One in a krillion 100.
- Metafora dell'oceano: ogni punto ti fa scendere di 10 metri (700 punti = fossa a 7.000 m).
- Una risposta sbagliata viene rifiutata, senza penalità: costa solo i secondi persi. Esiste anche il tasto "Passa".
- A fine partita vedi quanti altri hanno dato le tue risposte, e copi il risultato per i tuoi amici.
- C'è una sfida giornaliera uguale per tutti e una modalità illimitata.

Fonte: [dear-passengers.com/play/krillion](https://dear-passengers.com/play/krillion/). In Krillion la rarità viene dalle risposte vere dei giocatori; in Bocconillion, per ora, i pesi sono fissi e stimati a mano (vedi sezione 4).

## 2. Come funziona Bocconillion

| Elemento | Scelta |
|---|---|
| Domande per partita | 7, da 7 categorie diverse (su 9) |
| Tempo | 25 secondi a domanda; allo scadere vale 0 |
| Risposta non valida | Rifiutata con il motivo, il tempo continua a scorrere |
| Passa | 0 punti, si va avanti |
| Stessa risposta due volte | Non vale nella stessa partita |
| Metafora | Il **libretto universitario**: ogni risposta è un voto d'esame |
| Punteggio finale | Voto di laurea = 66 + 44 × punti / 700, arrotondato (massimo 110). **Lode** da 660 punti in su |
| Appello del giorno | Le stesse 7 domande per tutti, scelte con un seme basato sulla data; si gioca una volta al giorno |
| Partita libera | Domande a caso, senza limiti |
| Condivisione | "Copia risultato": data, un quadratino colorato per risposta, voto e punti |
| Fine partita | Per ogni domanda mostra una delle risposte più rare che si potevano dare |

Commenti finali in base ai punti: sotto 150 "Respinto", sotto 350 "Laureato, senza infamia e senza lode", sotto 560 "Ottimo", sopra "Leggenda del Velodromo".

### Riconoscimento delle risposte

- Minuscole, accenti, spazi e punteggiatura non contano (`E1.01` = `e101`, `Caffè` = `caffe`).
- Prefissi ignorati: "aula", "esame di", "corso di", "BSc in", "bar", "pizzeria", "trattoria", "il/la/lo", "in", "al/alla" e simili. Quindi "aula 12", "Il Fortino", "in residenza" funzionano.
- Ogni risposta ha una lista di **alias** (sigle, nomi in inglese, soprannomi).
- Per le associazioni, "Bocconi Students …" / "… Studenti Bocconi" si può omettere.
- **Autocorrezione** (nuova versione):
  - Confronto "largo": doppie, h, y/i, k/c, j/i, x/cs non contano (`Javote` = `Javotte`, `Magazini` = `Magazzini`).
  - Errori di battitura con lettere invertite, mancanti o in più: 1 errore fino a 5 lettere, 2 fino a 11, 3 oltre.
  - Parole a metà: `econometr` → Econometria (almeno 5 lettere e il 60% della parola).
  - Parole in ordine diverso o parziali: `trattoria amici` → Trattoria Amici Miei, `women finance` → Women in Finance. Parole vuote come "di", "the", "Bocconi Students", "aula", "via" vengono ignorate.
  - Se c'è un solo candidato chiaro, lo accetta da solo e nella schermata del voto mostra "Hai scritto «…»".
  - Se i candidati sono più di uno (`diritto`, `mcro`, `finance`), propone fino a 3 bottoni "Intendevi…"; premendo di nuovo Invio si sceglie il primo.
  - Le sigle con numeri (aule) devono essere esatte, così `N12` non diventa `N13`.
  - Se la risposta corretta esiste ma la regola tra parentesi la esclude, lo dice invece di proporre altro.
- **Trappole**: risposte sbagliate ma prevedibili hanno un messaggio apposta (es. Giurisprudenza come triennale, la tesi come esame, "a casa" come posto dove studiare).
- **Regole tra parentesi**: una domanda può chiedere un'etichetta (es. solo aule "del Velodromo"), escluderne una (es. "niente finanza") o escludere risposte precise (es. "non CLEAM, BIEM o BIEF").

### Editor "Categorie e pesi"

- Cambi il peso di ogni risposta, aggiungi o elimini risposte, crei nuove categorie con la loro domanda.
- **Risposte non riconosciute**: tutto quello che i giocatori scrivono e il gioco non conosce viene registrato; con un clic lo aggiungi con un peso.
- Esporta/importa tutto in JSON. Le modifiche restano solo nel browser di chi le fa: per renderle uguali per tutti vanno copiate nel codice.

## 3. Le 9 categorie

Le prime cinque le hai chieste tu, le altre quattro le ho proposte io e le hai approvate.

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
| Aperitivo e serate | 17 | 2 |

## 4. I pesi

| Peso | Nome | Voto | Quadratino | Significato |
|---|---|---|---|---|
| 0 | — | — | ⬛ | Passata o tempo scaduto |
| 10 | Banale | 18 | ⬜ | La dicono tutti |
| 30 | Comune | 24 | 🟦 | La sa la maggior parte degli studenti |
| 60 | Rara | 27 | 🟩 | La sa chi frequenta davvero |
| 85 | Chicca | 30 | 🟨 | La sa pochissima gente |
| 100 | 30 e lode | 30L | 🟥 | Uno su mille |

**Tutti i pesi di partenza sono una mia stima**, non vengono da dati di gioco. Criteri usati:

- 10: le prime cose che vengono in mente (CLEAM, mensa, biblioteca, Aula Magna, Matematica).
- 30: cose note a quasi tutti ma non le prime (aule numerate, BEMACS, Diritto privato).
- 60: richiedono di conoscere il campus o il proprio corso (aule con nome, esami di secondo/terzo anno, associazioni medie).
- 85: specifiche di un solo corso o di un angolo del campus (esami CLEACC/BIG, aule informatiche, phone booth).
- 100: quasi nessuno le sa (aule della SDA, Lab 1-2, Aula Foglia, esami di BAI e Global Law, associazioni piccolissime).

Le stime più incerte sono quelle di **locali, associazioni e posti dove mangiare fuori dal campus**: lì serve il parere di chi ci studia.

## 5. Tutte le risposte, categoria per categoria

### Corsi triennali (17 risposte)

Domande:

- Dimmi un corso di laurea triennale della Bocconi
- Dimmi un corso triennale della Bocconi — regola: (non CLEAM, BIEM o BIEF)
- Dimmi un corso triennale insegnato in inglese — regola: (sigla o nome, vale tutto); solo etichetta `en`

| Risposta | Peso | Altri modi di scriverla | Etichette |
|---|---|---|---|
| CLEAM – Economia aziendale e management | 10 · Banale (18) | cleam, economia aziendale e management, economia aziendale | it |
| BIEM – International Economics and Management | 10 · Banale (18) | biem, international economics and management | en |
| BIEF – International Economics and Finance | 10 · Banale (18) | bief, international economics and finance | en |
| BEMACS – Economics, Management and Computer Science | 30 · Comune (24) | bemacs, economics management and computer science | en |
| CLEACC – Arte, Cultura e Comunicazione | 30 · Comune (24) | cleacc, economics and management for arts culture and communication, economia e management per arte cultura e comunicazione, arte cultura e comunicazione | it, en |
| BSc in Management | 30 · Comune (24) | management, bsc in management | en |
| BSc in Finance | 30 · Comune (24) | finance, bsc in finance | en |
| BESS – Economic and Social Sciences | 60 · Rara (27) | bess, economic and social sciences | en |
| BIG – International Politics and Government | 60 · Rara (27) | big, ipg, international politics and government, politics and government | en |
| BAI – Mathematical and Computing Sciences for AI | 60 · Rara (27) | bai, mathematical and computing sciences for artificial intelligence, mathematical and computing sciences for ai, artificial intelligence, ai | en |
| BSc in Economics | 60 · Rara (27) | economics, bsc in economics | en |
| BSc in Management and Computer Science | 60 · Rara (27) | management and computer science | en |
| BSc in Management for the Arts and Cultures | 85 · Chicca (30) | management for the arts and cultures, arts and cultures | en |
| WBB – World Bachelor in Business | 85 · Chicca (30) | wbb, world bachelor in business, world bachelor | en |
| Bachelor in Global Law | 85 · Chicca (30) | global law, bgl, bachelor in global law | en |
| CLEF – Economia e finanza | 85 · Chicca (30) | clef, economia e finanza | it |
| Double Degree HEC-Bocconi (Data, Society and Organisations) | 100 · 30 e lode | hec, hec bocconi, double degree hec, data society and organisations, double degree | en |

Trappola: giurisprudenza, legge, law → «Giurisprudenza è a ciclo unico: 5 anni, non vale come triennale.»

Trappola: emit, acme, ess, msc, magistrale, im, mm, afc, dsba → «Quella è una magistrale: qui si gioca solo in triennale.»

### Dove mangiare (18 risposte)

Domande:

- Dimmi un posto dove mangiare in Bocconi — regola: (dentro il campus o lì attorno)
- Dimmi un posto dove mangiare vicino alla Bocconi — regola: (fuori dal campus); solo etichetta `fuori`
- Dimmi dove fare colazione prima di lezione — solo etichetta `colazione`
- Dimmi una pizza vicino alla Bocconi — solo etichetta `pizza`

| Risposta | Peso | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Mensa di via Bocconi 12 (Pellegrini) | 10 · Banale (18) | mensa, mensa bocconi, bocconi 12, pellegrini, self service, mensa pellegrini, mensa via bocconi | campus |
| Bar di Sarfatti 25 | 10 · Banale (18) | bar sarfatti, sarfatti 25, bar sarfatti 25, compass, bar compass, bar del sarfatti, paninoteca sarfatti, bar sotto | campus, colazione |
| GUD | 30 · Comune (24) | gud, bar gud | campus, colazione |
| Green Mill | 30 · Comune (24) | green mill, greenmill | fuori, colazione |
| Bocconi Giusti | 30 · Comune (24) | bocconi giusti, giusti | fuori, pizza |
| Pizzeria Italia 1 | 60 · Rara (27) | italia 1, italia uno, pizzeria italia, pizzeria italia 1 | fuori, pizza |
| La Centrale (Castelbarco 27) | 60 · Rara (27) | la centrale, centrale, castelbarco | campus, colazione |
| Trattoria Amici Miei | 60 · Rara (27) | amici miei | fuori |
| Il Fortino | 60 · Rara (27) | fortino, il fortino | fuori |
| Meatcrew | 60 · Rara (27) | meatcrew, meat crew | fuori |
| Misushi | 60 · Rara (27) | misushi, mi sushi | fuori |
| Pizza AM | 60 · Rara (27) | pizza am, pizzaam | fuori, pizza |
| Caffè Letterario (SDA) | 85 · Chicca (30) | caffe letterario, letterario | campus, colazione |
| Delicious Baobing | 85 · Chicca (30) | baobing, bao bing, delicious baobing | fuori |
| Taxi Blues | 85 · Chicca (30) | taxi blues | fuori |
| Momondo | 85 · Chicca (30) | momondo | fuori, pizza |
| Giodocet | 85 · Chicca (30) | giodocet | fuori, colazione |
| Schiscetta nell’area self-catering (Bocconi 12, piano -1) | 100 · 30 e lode | schiscetta, self catering, area self catering, pranzo al sacco, baracchino | campus |

Trappola: casa, a casa, mamma, da mamma → «Bel tentativo, ma deve essere in Bocconi o lì attorno.»

### Aule (140 risposte)

Domande:

- Dimmi il nome di un’aula della Bocconi
- Dimmi un’aula della Bocconi — regola: (del Velodromo); solo etichetta `velodromo`
- Dimmi un’aula della Bocconi — regola: (con un nome, non un numero o una sigla); solo etichetta `nome`
- Dimmi un’aula della Bocconi — regola: (di via Sarfatti 25); solo etichetta `sarfatti`

Le aule numerate sono raggruppate (sono generate in automatico nel codice):

| Risposta | Peso | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Aule 1, 2, 3, 4, 5, 11, 12, 13, 14, 15, 16, 101, 21, 22, 23, 24, 25, 26, 201, 202, 203, 204, 205, 31, 32, 33, 34, 35, 36, 301, 302, 41, 42, 43, 44 | 30 · Comune (24) | — | sarfatti,numero |
| Aule N01, N02, N03, N04, N05, N06, N07, N08, N10, N11, N12, N13, N14, N15, N16, N17, N18, N19, N20, N21, N22, N23, N24, N25, N26, N27, N28, N29, N30, N31, N32, N33, N34, N35, N36, N37 | 30 · Comune (24) | — | velodromo,numero |
| Aule 4a, 4b, 4c | 60 · Rara (27) | — | sarfatti,numero |
| Aule A, B, C, D, E, F | 60 · Rara (27) | — | sarfatti,lettera |
| Aule AS01, AS03 | 60 · Rara (27) | — | roentgen |
| Aule N38, N39 | 85 · Chicca (30) | — | velodromo,numero |
| Aule U02, U03 | 85 · Chicca (30) | — | sarfatti |
| Aule E1.01, E1.02, E1.03, E1.04, E1.05, E1.06, E1.07, E1.08, E2.01, E2.02, E2.03, E2.04, E2.05, E2.06, E2.07, E2.08, E3.01, E3.02, E3.03, E3.04, E3.05, E3.06, M0.02, M0.03, M0.04, M0.05, M0.06, M1.01, M1.02, M1.03, M1.04, M1.05, M1.06, M2.02, M2.03, M2.04, M2.05, M2.06 | 100 · 30 e lode | — | sarfatti10 |
| Aula Magna | 10 · Banale (18) | magna, aula magna roentgen | nome, roentgen |
| Aula Manfredini | 60 · Rara (27) | Manfredini | nome, sarfatti |
| Aula Zappa | 60 · Rara (27) | Zappa | nome, sarfatti |
| Aula Notari | 85 · Chicca (30) | Notari | nome, sarfatti |
| Aula Perego | 85 · Chicca (30) | Perego | nome, sarfatti |
| Aula Franceschi | 85 · Chicca (30) | Franceschi | nome, sarfatti |
| Aula Info U01 | 85 · Chicca (30) | u01, info u01 | sarfatti |
| Aula Deutsche Bank (AS02) | 85 · Chicca (30) | as02, deutsche bank | nome, roentgen |
| Aula Info AS04 | 85 · Chicca (30) | as04, info as04 | roentgen |
| Aula Info AS05 | 85 · Chicca (30) | as05, info as05 | roentgen |
| Financial Market Data Room | 85 · Chicca (30) | fmdr, data room, financial market data room | nome |
| Auditorium Grande | 85 · Chicca (30) | grande | nome |
| Auditorium Ferrero | 85 · Chicca (30) | ferrero | nome |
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

| Risposta | Peso | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Matematica – Modulo 1 (Generale) | 10 · Banale (18) | matematica, mate, matematica generale, matematica 1, mathematics, maths, math, matematica modulo 1, matematica generale e finanziaria | quant |
| Microeconomia | 10 · Banale (18) | micro, microeconomics, economia modulo 1, economics module 1 | eco |
| Macroeconomia | 10 · Banale (18) | macro, macroeconomics, economia modulo 2, economics module 2 | eco |
| Statistica | 10 · Banale (18) | statistics, stat, stats | quant |
| Economia aziendale e gestione delle imprese | 10 · Banale (18) | economia aziendale, gestione delle imprese, management, fundamentals of management, principles of management | — |
| Bilancio (Financial Accounting) | 10 · Banale (18) | bilancio, financial accounting, accounting, contabilita, ragioneria | — |
| Matematica – Modulo 2 (Applicata) | 30 · Comune (24) | matematica applicata, matematica 2, mate 2, applied mathematics, matematica modulo 2 | quant |
| Diritto privato | 30 · Comune (24) | private law, privato, diritto modulo 1, private and business law | law |
| Diritto pubblico | 30 · Comune (24) | public law, pubblico, diritto modulo 2 | law |
| Diritto commerciale | 30 · Comune (24) | commerciale, business law | law |
| Computer Science | 30 · Comune (24) | informatica, cs, coding, programmazione | quant |
| Sistema finanziario (Financial Markets and Institutions) | 30 · Comune (24) | sistema finanziario, financial markets and institutions, fmi, financial markets | — |
| Finanza aziendale | 30 · Comune (24) | corporate finance | — |
| Marketing | 30 · Comune (24) | — | — |
| Lingua straniera | 30 · Comune (24) | inglese, english, business english, lingua inglese, francese, spagnolo, tedesco, cinese, portoghese, russo, arabo, seconda lingua | — |
| Introduction to the Legal System | 60 · Rara (27) | legal system, intro to the legal system | law |
| Storia economica | 60 · Rara (27) | economic history | — |
| Scienza delle finanze | 60 · Rara (27) | public economics | eco |
| Econometria | 60 · Rara (27) | econometrics | quant |
| Seminario di Critical Thinking | 60 · Rara (27) | critical thinking, critical thinking seminar | seminar |
| Seminari di Business Ethics | 60 · Rara (27) | business ethics, etica, business ethics e responsabilita sociale | seminar |
| Seminario di Leadership e competenze manageriali | 60 · Rara (27) | leadership, leadership and managerial skills, competenze manageriali, leadership seminar | seminar |
| Machine Learning | 60 · Rara (27) | ml | quant |
| Computer Programming | 60 · Rara (27) | — | quant |
| Mathematical Analysis | 60 · Rara (27) | analisi, analisi matematica, analisi 1, calculus | quant |
| Probability | 60 · Rara (27) | probabilita, calcolo delle probabilita | quant |
| Estetica (Philosophy of Art) | 85 · Chicca (30) | estetica, philosophy of art | — |
| Political Science and Comparative Politics | 85 · Chicca (30) | political science, comparative politics, scienza politica | — |
| Policy Evaluation | 85 · Chicca (30) | — | — |
| Logic and Methodology of Social Sciences | 85 · Chicca (30) | logic and methodology | — |
| Strategic Decision Making and Markets | 85 · Chicca (30) | strategic decision making | eco |
| Quantitative Methods for Social Sciences | 85 · Chicca (30) | quantitative methods | quant |
| Macroeconomics and Economic Policy | 85 · Chicca (30) | — | eco |
| Foundations of Economic Sciences | 85 · Chicca (30) | — | eco |
| Algebra and Geometry | 85 · Chicca (30) | algebra e geometria, algebra, linear algebra | quant |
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

| Risposta | Peso | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Biblioteca (via Gobbi 5) | 10 · Banale (18) | biblioteca, library, biblio, gobbi 5, sala lettura | — |
| Aule studio di Sarfatti 25 | 30 · Comune (24) | aule studio sarfatti, aula studio sarfatti, sarfatti 25, aule studio, aula studio | — |
| Velodromo (Leonardo Del Vecchio Building) | 30 · Comune (24) | velodromo, leonardo del vecchio, del vecchio, sraffa 13, piazza sraffa | — |
| Un’aula vuota | 30 · Comune (24) | aula vuota, aula libera, aule libere, aula | — |
| Aule studio di via Gobbi 1 (aperte fino alle 2) | 60 · Rara (27) | gobbi 1, aule studio gobbi 1, aula studio gobbi, aula studio notturna | — |
| Aule studio di via Bocconi 12 | 60 · Rara (27) | bocconi 12, aule studio bocconi 12, aula studio bocconi 12 | — |
| Parco Ravizza | 60 · Rara (27) | ravizza | — |
| Parco del nuovo campus (SANAA) | 60 · Rara (27) | parco bocconi, nuovo campus, campus sanaa, sanaa, parco del campus, campus nuovo | — |
| In residenza | 60 · Rara (27) | residenza, camera, residenza bocconi, dubini, spadolini, castiglioni, isonzo, javotte, bligny | — |
| Phone booth della biblioteca | 85 · Chicca (30) | phone booth, booth | — |
| Sale per lavori di gruppo | 85 · Chicca (30) | sala lavori di gruppo, sale lavori di gruppo, group room, group work room, sala gruppi | — |
| Atrio del Roentgen (Grafton) | 85 · Chicca (30) | roentgen, rontgen, grafton, grafton building | — |
| Masters building (Sarfatti 10) | 85 · Chicca (30) | sarfatti 10, masters building, sda, building executive | — |
| Green Mill | 85 · Chicca (30) | green mill, greenmill | — |
| Named study rooms della biblioteca | 100 · 30 e lode | named study rooms, sale dedicate | — |

Trappola: casa, a casa, letto, sport center, bocconi sport center, palestra → «Lì non si studia, dai. Riprova.»

### Residenze ed edifici (20 risposte)

Domande:

- Dimmi una residenza Bocconi — solo etichetta `res`
- Dimmi un edificio del campus Bocconi — solo etichetta `edif`

| Risposta | Peso | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Residenza Bocconi (via Bocconi 12) | 10 · Banale (18) | residenza bocconi | res |
| Velodromo (Leonardo Del Vecchio Building) | 10 · Banale (18) | velodromo, velo, leonardo del vecchio, sraffa 13 | edif |
| Sarfatti 25 | 10 · Banale (18) | sarfatti, via sarfatti, sarfatti 25, edificio storico | edif |
| Residenza Bligny | 30 · Comune (24) | bligny | res |
| Residenza Isonzo | 30 · Comune (24) | isonzo | res |
| Residenza Castiglioni | 30 · Comune (24) | castiglioni | res |
| Roentgen (Grafton Building) | 30 · Comune (24) | roentgen, rontgen, grafton, via roentgen | edif |
| Biblioteca (Gobbi 5) | 30 · Comune (24) | biblioteca, library, gobbi 5 | edif |
| Nuovo campus SANAA (viale Toscana) | 30 · Comune (24) | sanaa, nuovo campus, campus sanaa, viale toscana, viale toscana 30 | edif |
| Residenza Dubini | 60 · Rara (27) | dubini | res |
| Residenza Spadolini | 60 · Rara (27) | spadolini | res |
| Sarfatti 10 (Master e Executive building) | 60 · Rara (27) | sarfatti 10, masters building, building executive, sda | edif |
| Bocconi Sport Center | 60 · Rara (27) | sport center, piscina, palestra | edif |
| Residenza Javotte | 85 · Chicca (30) | javotte | res |
| Villaggio Olimpico | 85 · Chicca (30) | villaggio olimpico, olympic village, villaggio | res |
| Gobbi 1 | 85 · Chicca (30) | via gobbi 1 | edif |
| Sraffa 11 | 85 · Chicca (30) | piazza sraffa 11 | edif |
| Aparto Giovenale | 100 · 30 e lode | aparto, giovenale, aparto giovenale | res |
| Sraffa 15 (Bocconi Alumni) | 100 · 30 e lode | sraffa 15, alumni, bocconi alumni | edif |
| Chiesa del campus (Rettoria San Ferdinando) | 100 · 30 e lode | chiesa, san ferdinando, rettoria san ferdinando | edif |

### Sigle e gergo (20 risposte)

Domande:

- Dimmi una parola o una sigla che capisce solo chi studia in Bocconi

| Risposta | Peso | Altri modi di scriverla | Etichette |
|---|---|---|---|
| 30 e lode (30L) | 10 · Banale (18) | 30l, 30 e lode, trenta e lode, lode | — |
| CFU | 10 · Banale (18) | crediti, cfu | — |
| Appello | 10 · Banale (18) | appelli, sessione | — |
| Bocconiano | 10 · Banale (18) | bocconiana, bocconiani | — |
| Matricola | 10 · Banale (18) | matricole | — |
| yoU@B | 30 · Comune (24) | youb, you at b, agenda youb, youb pro | — |
| Blackboard | 30 · Comune (24) | bboard, bb | — |
| Parziale | 30 · Comune (24) | parziali, partial, midterm | — |
| Frequentante / non frequentante | 30 · Comune (24) | frequentante, non frequentante, frequentanti, attending, non attending | — |
| Exchange | 30 · Comune (24) | scambio, erasmus | — |
| Bocconi test | 30 · Comune (24) | test bocconi, test di ammissione | — |
| Velo (il Velodromo) | 60 · Rara (27) | velo | — |
| B in Touch | 60 · Rara (27) | bintouch, b in touch point | — |
| ISU Bocconi | 60 · Rara (27) | isu, borsa isu | — |
| Double degree | 60 · Rara (27) | doppia laurea, dd | — |
| Free mover | 85 · Chicca (30) | — | — |
| Desk finder (prenotazione posti studio) | 85 · Chicca (30) | desk finder, study seats, prenotare il posto | — |
| Associazioni in Mostra | 85 · Chicca (30) | associazioni in mostra | — |
| Comitato CASA | 100 · 30 e lode | casa, comitato casa | — |
| JobGate | 100 · 30 e lode | job gate | — |

### Associazioni (52 risposte)

Domande:

- Dimmi un’associazione studentesca Bocconi
- Dimmi un’associazione studentesca Bocconi — regola: (niente finanza); esclude etichetta `fin`

| Risposta | Peso | Altri modi di scriverla | Etichette |
|---|---|---|---|
| JEME Bocconi Studenti | 10 · Banale (18) | jeme | man |
| Bocconi Students Consulting Club | 10 · Banale (18) | bscc, consulting club | man |
| Bocconi Students Investment Club | 10 · Banale (18) | bsic, investment club | fin |
| Bocconi Students Finance Society | 10 · Banale (18) | bsfs, finance society | fin |
| ESN Milano Bocconi (Erasmus Student Network) | 30 · Comune (24) | esn, erasmus student network | int |
| Tortuga Studenti Bocconi | 30 · Comune (24) | tortuga | eco |
| Bocconi Students Debate Club | 30 · Comune (24) | debate club, debate | pol |
| Bocconi Students Women in Finance | 30 · Comune (24) | wif, women in finance | fin |
| Bocconi Students Private Equity Club | 30 · Comune (24) | private equity club, bspec | fin |
| Starting Finance Club Studenti Bocconi | 30 · Comune (24) | starting finance, starting finance club | fin |
| Bocconi Students M&A Circle | 30 · Comune (24) | bsmac, m&a circle, ma circle | fin |
| Bocconi Students Marketing Society | 30 · Comune (24) | marketing society | man |
| Bocconi Students Management Club | 30 · Comune (24) | management club | man |
| Entrepreneurship Club Bocconi Students | 30 · Comune (24) | entrepreneurship club | man |
| Bocconi Economics Student Association | 30 · Comune (24) | besa | eco |
| Minerva Investment Management Society | 60 · Rara (27) | minerva | fin |
| Black Swan Student Society | 60 · Rara (27) | black swan | fin |
| Bocconi Students Quantitative Finance | 60 · Rara (27) | quantitative finance | fin |
| Bocconi Students for Fashion and Luxury | 60 · Rara (27) | fashion and luxury | man |
| Aleph - Analisi Strategiche | 60 · Rara (27) | aleph | pol |
| Politeia Bocconi Students | 60 · Rara (27) | politeia | pol |
| European Generation | 60 · Rara (27) | — | pol |
| Gruppo Teatro Studenti Bocconi | 60 · Rara (27) | gruppo teatro, teatro | arte |
| Marmalade Music | 60 · Rara (27) | marmalade | arte |
| B.Wine | 60 · Rara (27) | bwine, b wine | hobby |
| Bocconi Students Ski Club | 60 · Rara (27) | ski club | hobby |
| Bocconi Students Sailing Team | 60 · Rara (27) | sailing team, vela | hobby |
| theHackLab Bocconi Students | 60 · Rara (27) | hacklab, the hack lab | tech |
| Bocconi Students for Machine Learning | 60 · Rara (27) | bsml, machine learning | tech |
| B.Lab | 60 · Rara (27) | blab, b lab | pol |
| Astra Bocconi | 60 · Rara (27) | astra | pol |
| IUS@B | 60 · Rara (27) | iusb, ius at b | law |
| Studenti Pendolari Bocconi | 60 · Rara (27) | pendolari | — |
| Bocconi Students Chess Club: Ruy Lopez Society | 85 · Chicca (30) | ruy lopez, chess club, scacchi | hobby |
| Excel Skate Club | 85 · Chicca (30) | excel skate, skate club | hobby |
| Bocconi Baking Students Association | 85 · Chicca (30) | baking | hobby |
| Bocconi Students Surf Club | 85 · Chicca (30) | surf club | hobby |
| Keiron - La Casa del Penalista | 85 · Chicca (30) | keiron | law |
| Hephaestus Applied Artificial Intelligence Association | 85 · Chicca (30) | hephaestus | tech |
| Bocconi Students Opera Society | 85 · Chicca (30) | opera society | arte |
| NOUS Bocconi Students for Philosophy | 85 · Chicca (30) | nous | arte |
| DEA - Dancing, Expressing, Assembling | 85 · Chicca (30) | dea | arte |
| Bocconi Students against Organized Crime | 85 · Chicca (30) | organized crime | — |
| Associazione il Caffè Studenti Bocconi | 85 · Chicca (30) | il caffe, associazione il caffe | hobby |
| Res Ethica | 85 · Chicca (30) | — | law |
| Associazione Universitaria di Etica e Metaetica | 100 · 30 e lode | etica e metaetica, metaetica | arte |
| Studenti Bocconi Rettoria San Ferdinando | 100 · 30 e lode | rettoria san ferdinando | arte |
| Bocconi Students for Trophy Assets | 100 · 30 e lode | trophy assets | fin |
| Bocconi Students Commodities Society | 100 · 30 e lode | commodities society | fin |
| Bocconi Students Forensic Finance Society | 100 · 30 e lode | forensic finance | fin |
| Bocconi Students Badminton Community | 100 · 30 e lode | badminton | hobby |
| Associazione Studentesca Letteraria Bocconi d’Inchiostro | 100 · 30 e lode | bocconi dinchiostro, dinchiostro | arte |

### Aperitivo e serate (17 risposte)

Domande:

- Dimmi dove fare aperitivo vicino alla Bocconi — solo etichetta `ape`
- Dimmi dove si fa serata da bocconiani

| Risposta | Peso | Altri modi di scriverla | Etichette |
|---|---|---|---|
| Navigli / Darsena | 10 · Banale (18) | navigli, darsena, naviglio | zona |
| Lime Light | 10 · Banale (18) | limelight, lime | club |
| Colonne di San Lorenzo | 30 · Comune (24) | colonne, san lorenzo | zona |
| Magazzini Generali | 30 · Comune (24) | magazzini | club |
| Gattullo | 30 · Comune (24) | — | ape |
| Fonderie Milanesi | 30 · Comune (24) | fonderie | ape |
| Maravea | 60 · Rara (27) | — | ape |
| Dahlia Lab | 60 · Rara (27) | dahlia | ape |
| Bagni Misteriosi | 60 · Rara (27) | bagni misteriosi | ape |
| Taxi Blues | 60 · Rara (27) | taxi blues | ape |
| Vipi | 85 · Chicca (30) | — | ape |
| VIVA (Porta Lodovica) | 85 · Chicca (30) | viva | ape |
| La Boutique del panino e della birra | 85 · Chicca (30) | boutique del panino, boutique della birra | ape |
| Mo.Sto Bistrot | 85 · Chicca (30) | mosto, mo sto | ape |
| Lacerba | 85 · Chicca (30) | — | ape |
| The Spirit | 85 · Chicca (30) | spirit | ape |
| Pravda | 100 · 30 e lode | — | ape |

Trappola: biblioteca, library → «In biblioteca non si fa serata. Ci hai provato.»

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
| Aperitivo e serate | Zero.eu (locali entro 500 m: Vipi, VIVA, Gattullo, Mo.Sto, La Boutique del panino e della birra), Sluurpy (Maravea), PosDo (Dahlia Lab), Spotahome (Lime Light, Magazzini Generali), Foursquare/Flawless (Fonderie Milanesi, Lacerba, The Spirit), Milan Airports (Pravda) |

## 7. Cose da verificare

- **Tutti i pesi** sono stimati (sezione 4).
- **Corsi**: dal 2027-28 il sito usa nomi nuovi (BSc in Management, Finance, Economics, Management and Computer Science, Management for the Arts and Cultures). Nel gioco valgono sia le sigle vecchie sia i nomi nuovi, come risposte separate. Non è confermato quale nome nuovo corrisponda a quale sigla (es. Economics = BESS?). CLEF compare nei report 2024-25 ma non più nell'elenco nuovo.
- **GUD**: la guida di B.Lab lo chiama "bar ufficiale" dentro un edificio Bocconi, ma non dice quale.
- **Financial Market Data Room**: il sito italiano la mette in Sarfatti 25 (seminterrato), quello inglese in Roentgen 1 (piano terra). Nel gioco non ha un edificio.
- **Aula Foglia**: si sa che è nel Velodromo, non quale numero N.
- **Locali**: aperture e chiusure cambiano spesso, va controllato che siano ancora aperti (soprattutto Lime Light).
- **Biblioteca**: gli orari serali non sono chiari, quindi manca una domanda tipo "dove studiare dopo le 22".
- **Esami**: nomi e anni cambiano tra coorti. Alcuni esami generici (Marketing, Finanza aziendale, Lingua straniera) non vengono da una fonte Bocconi precisa.

## 8. Decisioni prese finora

- Formato: una pagina HTML pubblicata come artifact su claude.ai, più questa repo.
- Nome: **Bocconillion**. Repo: `amendolamikel77-afk/Bokkilion` (pubblica).
- Categorie: le 5 richieste + 4 proposte (residenze ed edifici, sigle e gergo, associazioni, aperitivo e serate), approvate.
- Pesi: per ora le mie stime; non hai ancora scelto come sistemarli.

## 9. Prossimi passi possibili

1. **Rivedere i pesi** con qualcuno che studia in Bocconi, a partire da locali e associazioni.
2. **Pesi dalle risposte vere**, come Krillion: salvare in un database condiviso quante volte viene data ogni risposta e calcolare la rarità da lì. I pesi stimati restano come punto di partenza finché le partite sono poche.
3. **Più domande per categoria** (es. "un esame del primo anno", "un'aula del Roentgen"), così l'appello del giorno si ripete meno.
4. **Classifica del giorno** tra amici, che oggi manca: ognuno vede solo il proprio risultato.
5. **Pubblicazione**: per girarlo agli amici, condividere l'artifact da claude.ai oppure attivare GitHub Pages su questa repo.
