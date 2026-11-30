# ☁️ Nuvole – Atlante interattivo del cielo

> **"Guarda in alto, scopri il cielo."**

🌐 **Sito online:** https://nuvolepro.github.io/nuvole/
📄 **Documentazione completa (PDF):** [docs/Nuvole-documentazione.pdf](docs/Nuvole-documentazione.pdf)

## Breve descrizione

Nuvole è un sito web interattivo per imparare a riconoscere le nuvole. Ha un atlante dei 6 tipi principali, uno scanner che stima il tipo di nuvola da una foto, il meteo in tempo reale e una galleria di sfondi HD gratuiti a tema cielo. Funziona su computer e smartphone direttamente dal browser.

## Descrizione completa

- **Atlante delle nuvole**: 6 schede (cirri, strati, cumuli, altocumuli, cumulonembi, nembostrati). Ognuna ha foto, quota, composizione, forma e che tempo annuncia. Un indicatore di progresso conta le nuvole già consultate e resta salvato sul dispositivo.
- **Scanner delle nuvole**: si scatta o si carica una foto del cielo. Il sito la analizza nel browser con le Canvas API (luminosità, colori, contrasto, texture) e mostra il tipo più probabile, la percentuale di somiglianza e una seconda ipotesi. La foto non viene inviata a nessun server.
- **Meteo locale**: su richiesta dell'utente usa la posizione e l'API Open-Meteo per mostrare temperatura, condizioni e vento.
- **Galleria di sfondi HD**: 16 sfondi gratuiti (Unsplash) in 4 categorie (Nuvole, Pioggia, Temporali, Tramonti), con filtri, ricerca, preferiti e download diretto.
- **Sfondo Premium**: sfondo esclusivo in stile Frutiger Aero con anteprima protetta da filigrana. L'acquisto è **simulato** (modalità demo, nessun pagamento reale). Il codice è già predisposto per Stripe Payment Link.

## Contesto

Progetto scolastico realizzato per il quinto anno di Informatica (corso serale) all'Istituto Paleocapa di Bergamo. L'obiettivo è progettare e sviluppare un'applicazione web completa: analisi, competitor, funzionalità, casi d'uso, user stories, sviluppo e pubblicazione su GitHub Pages.

**Problema che risolve:** molte persone guardano il cielo ma non sanno riconoscere le nuvole né capire che tempo annunciano. Le informazioni sono sparse e spesso in inglese. Nuvole mette tutto in un unico posto, in italiano, gratis e senza installare nulla.

## Target

| Gruppo | Bisogni |
|---|---|
| Studenti e ragazzi curiosi (14–30 anni) | Imparare in modo semplice, visivo e un po' giocoso |
| Appassionati di fotografia e natura | Capire cosa stanno fotografando |
| Chi cerca sfondi estetici | Sfondi HD gratuiti, divisi per tema |
| Insegnanti di scienze/geografia | Uno strumento gratuito in italiano da usare in classe |

## Competitor

| Competitor | Descrizione breve |
|---|---|
| **CloudSpotter** | App per iPhone/iPad della Cloud Appreciation Society: 58 formazioni, community che vota gli avvistamenti, gamification e riconoscimento AI. Solo in inglese, abbonamento per i membri. |
| **3BMeteo** | App meteo italiana con previsioni aggiornate (nowcasting, radar, satellite). Non insegna a riconoscere le nuvole. |
| **Zedge** | App di sfondi e suonerie con contenuti HD/4K e AI. Contiene pubblicità e contenuti a pagamento, non è specializzata sul cielo. |
| **Unsplash** | Archivio di foto gratuite (fonte delle immagini di Nuvole). Non è specializzato e non spiega cosa mostrano le foto. |

## Funzionalità (Priorità MoSCoW × Complessità)

| ID | Funzionalità | Priorità | Complessità | Stato |
|---|---|---|---|---|
| F01 | Atlante delle nuvole | MUST | Bassa | ✔ |
| F02 | Scheda di dettaglio | MUST | Bassa | ✔ |
| F03 | Progresso osservatore | SHOULD | Bassa | ✔ |
| F04 | Scanner delle nuvole | SHOULD | Alta | ✔ |
| F05 | Meteo locale | SHOULD | Media | ✔ |
| F06 | Galleria sfondi HD | MUST | Bassa | ✔ |
| F07 | Filtro per categoria | MUST | Bassa | ✔ |
| F08 | Ricerca sfondi | COULD | Bassa | ✔ |
| F09 | Preferiti | COULD | Media | ✔ |
| F10 | Download HD | MUST | Media | ✔ |
| F11 | Sezione Premium con anteprima | SHOULD | Media | ✔ |
| F12 | Acquisto Premium (demo / Stripe) | COULD | Media | ✔ demo |
| F13 | Design responsive + menu mobile | MUST | Media | ✔ |
| F14 | Accessibilità | SHOULD | Media | ✔ |
| F15 | Gestione errori e stati vuoti | COULD | Bassa | ✔ |
| F16 | App installabile (PWA) | COULD | Alta | futuro |
| F17 | Scanner con vera IA | WON'T | Alta | futuro |
| F18 | Community e account | WON'T | Alta | futuro |

## Diagramma dei casi d'uso

![Diagramma dei casi d'uso](docs/diagramma-casi-uso.svg)

## User stories

| ID | User story | Funz. |
|---|---|---|
| US01 | Come **studente curioso**, voglio vedere i principali tipi di nuvole con una foto, così da capire subito come sono fatti. | F01, F02 |
| US02 | Come **appassionato di natura**, voglio leggere quota, composizione e che tempo annuncia ogni nuvola, così da prevedere il tempo guardando il cielo. | F02 |
| US03 | Come **utente**, voglio vedere quante nuvole ho già scoperto, così da essere motivato a completarle tutte. | F03 |
| US04 | Come **utente all'aperto**, voglio fotografare il cielo e sapere che nuvola è, così da non doverla cercare a mano. | F04 |
| US05 | Come **utente**, voglio vedere il meteo del posto in cui mi trovo, così da collegare quello che vedo al tempo reale. | F05 |
| US06 | Come **persona che cerca uno sfondo**, voglio filtrare gli sfondi per categoria, così da trovare subito quelli che mi interessano. | F06, F07 |
| US07 | Come **utente**, voglio cercare uno sfondo per parola, così da trovarlo senza scorrere tutto. | F08, F15 |
| US08 | Come **utente indeciso**, voglio salvare gli sfondi che mi piacciono, così da ritrovarli più tardi. | F09 |
| US09 | Come **utente**, voglio scaricare uno sfondo in alta risoluzione con un clic, così da usarlo subito. | F10 |
| US10 | Come **visitatore**, voglio vedere un'anteprima dello sfondo Premium, così da sapere cosa sto acquistando. | F11 |
| US11 | Come **acquirente**, voglio pagare in modo sicuro e scaricare subito lo sfondo, così da averlo senza attese. | F12 |
| US12 | Come **utente da smartphone**, voglio un menu comodo e pagine adattate allo schermo, così da usare il sito fuori casa. | F13 |
| US13 | Come **utente che usa la tastiera o uno screen reader**, voglio poter usare tutte le funzioni, così da non essere escluso. | F14 |
| US14 | Come **insegnante di scienze**, voglio mostrare in classe le schede e lo scanner, così da spiegare le nuvole in modo coinvolgente. | F01, F04 |

I criteri di accettazione di ogni storia e l'**analisi SWOT** (di Nuvole, CloudSpotter e Zedge) sono nel [PDF della documentazione](docs/Nuvole-documentazione.pdf).

## Tecnologie

- **HTML5**, **CSS3** (responsive, Grid/Flexbox, effetto vetro con `backdrop-filter`), **JavaScript** senza framework
- API del browser: Canvas, Geolocation, Fetch, File, localStorage
- Servizi esterni: [Open-Meteo](https://open-meteo.com), [Unsplash](https://unsplash.com), Google Fonts, Stripe Payment Link (in modalità demo)
- Pubblicazione: GitHub Pages

## Struttura del progetto

```
nuvole/
├── index.html        # struttura della pagina
├── style.css         # stile grafico
├── script.js         # logica (atlante, scanner, meteo, galleria, acquisto demo)
├── img/              # anteprima e sfondo Premium
└── docs/             # documentazione PDF e diagramma dei casi d'uso
```

## Come usarlo

Online: https://nuvolepro.github.io/nuvole/. In locale basta aprire `index.html` con un browser moderno (serve internet per immagini e meteo).
Per attivare pagamenti reali: in `script.js` impostare `DEMO_MODE = false` e inserire il proprio `STRIPE_PAYMENT_LINK`.

## Mission e Vision

- **Mission:** rendere la meteorologia semplice e alla portata di tutti, con uno strumento gratuito, bello da usare e in italiano.
- **Vision:** diventare il punto di riferimento italiano per chi ama il cielo, con community, scanner basato su IA e app per smartphone.

---
Autore: **Babacar Fall** – 5° anno Informatica, corso serale, Istituto Paleocapa (Bergamo) · Novembre 2026
