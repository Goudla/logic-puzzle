import type { Sentences } from './en';

/** Not yet checked by a native speaker. */
export const it: Sentences = {
  stop: '. ', comma: ', ',
  failed: 'Non ha funzionato. Non è cambiato niente.',
  back: 'Indietro', home: 'Inizio', close: 'Chiudi', cancel: 'Annulla', done: 'Fatto', settings: 'Impostazioni', play: 'Gioca', hint: 'Indizio', skip: 'Salta', now: 'adesso', today: 'Oggi', fresh: 'Nuovo', hard: 'Difficile',
  level: (n) => `Livello ${n}`,
  of: (n, all) => `${n} su ${all}`,
  points: (n) => `${n} ${n === 1 ? 'punto' : 'punti'}`,
  pointsUnder: (n) => (n === 1 ? 'punto' : 'punti'),
  hours: (h, min) => (h ? `${h} h${min ? ` ${min} min` : ''}` : `${min} min`),
  left: (time) => `Ancora ${time}`,

  main: {
    you: 'Tu', somethingNew: 'qualcosa di nuovo',
    weekDone: (n, all) => `${n} giorni su ${all}.`,
    toWeek: (days) => `Settimana completa tra ${days} ${days === 1 ? 'giorno' : 'giorni'}`,
    weekFull: 'La tua settimana è completa!',
    forContest: (n) => `Livello ${n}, per la tua sfida`,
    daily: 'Del giorno', dailyFrom: (n) => `Si apre dopo il livello ${n}`, dailyDone: (time) => `Finito in ${time}`, dailyNew: 'Uno nuovo oggi',
    contest: 'Sfida', contestIdle: '24 ore', timeUp: 'Tempo scaduto!',
  },

  learn: {
    title: 'Come si gioca', step: (n, all) => `Passo ${n} di ${all}`,
    marked: (where) => `Segnato: ${where}`,
    allThere: 'È tutto qui.', onceMore: 'Tocca ancora, veloce!',
    astray: (many) => (many ? 'Non ancora. Usa le caselle tratteggiate.' : 'Non ancora. Usa la casella tratteggiata.'),
    another: 'Prova un’altra casella.',
    toGame: 'Torna al gioco', toFirst: 'Gioca il livello 1', next: 'Prossimo passo',
    now: 'la stai imparando', later: 'Una regola da imparare',
  },

  board: {
    square: (row, column, land, state) => `Riga ${row}, colonna ${column}, ${land}, ${state}`,
    at: (row, column) => `riga ${row}, colonna ${column}`,
    empty: 'vuota', crossed: 'barrata', markedOut: 'da barrare', wrongPlace: 'nel posto sbagliato',
    cross: 'Barra', clear: 'Cancella',
    back: 'Annullato', cleared: (where) => `Cancellato: ${where}`, crossedAt: (where) => `Barrato: ${where}`,
  },

  playing: {
    score: 'Punti', daily: 'Schema', level: 'Livello', aHardOne: 'difficile', hardLevel: 'Livello difficile',
    livesLeft: (n) => `Vite: ${n}.`, livesOf: (n, all) => `Vite: ${n} su ${all}`,
    rules: 'Le regole.', broken: (rules) => `Ora non è rispettato: ${rules}.`, toDo: (lands) => `Mancano: ${lands}`, nothing: 'nessuna',
    notHere: 'Qui no', tooClose: 'Troppo vicino!', rowTaken: 'Riga occupata!', columnTaken: 'Colonna occupata!', tapUndo: 'Tocca Annulla', halfway: 'A metà strada!', nothingToUndo: 'Niente da annullare', undosUsed: 'Già usato due volte',
    runOf: (n) => `${n} giusti di fila`, runOver: 'La tua serie ricomincia.', noRule: 'Nessuna regola è infranta, ma così gli altri non ci stanno.', larger: 'Regole più grandi', noMistakes: 'senza errori', allCrossed: 'Tutto barrato', oneCrossed: 'Questo è a posto',
    goOn: 'Continua', keepGoing: 'Continua', sameBoard: 'Stesso schema', startAgain: 'Ricomincia', emptyBoard: 'Schema vuoto',
    clears: 'Questo svuota tutto lo schema.', clearIt: 'Sì, svuota', keepPlaying: 'Continua',
  },

  helpers: {
    undo: 'Annulla', undosLeft: (n) => `Errori che puoi ancora annullare: ${n}.`, ruleOut: 'Barra 3', placeOne: 'Trova uno', from: (name, n) => `${name}, dal livello ${n}`,
    lessons: { ruleOut: 'Nuovo! «Barra 3» barra per te tre caselle sbagliate. Provalo.', placeOne: 'Nuovo! «Trova uno» ti mostra una casella giusta. Provalo.', hint: 'Nuovo! «Indizio» mostra il prossimo passo e dice perché. Provalo.' },
    clear: (n) => (n === 1 ? 'Cancellala' : 'Cancellale'), cross: (n) => (n === 1 ? 'Barrala' : 'Barrale'),
    wrongCrosses: (n) => (n === 1 ? 'Questa croce è nel posto sbagliato.' : `Queste ${n} croci sono nel posto sbagliato.`),
  },

  finish: {
    dailyDone: 'Schema del giorno finito!', levelDone: (n) => `Livello ${n} finito!`, next: 'Prossimo livello',
    time: 'il tuo tempo', best: 'il tuo migliore', daysIn: (month) => `giorni di ${month}`, score: 'punti', inARow: 'giusti di fila', levels: 'livelli di fila',
    contestPoints: (n) => (n === 1 ? 'punto della sfida' : 'punti della sfida'),
    soFar: (n) => `Sfida finora: ${n} ${n === 1 ? 'punto' : 'punti'}`, bestYet: 'La tua sfida migliore!',
    timeUp: (n) => `Tempo scaduto! La tua sfida è finita con ${n} ${n === 1 ? 'punto' : 'punti'}.`,
    newOne: { face: 'Una faccia nuova!', frame: 'Una cornice nuova!', thing: 'Nuovo sulla tua mappa!' }, newOnes: 'Cose nuove!',
    bigger: { why: (n) => `${n} livelli senza aiuto e senza errori!`, ask: 'Vuoi schemi più grandi e difficili d’ora in poi? Puoi tornare indietro nelle impostazioni.', yes: 'Sì, più grandi', no: 'Continua come prima' },
    todayShort: 'Oggi', yourDays: 'I tuoi giorni. Più corto è più veloce.', times: (all) => `I tuoi tempi. ${all}`, first: 'Il tuo primo. Il prossimo avrà un tempo da battere.',
  },

  days: {
    title: 'Schemi del giorno', sizes: (n) => `${n} per ${n}`, levels: ['per iniziare', 'facile', 'medio', 'tosto', 'feroce'], same: 'È lo stesso per tutti.', none: 'Un aggiornamento porta altri schemi del giorno. I livelli non finiscono mai.',
    todayAnd: (today, best) => `Oggi: ${today}. Il tuo migliore: ${best}`, fastest: (time) => `Il tuo migliore: ${time}`, again: 'Gioca di nuovo',
    earlier: 'Mese precedente', later: 'Mese successivo', doneOf: (n, all) => `${n} giorni finiti su ${all}`, open: 'I giorni passati restano aperti.',
    today: 'oggi', doneIn: (time) => `finito in ${time}`, notPlayed: 'non giocato',
  },

  contest: {
    title: 'Sfida di 24 ore', play: (n) => `Gioca il livello ${n}`, how: 'Quanti punti in 24 ore?', again: 'Ancora una?', start: 'Inizia le mie 24 ore',
    asleep: 'Il tempo passa anche mentre dormi. Puoi iniziare una nuova sfida quando vuoi.',
    best: 'Migliori punteggi qui', who: 'Qui ci sono i giocatori di questo dispositivo e le tue migliori sfide passate. Nessun altro.',
  },

  you: {
    title: 'Tu', players: 'Giocatori', name: 'Un nome, se vuoi', nameLabel: 'Il tuo nome, se vuoi',
    faces: 'Facce', frames: 'Cornici', things: 'Sulla tua mappa', earned: 'Qui tutto si guadagna giocando e resta tuo. Niente è in vendita.',
    newOne: { face: 'Una faccia nuova', frame: 'Una cornice nuova', thing: 'Per la tua mappa' }, isNew: 'nuovo',
    notYet: (name, todo, have, need) => `${name}, non ancora. ${todo}: ${have} su ${need}`,
    fullWeek: 'Una settimana completa!', nextWeek: 'La prossima inizia il prossimo giorno in cui giochi.', week: (n, all) => `${n} giorni su ${all}`,
    todayDone: 'Oggi è fatto.', playToday: 'Finisci uno schema oggi.',
    moreForWeek: (n) => (n === 1 ? 'Ancora un giorno per finire la settimana.' : `Ancora ${n} giorni per finire la settimana.`),
    missed: 'Salti un giorno? Non perdi niente.',
    goals: {
      levels: (n) => `Vinci ${n} livelli`, weeks: (n) => (n === 1 ? 'Completa una settimana' : `Completa ${n} settimane`), dailies: (n) => `Fai ${n} schemi del giorno`, contest: (n) => `Fai ${n} punti in una sfida`,
    },
  },

  players: {
    title: 'Chi gioca?', nameless: (n) => `Giocatore ${n}`, playing: 'In gioco', playingNow: 'sta giocando', add: 'Aggiungi un giocatore', own: 'Ogni giocatore ha i suoi livelli, le sue impostazioni e le sue cose. Restano su questo dispositivo.',
    fresh: 'Un nuovo giocatore', freshAbout: (name) => `Inizia dal livello 1. La partita di ${name} resta al sicuro, e puoi tornarci da qui.`, addIt: 'Aggiungi',
    remove: (name) => `Elimina ${name}`, removeAsk: (name) => `Eliminare ${name}?`, removeAbout: (name) => `Tutti i livelli e le cose di ${name} andranno persi per sempre.`, removeIt: 'Elimina', removed: (name, next) => `${name} non c’è più. Ora gioca ${next}.`,
  },

  options: {
    music: 'Musica', sound: 'Effetti sonori', vibration: 'Vibrazione', patterns: 'Disegni sui colori', patternsAbout: 'Aiuta quando i colori si somigliano.', noteAround: 'Barra per me', noteAroundAbout: 'Barra le caselle bloccate.',
    lessMovement: 'Meno movimento', slowTaps: 'Doppio tocco più lento', slowTapsAbout: 'Più tempo per il secondo tocco.', bigger: 'Schemi più grandi', biggerAbout: 'Spegni per tornare a quelli di sempre. Uno schema iniziato resta.',
    language: 'Lingua', asPhone: 'Come questo dispositivo', grownUps: 'Per i grandi',
    private: 'Niente pubblicità, niente account, nessun dato raccolto. Tutto resta su questo dispositivo se un adulto non lo condivide.',
    over: 'Ricomincia da zero', overAsk: 'Ricominciare da zero?', overAbout: (name) => `${name} torna al livello 1. I risultati del giorno, le sfide e le cose di ${name} andranno persi per sempre.`,
  },

  sum: { wrong: 'Non proprio. Eccone un altro.', right: (label) => `Giusto. Ora puoi toccare «${label}».`, ask: 'Un conto per un adulto:', label: (a, b) => `${a} per ${b}` },

  keep: {
    title: 'Metti al sicuro il gioco',
    why: 'Salva in un file le partite di tutti i giocatori. Se questo dispositivo si rompe o ne hai uno nuovo, carica lì il file.',
    save: 'Salva in un file', saveAbout: 'Il file contiene il nome, i livelli e le cose di ogni giocatore. Va solo dove lo metti tu.', saved: 'Se l’hai salvato, controlla che il file sia dove lo volevi.',
    load: 'Carica un file', wrongFile: 'Questo file non è di questo gioco. Non è cambiato niente.', newerFile: 'Questo file viene da una versione più nuova del gioco. Aggiorna il gioco e riprova.',
    loadAsk: 'Caricare questa partita?', from: (date) => `Salvata il ${date}.`, loadAbout: 'Prende il posto di tutti i giocatori che ora sono su questo dispositivo. Non si può annullare. Salvali prima, se vuoi tenerli.', loadIt: 'Carica', loaded: 'Caricata. Ognuno è di nuovo dov’era.',
    who: (name, level) => `${name}, livello ${level}`,
  },

  share: {
    daily: 'Condividi questo risultato', dailyAbout: 'Apre il menu di condivisione del dispositivo con il tuo tempo. La soluzione non si vede mai.', go: 'Condividi',
    friend: 'Dillo a qualcuno', friendAbout: 'Apre il menu di condivisione del dispositivo con un link al gioco.', copied: 'Copiato. Puoi incollarlo in un messaggio.',
    feedback: 'Manda un commento', feedbackAbout: 'Per favore, non mettere nomi: chiunque può leggere quello che scrivi. Si apre una pagina pubblica nel browser e per scrivere serve un account GitHub gratuito.', open: 'Apri la pagina',
  },

  about: {
    title: 'Informazioni', version: (v) => `Versione ${v}`,
    private: 'Niente di quello che fai in questo gioco viene raccolto, e niente lascia questo dispositivo se un adulto non lo condivide. Non ci sono pubblicità, account o cose da comprare.',
    privacy: 'Privacy', credits: 'Crediti', free: 'Questo gioco è libero e aperto. Chiunque può leggere, copiare e cambiare il suo codice, con licenza MIT.', code: 'Guarda il codice',
    licences: 'Licenze', licencesAbout: 'Questo gioco si basa sul lavoro di molte altre persone. Queste sono le loro licenze, in inglese.',
  },
};
