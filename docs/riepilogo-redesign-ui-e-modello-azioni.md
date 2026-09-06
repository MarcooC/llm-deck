# Riepilogo lavori — Redesign UI e modello ad azioni incrementali

Documento di sintesi del lavoro svolto sul branch `gui-redesign-inserimento-testo`.
Serve come punto di ripresa per le prossime sessioni.

Data: 2026-09-06

---

## 1. Obiettivo del lavoro

Il lavoro è partito da una richiesta di rivisitazione dell'interfaccia grafica ed è
evoluto in quattro fasi, fino a ridefinire il modello di interazione dell'applicazione.

| Fase | Contenuto | Stato |
| --- | --- | --- |
| 1 | Primo redesign a blocchi (composer in basso, conversazione al centro, risorse a sinistra, opzioni a destra) | Superata dalla fase 2 |
| 2 | Riscrittura in stile LLM moderno (ChatGPT/Claude/Gemini): canvas aperto e overlay floating | Completata |
| 3 | Documentazione dello stile come standard vincolante per gli sviluppi futuri | Completata |
| 4 | Passaggio dal modello a "opzioni" al modello ad **azioni incrementali** | Completata |

---

## 2. Il modello ad azioni incrementali

È il cuore concettuale del lavoro. L'utente avanza per azioni successive, una alla volta.

### Flusso

1. L'utente esprime un obiettivo nel composer.
2. Il backend lo decodifica e propone una o più **azioni**. Ogni azione porta con sé
   il `tool` che la implementa e i `parameters` che quel tool accetta.
3. L'utente accetta un'azione: la card si espande **inline** in un piccolo form parametri.
4. I parametri obbligatori non compilati bloccano il lancio (pulsante realmente `disabled`).
5. Al lancio: viene emesso `actionLaunched`, viene aggiunta una conferma in conversazione
   e viene aggiunto uno step numerato allo **storico breadcrumb** a sinistra.
6. Le **risorse** prodotte dalle azioni si accumulano in un overlay separato, sotto lo storico.

### Tipi di parametro supportati

`text`, `number`, `date`, `boolean`, `select` (con opzioni proposte dal backend).
Ogni parametro può essere `required` e può avere un `hint` e un valore di default.

### Caso d'uso di riferimento (gestionale)

L'utente chiede "creare un ordine di vendita ad un cliente". Il backend individua il tool
`sales.order.create`, che accetta il cliente, la data di consegna, un riferimento e un flag
di urgenza. L'utente seleziona l'azione, indica il cliente e la avvia. Se il flusso si ferma,
l'utente può essere rediretto alla vera funzione di gestione ordini del gestionale, con i dati
aggiornati dalle azioni eseguite nel deck.

### Principio invariante

**Il deck non esegue mai un'azione.** Raccoglie intento e parametri, li emette, e renderizza
ciò che il backend restituisce. Resta quindi neutro rispetto a provider, modello e backend.

### Predisposizioni future

- `ActionHistoryStatus` prevede già lo stato `provisional` oltre a `launched`. Gli step
  provvisori sono renderizzati tratteggiati e con badge "Da approvare". La logica di
  approvazione di un piano **non è implementata**: è un'evoluzione futura dichiarata.
- Gli allegati di risorse indipendenti dalle azioni sono esplicitamente fuori scope.

---

## 3. Contratti TypeScript

Definiti in `projects/llm-deck-angular/src/lib/models.ts`:

| Tipo | Ruolo |
| --- | --- |
| `ActionProposal` | Azione proposta dal backend: `id`, `title`, `description?`, `tool?`, `parameters?` |
| `ActionParameter` | Union discriminata su `type`: `text` / `number` / `date` / `boolean` / `select` |
| `ActionParameterOption` | Opzione di un parametro `select`: `value`, `label` |
| `ActionParameterValues` | Mappa nome → valore raccolta dal form |
| `ActionLaunch` | Payload emesso al lancio: `{ action, values }` |
| `ActionHistoryEntry` | Step dello storico: `id`, `actionId`, `title`, `status`, `values`, `step` |
| `ActionHistoryStatus` | `'launched' \| 'provisional'` |
| `ResourceItem` | Oggetto prodotto da un'azione, con `originActionId?` |
| `ConversationEntry` | Voce di conversazione (`user` / `system`) |

Il tipo `OptionCard` della versione precedente è stato **rimosso**.

---

## 4. Architettura dei componenti

`LlmDeckComponent` orchestra componenti presentazionali piccoli e focalizzati.
Tutti usano `ViewEncapsulation.ShadowDom`.

| Componente | Responsabilità |
| --- | --- |
| `llm-deck-conversation-log` | Canvas della conversazione (`role="log"`, live region) |
| `llm-deck-composer` | Pill flottante di inserimento testo con azioni ai bordi interni |
| `llm-deck-actions-panel` | Pannello flottante a destra con le azioni proposte |
| `llm-deck-action-card` | Singola card con form parametri inline e validazione |
| `llm-deck-history-panel` | Breadcrumb a sinistra delle azioni avviate |
| `llm-deck-resources-panel` | Pannello a sinistra delle risorse prodotte |

Il precedente `options-panel.ts` è stato eliminato.

### API pubblica di `LlmDeckComponent`

| Membro | Tipo | Descrizione |
| --- | --- | --- |
| `goal` | `input<string>` | Obiettivo iniziale, mostrato come prima voce di conversazione |
| `resources` | `input<readonly ResourceItem[]>` | Risorse prodotte dalle azioni |
| `actions` | `input<readonly ActionProposal[]>` | Azioni proposte dal backend |
| `goalSubmitted` | `output<string>` | Messaggio inviato dall'utente |
| `actionLaunched` | `output<ActionLaunch>` | Azione avviata con i valori dei parametri |
| `addSystemEntry(text)` | metodo | Aggiunge una voce di sistema (pensato per SSE) |
| `history()` | signal readonly | Breadcrumb delle azioni avviate |

---

## 5. Linguaggio visivo

Canvas aperto con overlay flottanti in foreground, in stile prodotti LLM moderni:

- conversazione senza cornice, colonna centrata `max-width: 46rem`;
- composer a pillola ancorato in basso al centro, `min(46rem, calc(100% - 2.5rem))`,
  con toggle ausiliari sul bordo interno sinistro e invio circolare sul destro;
- superfici traslucide `rgba(255,255,255,.9)` con `backdrop-filter: blur()`, bordo hairline
  e ombra morbida;
- verde brand `#1e5b45` per messaggi utente e azioni primarie, ambra `#da7b2c` riservata
  esclusivamente ai focus ring;
- ogni overlay è richiudibile e riapribile tramite una pill toggle discreta;
- sotto `60rem` gli overlay occupano la larghezza disponibile e partono chiusi.

Il design system completo è documentato in
`.github/instructions/angular-llm-deck.instructions.md` ed è **vincolante** per il lavoro futuro.

---

## 6. Documentazione aggiornata

| File | Aggiornamento |
| --- | --- |
| `.github/instructions/angular-llm-deck.instructions.md` | Sezione *UI Design System*, sezione *Action Model*, sottosezione *Action cards and history*, regole di accessibilità e validazione |
| `AGENTS.md` | Sezione *The Action Model*, principi di prodotto, sezione *UI and Accessibility* |
| `README.md` | Sezione *The action model*, *Interface design*, tabella componenti, tabella API pubblica |

Le istruzioni si applicano automaticamente a ogni file `.ts`, `.html`, `.scss`, `.css`.

---

## 7. Stato di compilazione e distribuzione

Il progetto è compilato e verificato **in entrambe le forme di distribuzione**.

### 7.1 Componente Angular "classico"

- Pacchetto prodotto in `dist/llm-deck-angular` tramite `npm run build:library`.
- Integrazione: import di `LlmDeckComponent` da `llm-deck-angular`, binding di
  `[goal]`, `[resources]`, `[actions]` ed eventi `(goalSubmitted)`, `(actionLaunched)`.
- L'app demo in `src/app` usa questa modalità ed è servita da `npm start`.

### 7.2 Custom Web Component (plain JavaScript)

- Bundle prodotto in `dist/llm-deck-element/browser` tramite `npm run build:element`.
- L'elemento `<llm-deck>` viene registrato da `projects/llm-deck-element/src/main.ts`
  tramite `createCustomElement` di `@angular/elements`.
- **Verificato** in una pagina HTML statica che simula un applicativo legacy: l'elemento
  si registra, legge l'attributo `goal`, riceve le azioni come **proprietà JavaScript**
  (`deck.actions = [...]`) ed emette `goalSubmitted` e `actionLaunched` come
  `CustomEvent`, il cui payload è disponibile in `event.detail`.
- Grazie allo Shadow DOM il deck si presenta correttamente **anche senza includere il CSS
  globale** della pagina ospite, e i suoi stili non contaminano la pagina.

#### Modifiche fatte per rendere praticabile l'incorporamento

1. `outputHashing` impostato a `none` per il solo progetto `llm-deck-element`: il bundle si
   chiama in modo stabile `main.js`, quindi una JSP può referenziarlo con un percorso fisso
   senza dover leggere il nome hashato a ogni build.
2. `projects/llm-deck-element/src/index.html` riscritto: prima referenziava `llm-deck-root`,
   un tag che non viene mai registrato e che quindi produceva una pagina vuota. Ora mostra
   un esempio d'uso reale in plain JavaScript.

#### Esempio di integrazione in una pagina JSP

```html
<div id="llm-deck-host" style="height:80vh">
  <llm-deck id="deck" goal="Vorrei creare un ordine di vendita"></llm-deck>
</div>

<script src="/static/llm-deck/main.js" type="module"></script>
<script>
  customElements.whenDefined('llm-deck').then(function () {
    var deck = document.getElementById('deck');

    // Gli input complessi si passano come proprietà, non come attributi.
    deck.actions = [{
      id: 'create-sales-order',
      title: 'Crea ordine di vendita',
      tool: 'sales.order.create',
      parameters: [{
        type: 'select', name: 'cliente', label: 'Cliente', required: true,
        options: [{ value: 'acme', label: 'ACME S.p.A.' }]
      }]
    }];

    deck.addEventListener('actionLaunched', function (event) {
      // event.detail = { action, values }
      console.log(event.detail.action.id, event.detail.values);
    });
  });
</script>
```

Note per l'integratore:

- gli **attributi** HTML valgono solo per gli input stringa semplici (`goal`);
  liste e oggetti vanno assegnati come **proprietà** JS;
- il deck occupa l'altezza del contenitore: assegnare un'altezza esplicita all'host;
- `styles.css` accanto a `main.js` contiene solo reset globali minimi; l'aspetto del deck
  è interamente dentro lo Shadow DOM.

---

## 8. Comandi

| Scopo | Comando |
| --- | --- |
| Test della libreria | `npm run test:library` |
| Test di tutti i progetti (watch) | `npm test` |
| Avvio dell'app demo | `npm start` |
| Build della libreria Angular | `npm run build:library` |
| Build del Custom Element | `npm run build:element` |
| Build dell'app demo | `npm run build` |

**Attenzione:** `tsconfig.json` mappa `llm-deck-angular` su `./dist/llm-deck-angular`.
Dopo ogni modifica alla libreria bisogna eseguire `npm run build:library` prima che l'app
demo veda le modifiche. Se il browser continua a servire il bundle vecchio, cancellare la
cache Vite con `rm -rf .angular` e riavviare.

---

## 9. Stato dei test

| Progetto | Test |
| --- | --- |
| `llm-deck-angular` | 12 passati |
| `llm-deck` (app demo) | 2 passati |
| `llm-deck-element` | 1 passato |

I test della libreria coprono il flusso ad azioni end-to-end: espansione della card,
validazione dei parametri obbligatori, valori emessi in `actionLaunched`, step nel breadcrumb,
conferma in conversazione, richiusura del form dopo il lancio, e gestione indipendente
degli overlay.

Poiché i componenti usano Shadow DOM, i test raggiungono gli elementi attraversando gli
shadow root annidati, non tramite il light DOM.

---

## 10. Trappole note dell'ambiente

- `window.matchMedia` non esiste in jsdom: la funzione `isNarrowViewport()` in
  `llm-deck-angular.ts` deve mantenere la guardia sul tipo, altrimenti tutti i test falliscono.
- I tool MCP `angular-cli` puntano al repository principale `/home/marco/Sviluppo/llm-deck`
  e non al worktree: usare `npm` / `npx ng` da terminale.
- La build dell'element ripulisce `dist/llm-deck-element`: eventuali file di prova aggiunti
  a mano in quella cartella vengono cancellati.

---

## 11. Prossimi passi concordati

Raffinamento delle funzionalità **Risorse**, **Storico** e **Azioni**, non ancora avviato.
Possibile evoluzione già discussa: rendere storico e breadcrumb "provvisori" fino
all'approvazione del piano da parte dell'utente, sfruttando lo stato `provisional`
già modellato e renderizzato.
