import type { Sentences } from './en';

/** Not yet checked by a native speaker. */
export const nl: Sentences = {
  stop: '. ', comma: ', ',
  failed: 'Dat lukte niet. Er is niets veranderd.',
  back: 'Terug', home: 'Begin', close: 'Sluiten', cancel: 'Annuleren', done: 'Klaar', settings: 'Instellingen', play: 'Spelen', hint: 'Tip', skip: 'Overslaan', now: 'nu', today: 'Vandaag', fresh: 'Nieuw', hard: 'Moeilijk',
  level: (n) => `Level ${n}`,
  of: (n, all) => `${n} van ${all}`,
  points: (n) => `${n} ${n === 1 ? 'punt' : 'punten'}`,
  pointsUnder: (n) => (n === 1 ? 'punt' : 'punten'),
  hours: (h, min) => (h ? `${h} u${min ? ` ${min} min` : ''}` : `${min} min`),
  left: (time) => `Nog ${time}`,

  main: {
    you: 'Jij', somethingNew: 'iets nieuws',
    weekDone: (n, all) => `${n} van ${all} dagen gedaan.`,
    toWeek: (days) => `Volle week over ${days} ${days === 1 ? 'dag' : 'dagen'}`,
    weekFull: 'Je week is vol!',
    forContest: (n) => `Level ${n}, voor je wedstrijd`,
    daily: 'Dagelijks', dailyFrom: (n) => `Opent na level ${n}`, dailyDone: (time) => `Klaar in ${time}`, dailyNew: 'Er is een nieuwe',
    contest: 'Wedstrijd', contestIdle: '24 uur', timeUp: 'De tijd is om!',
  },

  learn: {
    title: 'Zo speel je', step: (n, all) => `Stap ${n} van ${all}`,
    marked: (where) => `Gemarkeerd: ${where}`,
    allThere: 'Dat is alles.', onceMore: 'Nog één tik, snel!',
    astray: (many) => (many ? 'Nog niet. Gebruik de vakjes met streepjes.' : 'Nog niet. Gebruik het vakje met streepjes.'),
    another: 'Probeer een ander vakje.',
    toGame: 'Terug naar het spel', toFirst: 'Level 1 spelen', next: 'Volgende stap',
    now: 'leer je nu', later: 'Een regel die nog komt',
  },

  board: {
    square: (row, column, land, state) => `Rij ${row}, kolom ${column}, ${land}, ${state}`,
    at: (row, column) => `rij ${row}, kolom ${column}`,
    empty: 'leeg', crossed: 'weggestreept', markedOut: 'om weg te strepen', wrongPlace: 'op de verkeerde plek',
    cross: 'Wegstrepen', clear: 'Wissen',
    back: 'Teruggezet', cleared: (where) => `Gewist: ${where}`, crossedAt: (where) => `Weggestreept: ${where}`,
  },

  playing: {
    score: 'Score', daily: 'Dagelijks', level: 'Level', aHardOne: 'een moeilijke', hardLevel: 'Moeilijk level',
    livesLeft: (n) => `Levens: ${n}.`, livesOf: (n, all) => `Levens: ${n} van ${all}`,
    rules: 'De regels.', broken: (rules) => `Klopt nu niet: ${rules}.`, toDo: (lands) => `Nog te doen: ${lands}`, nothing: 'niets',
    notHere: 'Niet hier', tooClose: 'Te dichtbij!', rowTaken: 'Rij is bezet!', columnTaken: 'Kolom is bezet!', tapUndo: 'Tik op Herstel', halfway: 'Halverwege!', nothingToUndo: 'Niets te herstellen', undosUsed: 'Allebei al gebruikt',
    runOf: (n) => `${n} goed na elkaar`, runOver: 'Je reeks begint opnieuw.', noRule: 'Er is nog geen regel gebroken, maar dan passen de andere niet meer.', larger: 'Regels groter', noMistakes: 'zonder fout', allCrossed: 'Alles weggestreept', oneCrossed: 'Deze is klaar',
    goOn: 'Verder', keepGoing: 'Verder', sameBoard: 'Zelfde bord', startAgain: 'Opnieuw', emptyBoard: 'Leeg bord',
    clears: 'Dit maakt het hele bord leeg.', clearIt: 'Ja, leegmaken', keepPlaying: 'Verder spelen',
  },

  helpers: {
    undo: 'Herstel', undosLeft: (n) => `Fouten die je nog kunt herstellen: ${n}.`, ruleOut: 'Streep 3', placeOne: 'Toon één', from: (name, n) => `${name}, vanaf level ${n}`,
    lessons: { ruleOut: 'Nieuw! ‘Streep 3’ streept drie foute vakjes voor je weg. Probeer maar.', placeOne: 'Nieuw! ‘Toon één’ laat je één goed vakje zien. Probeer maar.', hint: 'Nieuw! ‘Tip’ laat de volgende stap zien en zegt waarom. Probeer maar.' },
    clear: (n) => (n === 1 ? 'Wis het kruisje' : 'Wis de kruisjes'), cross: () => 'Streep weg',
    wrongCrosses: (n) => (n === 1 ? 'Dit kruisje staat op de verkeerde plek.' : `Deze ${n} kruisjes staan op de verkeerde plek.`),
  },

  finish: {
    dailyDone: 'Dagpuzzel gelukt!', levelDone: (n) => `Level ${n} gelukt!`, next: 'Volgend level',
    time: 'je tijd', best: 'je beste', daysIn: (month) => `dagen in ${month}`, score: 'score', inARow: 'goed na elkaar', levels: 'levels na elkaar',
    contestPoints: (n) => (n === 1 ? 'wedstrijdpunt' : 'wedstrijdpunten'),
    soFar: (n) => `Wedstrijd tot nu toe: ${n} ${n === 1 ? 'punt' : 'punten'}`, bestYet: 'Je beste wedstrijd!',
    timeUp: (n) => `De tijd is om! Je wedstrijd eindigde met ${n} ${n === 1 ? 'punt' : 'punten'}.`,
    newOne: { face: 'Een nieuw gezicht!', frame: 'Een nieuwe lijst!', thing: 'Nieuw op je kaart!' }, newOnes: 'Nieuwe dingen!',
    bigger: { why: (n) => `${n} levels zonder hulp en zonder fouten!`, ask: 'Wil je vanaf nu grotere, lastigere borden? Bij Instellingen kun je terug.', yes: 'Ja, grotere', no: 'Verder zoals nu' },
    todayShort: 'Nu', yourDays: 'Jouw dagen. Korter is sneller.', times: (all) => `Jouw tijden. ${all}`, first: 'Je eerste. De volgende keer heb je een tijd om te verslaan.',
  },

  days: {
    title: 'Puzzels van de dag', sizes: (n) => `${n} bij ${n}`, levels: ['om te beginnen', 'makkelijk', 'gemiddeld', 'lastig', 'heel lastig'], same: 'Iedereen krijgt dezelfde.', none: 'Met een update komen er meer dagpuzzels. De levels raken nooit op.',
    todayAnd: (today, best) => `Vandaag: ${today}. Je snelste: ${best}`, fastest: (time) => `Je snelste ooit: ${time}`, again: 'Nog een keer',
    earlier: 'Vorige maand', later: 'Volgende maand', doneOf: (n, all) => `${n} van ${all} dagen gedaan`, open: 'Eerdere dagen blijven open.',
    today: 'vandaag', doneIn: (time) => `klaar in ${time}`, notPlayed: 'niet gespeeld',
  },

  contest: {
    title: 'Wedstrijd van 24 uur', play: (n) => `Level ${n} spelen`, how: 'Hoeveel punten in 24 uur?', again: 'Nog een keer?', start: 'Start mijn 24 uur',
    asleep: 'De klok loopt door als je slaapt. Je kunt altijd een nieuwe wedstrijd beginnen.',
    best: 'Beste scores hier', who: 'Hier staan de spelers op dit apparaat en je eigen beste wedstrijden van eerder. Verder niemand.',
  },

  you: {
    title: 'Jij', players: 'Spelers', name: 'Een naam, als je wilt', nameLabel: 'Je naam, als je wilt',
    faces: 'Gezichten', frames: 'Lijsten', things: 'Op je kaart', earned: 'Alles hier verdien je door te spelen, en het blijft van jou. Niets is te koop.',
    newOne: { face: 'Een nieuw gezicht', frame: 'Een nieuwe lijst', thing: 'Voor je kaart' }, isNew: 'nieuw',
    notYet: (name, todo, have, need) => `${name}, nog niet. ${todo}: ${have} van ${need}`,
    fullWeek: 'Een volle week!', nextWeek: 'De volgende begint als je weer speelt.', week: (n, all) => `${n} van ${all} dagen`,
    todayDone: 'Vandaag is gelukt.', playToday: 'Maak vandaag één puzzel.',
    moreForWeek: (n) => (n === 1 ? 'Nog één dag tot een volle week.' : `Nog ${n} dagen tot een volle week.`),
    missed: 'Een dag gemist? Je vinkjes blijven staan.',
    goals: {
      levels: (n) => `Win ${n} levels`, weeks: (n) => (n === 1 ? 'Maak één week vol' : `Maak ${n} weken vol`), dailies: (n) => `Maak ${n} dagpuzzels`, contest: (n) => `Haal ${n} punten in één wedstrijd`,
    },
  },

  players: {
    title: 'Wie speelt er?', nameless: (n) => `Speler ${n}`, playing: 'Speelt', playingNow: 'speelt nu', add: 'Speler toevoegen', own: 'Elke speler heeft eigen levels, instellingen en spullen. Ze blijven op dit apparaat.',
    fresh: 'Een nieuwe speler', freshAbout: (name) => `Die begint bij level 1. Het spel van ${name} blijft bewaard, en je kunt hier weer wisselen.`, addIt: 'Toevoegen',
    remove: (name) => `${name} verwijderen`, removeAsk: (name) => `${name} verwijderen?`, removeAbout: (name) => `Alle levels en spullen van ${name} zijn dan voor altijd weg.`, removeIt: 'Verwijderen', removed: (name, next) => `${name} is verwijderd. Nu speelt ${next}.`,
  },

  options: {
    music: 'Muziek', sound: 'Geluidjes', vibration: 'Trillen', patterns: 'Patronen op kleuren', patternsAbout: 'Helpt als kleuren op elkaar lijken.', noteAround: 'Voor mij wegstrepen', noteAroundAbout: 'Streept geblokkeerde vakjes weg.',
    lessMovement: 'Minder beweging', slowTaps: 'Langzamer dubbeltikken', slowTapsAbout: 'Meer tijd voor de tweede tik.', bigger: 'Grotere borden', biggerAbout: 'Zet uit voor de gewone borden. Een bord dat je bent begonnen blijft.',
    language: 'Taal', asPhone: 'Zoals op dit apparaat', grownUps: 'Voor volwassenen',
    private: 'Geen reclame, geen accounts, niets verzameld. Alles blijft op dit apparaat, tenzij een volwassene het deelt.',
    over: 'Helemaal opnieuw', overAsk: 'Helemaal opnieuw?', overAbout: (name) => `${name} gaat terug naar level 1. Alle dagresultaten, wedstrijden en spullen van ${name} zijn dan voor altijd weg.`,
  },

  sum: { wrong: 'Net niet. Hier is een andere.', right: (label) => `Goed. Tik nu op ‘${label}’.`, ask: 'Een som voor een volwassene:', label: (a, b) => `${a} keer ${b}` },

  keep: {
    title: 'Je spel bewaren',
    why: 'Bewaar het spel van alle spelers in een bestand. Gaat dit apparaat kapot of krijg je een nieuw, open het bestand dan daar.',
    save: 'Bewaren in een bestand', saveAbout: 'In het bestand staan de naam, levels en spullen van elke speler. Het gaat alleen naar waar jij het neerzet.', saved: 'Heb je het bewaard? Kijk dan of het bestand staat waar je het wilde.',
    load: 'Een bestand openen', wrongFile: 'Dat bestand is niet van dit spel. Er is niets veranderd.', newerFile: 'Dat bestand is van een nieuwere versie van het spel. Werk het spel bij en probeer het opnieuw.',
    loadAsk: 'Dit spel laden?', from: (date) => `Bewaard op ${date}.`, loadAbout: 'Het komt in de plaats van alle spelers die nu op dit apparaat staan. Dat kun je niet terugdraaien. Bewaar ze eerst als je ze wilt houden.', loadIt: 'Laden', loaded: 'Geladen. Alles is weer zoals het was.',
    who: (name, level) => `${name}, level ${level}`,
  },

  share: {
    daily: 'Deel dit resultaat', dailyAbout: 'Dit opent het deelmenu van je apparaat met je tijd. De oplossing is nooit te zien.', go: 'Delen',
    friend: 'Vertel het door', friendAbout: 'Dit opent het deelmenu van je apparaat met een link naar het spel.', copied: 'Gekopieerd. Je kunt het in een bericht plakken.',
    feedback: 'Laat iets weten', feedbackAbout: 'Noem alsjeblieft geen namen, want iedereen kan lezen wat je daar schrijft. Er opent een openbare pagina in de browser. Om te schrijven heb je een gratis GitHub-account nodig.', open: 'Pagina openen',
  },

  about: {
    title: 'Over dit spel', version: (v) => `Versie ${v}`,
    private: 'Niets van wat je in dit spel doet wordt verzameld, en niets verlaat dit apparaat tenzij een volwassene het deelt. Er is geen reclame, geen account en niets te koop.',
    privacy: 'Privacy', credits: 'Met dank aan', free: 'Dit spel is vrij en open. Iedereen mag de code lezen, kopiëren en veranderen, onder de MIT-licentie.', code: 'Bekijk de code',
    licences: 'Licenties', licencesAbout: 'Dit spel bouwt voort op het werk van veel anderen. Dit zijn hun licenties, in het Engels.',
  },
};
