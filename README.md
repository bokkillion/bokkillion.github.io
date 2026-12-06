# Bokkillion

Un gioco tipo [Krillion](https://krillion.cc/) a tema triennale Bocconi: l'**appello quotidiano** con 7 domande, 25 secondi ciascuna. Più la risposta è rara, più a lungo resti a studiare.

- **Giornata di studio**: si parte alle 7:00 e ogni punto manda avanti l’orologio, con lo skyline di Milano in pixel che va dall’alba alla notte. 420 punti = sera, 595 = mezzanotte, 700 = alba del giorno dopo.
- **Livelli**: Banale 10, Furbetto 15, Comune 30, Rara 60, Chicca 85, 30 e lode 100.
- **Rarità**: calcolata dalle risposte vere dei giocatori (dove c’è il database), mescolata con i pesi di partenza in `data.js`.
- **Modalità**: appello del giorno e archivio degli appelli. Classifica del giorno ordinata per ora di fine giornata.
- **Soprannome facoltativo**: si chiede solo a fine appello. Chi non lo mette gioca lo stesso e le sue risposte contano per la rarità, ma non entra in classifica.
- **18 categorie**, circa 2.800 risposte: le 16 di Mikel più Professori e Muro delle donazioni, con i nomi corti, gli alias e le risposte in più della versione di Giack. Professori: tutti i 1.800 docenti dell'elenco ufficiale Bocconi (`prof.js`).
- **Lingua**: italiano o inglese. Alla prima visita il gioco chiede la lingua; si cambia con IT/EN in alto a sinistra. Le risposte valgono in tutte e due le lingue.

File:
- `index.html`: il gioco.
- `pixel.css`, `scene.js`: grafica pixel, skyline e orologio della giornata di studio.
- `data.js`: categorie, domande, risposte, alias e pesi di partenza.
- `prof.js`: tutti i docenti Bocconi, generato da `tools/build_prof.py` (si rigenera ogni anno dall'elenco ufficiale).
- `en.js`: testi inglesi di categorie, domande, regole, risposte e trappole.
- `filter.js`, `config.js`: filtro nomi e collegamento al database.
- `supabase/schema.sql`: database (classifica, rarità, filtro).
- `tools/`: generatori del filtro/database e del poster.

**Gioca**: https://bokkillion.github.io/ · poster con QR in `poster/`.

Per giocare in locale apri `index.html` nel browser (con `data.js` nella stessa cartella). Senza database la rarità usa solo i pesi di partenza.
