# Bocconillion

Un gioco tipo [Krillion](https://krillion.cc/) a tema triennale Bocconi: l'**appello quotidiano** con 7 domande, 25 secondi ciascuna. Più la risposta è rara, più alto è il voto.

- **Livelli**: Banale 10, Furbetto 15, Comune 30, Rara 60, Chicca 85, 30 e lode 100.
- **Rarità**: calcolata dalle risposte vere dei giocatori (dove c'è il database), mescolata con i pesi di partenza in `data.js`.
- **Voto finale**: i punti (max 700) diventano un voto di laurea su 110.
- **Modalità**: appello del giorno, partita libera, archivio degli appelli, sfida un amico.
- **16 categorie**, circa 750 risposte: vedi [RIEPILOGO.md](RIEPILOGO.md).

File:
- `index.html`: il gioco.
- `data.js`: categorie, domande, risposte, alias e pesi di partenza.
- `filter.js`, `config.js`: filtro nomi e collegamento al database.
- `supabase/schema.sql`: database (classifica, rarità, filtro).
- `tools/`: generatori del filtro/database e del poster.

**Gioca**: https://amendolamikel77-afk.github.io/Bokkilion/ · poster con QR in `poster/`.

Per giocare in locale apri `index.html` nel browser (con `data.js` nella stessa cartella). Senza database la rarità usa solo i pesi di partenza.
