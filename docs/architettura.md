# Architettura e struttura del progetto

Documento di riferimento per chi sviluppa o mantiene il sito della Polentoteca Chalet Gabriele. Per avvio rapido, comandi e checklist di pubblicazione vedi il [README](../README.md).

## Panoramica

| Aspetto | Scelta |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, JavaScript (nessun TypeScript tranne `open-next.config.ts`) |
| Hosting | Cloudflare Workers tramite `@opennextjs/cloudflare` |
| Dati dinamici | Menu su Cloudflare D1 (SQLite), binding `DB` |
| Immagini | `next/image` ottimizzato dal binding Cloudflare `IMAGES` |
| Lingue | Italiano (predefinita), inglese, spagnolo, tedesco — prefisso nell'URL (`/it`, `/en`, `/es`, `/de`) |
| Stili | CSS Modules per componente/pagina + `globals.css` con variabili di tema |
| Font | Cormorant Garamond e Manrope serviti localmente (`@fontsource-variable`) |
| Test | `node:test` (nessun framework esterno), smoke test sul Worker locale |
| CI | GitHub Actions (`.github/workflows/check.yml`) |

Il sito non ha form, account, analytics né prenotazioni online: le prenotazioni avvengono solo per telefono.

## Albero delle cartelle

```
.
├── .github/workflows/check.yml   CI: lint, test, audit, build Worker, DB locale, smoke test
├── docs/                         Documentazione (questo file)
├── public/images/                Fotografie in WebP servite da next/image
├── scripts/                      Script Node per rilascio, database e smoke test
├── src/
│   ├── app/                      Routing Next.js (App Router)
│   │   ├── [lang]/               Tutte le pagine, sotto il prefisso di lingua
│   │   ├── api/menu/route.js     API JSON del menu
│   │   ├── global-error.js       Errore fatale (fuori dal layout)
│   │   ├── globals.css           Variabili di tema e stili globali
│   │   ├── icon.svg              Favicon
│   │   ├── robots.js             robots.txt generato
│   │   └── sitemap.js            sitemap.xml generata
│   ├── components/               Componenti condivisi
│   ├── config/                   Configurazione del sito e dati del locale
│   ├── i18n/                     Lingue e dizionari
│   └── lib/                      Logica server: metadata, accesso al menu
├── tests/                        Test unitari (node --test)
├── next.config.mjs               Redirect, header di sicurezza, proxy Cloudflare in dev
├── open-next.config.ts           Configurazione OpenNext (default)
├── wrangler.jsonc                Worker, binding D1/Images/Assets
└── eslint.config.mjs, jsconfig.json, postcss.config.mjs
```

`jsconfig.json` definisce l'alias `@/` → `src/`.

## Routing e pagine

Tutte le pagine stanno in `src/app/[lang]/`. Il segmento `[lang]` è validato da `getDictionary()`: una lingua non supportata produce un 404. Le lingue sono pre-generate con `generateStaticParams()` nel layout.

| Percorso | File | Rendering | Note |
| --- | --- | --- | --- |
| `/[lang]` | `page.js` | Statico | Home: hero, intro, piatto forte, numeri, panorama, info pratiche, JSON-LD `Restaurant` |
| `/[lang]/chi-siamo` | `chi-siamo/page.js` | Statico | Storia, Tóc, valori |
| `/[lang]/menu` | `menu/page.js` + `MenuClient.js` | Dinamico | Legge D1 lato server; le tab sono un client component |
| `/[lang]/contatti` | `contatti/page.js` | Statico | Telefono, orari, mappa su richiesta, regole utili |
| `/[lang]/privacy-policy` | `privacy-policy/page.js` | Statico | Usa `LegalPage` |
| `/[lang]/termini-e-condizioni` | `termini-e-condizioni/page.js` | Statico | Usa `LegalPage` |
| `/[lang]/news`, `/[lang]/webcam` | `news/`, `webcam/` | Statico | Segnaposto vuoti, `noindex`, esclusi da sitemap e navigazione |
| `/api/menu?lang=xx` | `api/menu/route.js` | Dinamico | JSON del menu; lingua non valida → italiano; errore → 503 |

File speciali in `[lang]/`:

- `layout.js` — `<html lang>`, header, footer, skip link, transizioni, metadata di base e regola `robots`.
- `error.js` — errore di pagina, testi da `src/i18n/ui.js`.
- `not-found.js` — 404 tradotto (client component: legge la lingua con `useParams`).

**Redirect** (`next.config.mjs`): i percorsi senza lingua (`/`, `/menu`, `/contatti`, …) reindirizzano in modo permanente (308) a `/it/...`. L'elenco viene da `src/config/routes.js`.

**Header di sicurezza** su tutte le risposte: `X-Content-Type-Options`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`. `X-Powered-By` è disattivato.

## Configurazione (`src/config/`)

| File | Contenuto | Quando modificarlo |
| --- | --- | --- |
| `business.js` | Nome, telefono (`display`, `international`, `href` con `+39`), località, altitudine, distanza, query della mappa, **orari settimanali** | Cambio di numero, orari o dati del locale. È l'unica fonte: home, contatti, footer, pagine di errore e JSON-LD la leggono da qui |
| `site.json` | Dominio, dati legali del titolare (ragione sociale, indirizzo, email privacy, P.IVA), flag di approvazione di privacy e termini | Prima della pubblicazione (vedi README) |
| `routes.js` | `publicPaths` (in sitemap e redirect) e `futurePaths` (solo redirect) | Quando si aggiunge una pagina o si rende pubblica news/webcam |

Gli orari sono un array di 7 giorni con stato `aperto` (pranzo e cena), `solo-pranzo` o `chiuso`. La pagina contatti mostra la tabella completa; la home mostra solo le eccezioni, calcolate da `hoursExceptions()`. Le etichette tradotte dei giorni e degli stati sono in `contact.cards.hoursDays` e `contact.cards.hoursStates` dei dizionari.

## Internazionalizzazione (`src/i18n/`)

- `config.js` — `locales`, `defaultLocale` (`it`), `isLocale()`.
- `dictionaries.js` — carica il JSON della lingua (solo server, `server-only`).
- `locales/{it,en,es,de}.json` — tutti i testi del sito, organizzati per pagina: `nav`, `header`, `layout`, `home`, `about`, `menu`, `contact`, `news`, `webcam`, `privacy`, `termini`, `map`, `footer`, `legal`. Includono anche i testi alternativi delle immagini (`home.images`, `about.images`).
- `ui.js` — testi delle pagine di errore e 404, che non possono usare `getDictionary()` perché sono client component.

Regole:

- Le quattro lingue devono avere **le stesse chiavi** (verificato da `tests/release.test.mjs`).
- I file devono essere salvati in UTF-8: un test segnala caratteri corrotti (es. `pu?` al posto di `può`).
- Alcuni testi contengono HTML semplice (`<strong>`, `<em>`, `<br />`) e sono resi con `dangerouslySetInnerHTML`. Vanno modificati solo da chi gestisce il codice, mai da input esterni.
- Il dizionario viene passato come prop ai componenti server. Non passarlo a componenti `'use client'`: finirebbe interamente nel JavaScript inviato al browser.

Le traduzioni del menu non sono nei dizionari ma nel database (colonne `_en`, `_es`, `_de`).

## Componenti (`src/components/`)

| Componente | Tipo | Ruolo |
| --- | --- | --- |
| `header/Header.js` | Server | Logo, navigazione, selettore lingua |
| `nav/Nav.js` | Server | Link principali (Home, Chi siamo, Menu, Contatti) |
| `language-selector/LanguageSelector.js` | Client | Dropdown lingua; mantiene la pagina corrente cambiando solo il prefisso |
| `footer/Footer.js` | Server | Navigazione, link legali, contatti, copyright |
| `map/Map.js` | Client | Google Maps caricata **solo dopo il click** dell'utente (nessuna richiesta a Google prima) |
| `legal/LegalPage.js` | Server | Privacy e termini: sezioni e dettagli privacy (`privacy.details`) dal dizionario, dati del titolare da `site.json`; mostra un avviso di bozza finché non approvati |
| `transition/page-transition.js` | Client | Sipario introduttivo alla prima visita della sessione (`sessionStorage`); saltato con `prefers-reduced-motion` |
| `transition/route-transition.js` | Client | Dissolvenza a ogni cambio di pagina |

## Menu e database

### Flusso dei dati

```
Pagina /[lang]/menu ─┐
                     ├─► lib/menu.js getMenu(lang) ──► Cache API Workers (60 s, per lingua)
API /api/menu ───────┘                │ miss
                                      ▼
                         lib/db-menu.js getMenuFromDB(db, lang) ──► D1 (binding DB)
```

- `src/lib/menu.js` — ottiene il binding da `getCloudflareContext()`, usa la cache del Worker (chiave `https://menu-cache.internal/v2/<lang>`, TTL 60 s). Gli errori non vengono messi in cache.
- `src/lib/db-menu.js` — tre query parallele, scelta del testo tradotto con fallback all'italiano, validazione dei campi JSON (un menu fisso corrotto viene scartato senza rompere il resto). Se il menu risulta vuoto lancia un errore.
- Se D1 non risponde, la pagina menu mostra un messaggio con il numero di telefono invece di un errore; l'API risponde 503 con `Retry-After`.

Dopo una modifica ai dati, le pagine possono mostrare il menu precedente per al massimo 60 secondi.

### Schema

| Tabella | Campi principali | Campi tradotti (`_en`, `_es`, `_de`) |
| --- | --- | --- |
| `menu_sezioni` | `id`, `label`, `nota`, `tipo` (`alacarta` \| `self`), `ordine` | `label`, `nota` |
| `menu_piatti` | `sezione_id`, `nome`, `desc`, `prezzo`, `prezzi_multipli` (JSON), `special` (0/1), `ordine` | `nome`, `desc` |
| `menu_fissi` | `nome`, `prezzo`, `incluso` (JSON array), `portate` (JSON array di `{label, voci[]}`), `ordine` | `nome`, `incluso`, `portate` |

File in `src/lib/`: `menu-schema.sql` (schema base), `menu-seed.sql` e `menu-seed-i18n.sql` (dati iniziali), `menu-migration-i18n.sql` (storico, sostituito dallo script di migrazione).

### Script

| Comando | Effetto |
| --- | --- |
| `npm run db:migrate [-- --remote]` | Crea le tabelle mancanti e aggiunge solo le colonne di traduzione assenti. Ripetibile, non cancella dati |
| `npm run db:seed [-- --remote]` | Carica i dati iniziali; si interrompe se il database è già popolato |
| `npm run db:check [-- --remote]` | Verifica schema e dati senza modificare nulla |

Senza `--remote` gli script agiscono sul database locale di Wrangler (`.wrangler/`). `scripts/db-schema.mjs` definisce colonne obbligatorie e tradotte, ed è condiviso con i test.

## SEO e metadata

Gestiti da `src/lib/site.js`:

- `siteUrl()` — restituisce il dominio da `site.json` solo se è un URL HTTPS pulito; altrimenti `null`.
- `pageMetadata(lang, path, title, description)` — titolo, descrizione e, **solo se il dominio è configurato**: canonical, `hreflang` per le quattro lingue più `x-default` (italiano), Open Graph con immagine (`shareImage`, ora `vista.webp`) e Twitter card `summary_large_image`.
- `restaurantJsonLd(lang, description)` — dati strutturati schema.org `Restaurant` inseriti nella home (nome, telefono, indirizzo, cucina; URL e immagine se il dominio è configurato).

**Blocco dell'indicizzazione:** finché `site.json` non ha dominio, `privacy.approved` e `termsApproved`, il layout imposta `noindex, nofollow` e `robots.txt` vieta tutto. Quando i requisiti sono soddisfatti, `robots.txt` consente la scansione (escluse `/api/`, news e webcam) e indica la sitemap. La sitemap contiene solo `publicPaths` × 4 lingue, con le alternative di lingua.

## Privacy

- Nessun cookie proprio, nessun analytics.
- `sessionStorage` conserva solo il flag `intro-shown` per l'animazione iniziale.
- Google Maps si carica solo su richiesta esplicita; prima viene mostrato un avviso con il link all'informativa Google.
- Le pagine privacy e termini leggono i dati del titolare da `site.json` e conservazione, basi giuridiche e trasferimenti da `privacy.details` del dizionario della lingua; i campi vuoti mostrano "da confermare".
- Le prenotazioni sono solo telefoniche: la sezione "Contatti telefonici" della privacy descrive quali dati vengono annotati. Allergie e intolleranze sono dati relativi alla salute (art. 9 GDPR): se cambia il modo di gestirle, aggiornare quella sezione e `privacy.details`.

## Test e controlli automatici

| File | Cosa verifica |
| --- | --- |
| `tests/menu.test.mjs` | Lettura del menu da un SQLite reale costruito con schema e seed: tutte le lingue, fallback all'italiano, JSON corrotti, database vuoto, binding mancante, schema incompatibile |
| `tests/metadata.test.mjs` | Metadata senza dominio, canonical/hreflang, sitemap, immagine di condivisione, JSON-LD, prefisso `+39` del telefono, orari, assenza di caratteri corrotti nei dizionari |
| `tests/release.test.mjs` | Requisiti di pubblicazione (`site.json` e `privacy.details` in ogni lingua), stesse chiavi in tutti i dizionari |
| `scripts/smoke-worker.mjs` | Avvia il Worker con `wrangler dev` e verifica 32 pagine (8 percorsi × 4 lingue), API, redirect, 404, header, pagine segnaposto vuote, mappa non caricata automaticamente |

Comandi: `npm test`, `npm run lint` (zero warning ammessi), `npm run check` (lint + test + build Next).

La CI su GitHub esegue a ogni push e pull request: `npm ci`, lint, test, `npm audit`, build del Worker, migrazione e seed del DB locale, `db:check`, smoke test. Non pubblica e non tocca il database remoto.

## Pubblicazione

`npm run deploy` esegue nell'ordine: `release:check` (requisiti di `site.json` e testi privacy in ogni lingua, vedi `scripts/release-requirements.mjs`), lint, test, build OpenNext, `db:check --remote`, deploy. `npm run upload` è uguale ma carica una versione senza attivarla. Le migrazioni remote non sono mai eseguite automaticamente.

Configurazione del Worker in `wrangler.jsonc`: nome `chaletgabriele`, binding `ASSETS`, `IMAGES`, `DB` (database `chalet-menu`), auto-riferimento `WORKER_SELF_REFERENCE` richiesto da OpenNext, observability attiva.

## Come fare…

- **Cambiare un testo:** modificarlo nei quattro file `src/i18n/locales/*.json`, mantenendo le stesse chiavi.
- **Cambiare numero di telefono o orari:** solo `src/config/business.js`. Controllare poi i testi dei dizionari che citano il numero (es. termini e condizioni).
- **Aggiungere una pagina:** creare `src/app/[lang]/<percorso>/page.js` con `generateMetadata` che usa `pageMetadata()`, aggiungere il percorso a `publicPaths` in `src/config/routes.js`, il link in `Nav.js`/`Footer.js` e le chiavi nei quattro dizionari. Aggiornare l'elenco in `scripts/smoke-worker.mjs`.
- **Rendere pubblica news o webcam:** spostare il percorso da `futurePaths` a `publicPaths`, togliere `robots: noindex` dalla pagina, rimuovere l'esclusione in `src/app/robots.js` e l'aspettativa di pagina vuota nello smoke test, aggiungere il link alla navigazione.
- **Aggiungere una lingua:** aggiungere il codice in `src/i18n/config.js`, il JSON in `locales/` e in `dictionaries.js`, le voci in `ui.js` e `LanguageSelector.js`, le colonne di traduzione in `scripts/db-schema.mjs`, la scelta della colonna in `db-menu.js`.
- **Sostituire una foto:** salvare in WebP in `public/images/` mantenendo nome e proporzioni, oppure aggiornare `width`/`height` nel componente `Image`.
