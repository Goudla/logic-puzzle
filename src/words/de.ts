import type { Sentences } from './en';

/** Not yet checked by a native speaker. */
export const de: Sentences = {
  stop: '. ', comma: ', ',
  failed: 'Das hat nicht geklappt. Nichts hat sich geändert.',
  back: 'Zurück', home: 'Start', close: 'Schließen', cancel: 'Abbrechen', done: 'Fertig', settings: 'Einstellungen', play: 'Spielen', hint: 'Tipp', skip: 'Überspringen', now: 'jetzt', today: 'Heute', fresh: 'Neu', hard: 'Schwer',
  level: (n) => `Level ${n}`,
  of: (n, all) => `${n} von ${all}`,
  points: (n) => `${n} ${n === 1 ? 'Punkt' : 'Punkte'}`,
  pointsUnder: (n) => (n === 1 ? 'Punkt' : 'Punkte'),
  hours: (h, min) => (h ? `${h} Std.${min ? ` ${min} Min.` : ''}` : `${min} Min.`),
  left: (time) => `Noch ${time}`,

  main: {
    you: 'Du', somethingNew: 'etwas Neues',
    weekDone: (n, all) => `${n} von ${all} Tagen geschafft.`,
    toWeek: (days) => `Volle Woche in ${days} ${days === 1 ? 'Tag' : 'Tagen'}`,
    weekFull: 'Deine Woche ist voll!',
    forContest: (n) => `Level ${n}, zählt im Wettkampf`,
    daily: 'Täglich', dailyFrom: (n) => `Öffnet nach Level ${n}`, dailyDone: (time) => `Geschafft in ${time}`, dailyNew: 'Heute ein neues',
    contest: 'Wettkampf', contestIdle: '24 Stunden', timeUp: 'Zeit ist um!',
  },

  learn: {
    title: 'So geht’s', step: (n, all) => `Schritt ${n} von ${all}`,
    marked: (where) => `Markiert: ${where}`,
    allThere: 'Mehr musst du nicht wissen.', onceMore: 'Noch mal tippen, schnell!',
    astray: (many) => (many ? 'Noch nicht. Nimm die gestrichelten Felder.' : 'Noch nicht. Nimm das gestrichelte Feld.'),
    another: 'Versuch ein anderes Feld.',
    toGame: 'Zurück zum Spiel', toFirst: 'Level 1 spielen', next: 'Nächster Schritt',
    now: 'lernst du gerade', later: 'Eine Regel, die noch kommt',
  },

  board: {
    square: (row, column, land, state) => `Reihe ${row}, Spalte ${column}, ${land}, ${state}`,
    at: (row, column) => `Reihe ${row}, Spalte ${column}`,
    empty: 'leer', crossed: 'durchgestrichen', markedOut: 'zum Durchstreichen markiert', wrongPlace: 'an der falschen Stelle',
    cross: 'Durchstreichen', clear: 'Löschen',
    back: 'Rückgängig gemacht', cleared: (where) => `Gelöscht: ${where}`, crossedAt: (where) => `Durchgestrichen: ${where}`,
  },

  playing: {
    score: 'Punkte', daily: 'Täglich', level: 'Level', aHardOne: 'ein schweres', hardLevel: 'Schweres Level',
    livesLeft: (n) => `Leben: ${n}.`, livesOf: (n, all) => `Leben: ${n} von ${all}`,
    rules: 'Die Regeln.', broken: (rules) => `Gerade verletzt: ${rules}.`, toDo: (lands) => `Es fehlen: ${lands}`, nothing: 'keine',
    notHere: 'Nicht hier', tooClose: 'Zu nah!', rowTaken: 'Reihe besetzt!', columnTaken: 'Spalte besetzt!', tapUndo: 'Tipp auf Zurück', halfway: 'Halbzeit!', nothingToUndo: 'Nichts zum Zurücknehmen', undosUsed: 'Beide sind schon benutzt',
    runOf: (n) => `${n} richtig in Folge`, runOver: 'Deine Serie fängt neu an.', noRule: 'Noch ist keine Regel verletzt, aber dann passen die anderen nicht mehr.', larger: 'Regeln größer zeigen', noMistakes: 'ohne Fehler', allCrossed: 'Alles durchgestrichen', oneCrossed: 'Hier ist alles klar',
    goOn: 'Weiter', keepGoing: 'Weiter', sameBoard: 'Gleiche Karte', startAgain: 'Von vorn', emptyBoard: 'Leere Karte',
    clears: 'Die ganze Karte wird leer.', clearIt: 'Ja, leeren', keepPlaying: 'Weiterspielen',
  },

  helpers: {
    undo: 'Zurück', undosLeft: (n) => `Fehler, die du noch zurücknehmen kannst: ${n}.`, ruleOut: 'Streich 3', placeOne: 'Zeig eins', from: (name, n) => `${name}, ab Level ${n}`,
    lessons: { ruleOut: 'Neu! „Streich 3“ streicht drei falsche Felder für dich durch. Probier es aus.', placeOne: 'Neu! „Zeig eins“ zeigt dir ein richtiges Feld. Probier es aus.', hint: 'Neu! „Tipp“ zeigt den nächsten Schritt und sagt, warum. Probier es aus.' },
    clear: (n) => (n === 1 ? 'Kreuz löschen' : 'Kreuze löschen'), cross: () => 'Durchstreichen',
    wrongCrosses: (n) => (n === 1 ? 'Dieses Kreuz ist an der falschen Stelle.' : `Diese ${n} Kreuze sind an der falschen Stelle.`),
  },

  finish: {
    dailyDone: 'Tagesrätsel geschafft!', levelDone: (n) => `Level ${n} geschafft!`, next: 'Nächstes Level',
    time: 'deine Zeit', best: 'deine beste', daysIn: (month) => `Tage im ${month}`, score: 'Punkte', inARow: 'richtig in Folge', levels: 'Level in Folge',
    contestPoints: (n) => (n === 1 ? 'Punkt im Wettkampf' : 'Punkte im Wettkampf'),
    soFar: (n) => `Wettkampf bis jetzt: ${n} ${n === 1 ? 'Punkt' : 'Punkte'}`, bestYet: 'Dein bester Wettkampf!',
    timeUp: (n) => `Zeit ist um! Dein Wettkampf endet mit ${n} ${n === 1 ? 'Punkt' : 'Punkten'}.`,
    newOne: { face: 'Ein neues Gesicht!', frame: 'Ein neuer Rahmen!', thing: 'Neu auf deiner Karte!' }, newOnes: 'Neue Sachen!',
    bigger: { why: (n) => `${n} Level ohne Hilfe und ohne Fehler!`, ask: 'Willst du ab jetzt größere, kniffligere Rätsel? In den Einstellungen kannst du zurück.', yes: 'Ja, größere', no: 'Weiter wie bisher' },
    todayShort: 'Heute', yourDays: 'Deine Tage. Kürzer ist schneller.', times: (all) => `Deine Zeiten. ${all}`, first: 'Dein erstes. Beim nächsten kannst du deine Zeit schlagen.',
  },

  days: {
    title: 'Tägliche Rätsel', sizes: (n) => `${n} mal ${n}`, levels: ['zum Einstieg', 'leicht', 'mittel', 'knifflig', 'sehr schwer'], same: 'Alle bekommen das gleiche.', none: 'Mit einem Update kommen neue tägliche Rätsel. Die Level gehen nie aus.',
    todayAnd: (today, best) => `Heute: ${today}. Deine beste Zeit: ${best}`, fastest: (time) => `Deine beste Zeit: ${time}`, again: 'Noch mal spielen',
    earlier: 'Früherer Monat', later: 'Späterer Monat', doneOf: (n, all) => `${n} von ${all} Tagen geschafft`, open: 'Vergangene Tage bleiben offen.',
    today: 'heute', doneIn: (time) => `geschafft in ${time}`, notPlayed: 'nicht gespielt',
  },

  contest: {
    title: '24-Stunden-Wettkampf', play: (n) => `Level ${n} spielen`, how: 'Wie viele Punkte in 24 Stunden?', again: 'Noch einmal?', start: 'Meine 24 Stunden starten',
    asleep: 'Die Uhr läuft auch, wenn du schläfst. Du kannst jederzeit neu starten.',
    best: 'Beste Ergebnisse hier', who: 'Hier stehen die Spieler auf diesem Gerät und deine besten früheren Wettkämpfe. Sonst niemand.',
  },

  you: {
    title: 'Du', players: 'Spieler', name: 'Dein Name?', nameLabel: 'Dein Name, wenn du magst',
    faces: 'Gesichter', frames: 'Rahmen', things: 'Auf deiner Karte', earned: 'Alles hier bekommst du durchs Spielen, und es bleibt deins. Nichts davon kostet Geld.',
    newOne: { face: 'Ein neues Gesicht', frame: 'Ein neuer Rahmen', thing: 'Für deine Karte' }, isNew: 'neu',
    notYet: (name, todo, have, need) => `${name}, noch nicht. ${todo}: ${have} von ${need}`,
    fullWeek: 'Eine volle Woche!', nextWeek: 'Die nächste beginnt, wenn du wieder spielst.', week: (n, all) => `${n} von ${all} Tagen`,
    todayDone: 'Heute ist geschafft.', playToday: 'Schaff heute ein Rätsel.',
    moreForWeek: (n) => (n === 1 ? 'Noch ein Tag bis zur vollen Woche.' : `Noch ${n} Tage bis zur vollen Woche.`),
    missed: 'Einen Tag verpasst? Deine Häkchen bleiben.',
    goals: {
      levels: (n) => `Gewinne ${n} Level`, weeks: (n) => (n === 1 ? 'Mach eine Woche voll' : `Mach ${n} Wochen voll`), dailies: (n) => `Schaff ${n} tägliche Rätsel`, contest: (n) => `Hol ${n} Punkte in einem Wettkampf`,
    },
  },

  players: {
    title: 'Wer spielt?', nameless: (n) => `Spieler ${n}`, playing: 'Spielt', playingNow: 'spielt gerade', add: 'Spieler hinzufügen', own: 'Alle Spieler haben ihre eigenen Level, Einstellungen und Sachen. Sie bleiben auf diesem Gerät.',
    fresh: 'Neuer Spieler', freshAbout: (name) => `Es geht bei Level 1 los. Das Spiel von ${name} bleibt erhalten, und du kannst hier zurückwechseln.`, addIt: 'Hinzufügen',
    remove: (name) => `${name} löschen`, removeAsk: (name) => `${name} löschen?`, removeAbout: (name) => `Alle Level und Sachen von ${name} sind dann für immer weg.`, removeIt: 'Löschen', removed: (name, next) => `${name} ist gelöscht. Jetzt spielt ${next}.`,
  },

  options: {
    music: 'Musik', sound: 'Geräusche', vibration: 'Vibration', patterns: 'Muster auf den Farben', patternsAbout: 'Hilft, wenn Farben ähnlich aussehen.', noteAround: 'Für mich durchstreichen', noteAroundAbout: 'Streicht blockierte Felder durch.',
    lessMovement: 'Weniger Bewegung', slowTaps: 'Langsamer doppelt tippen', slowTapsAbout: 'Mehr Zeit für das zweite Tippen.', bigger: 'Größere Rätsel', biggerAbout: 'Ausschalten bringt die üblichen zurück. Ein angefangenes Rätsel bleibt.',
    language: 'Sprache', asPhone: 'Wie auf diesem Gerät', grownUps: 'Für Erwachsene',
    private: 'Keine Werbung, keine Konten, keine Datensammlung. Alles bleibt auf diesem Gerät, außer ein Erwachsener teilt es.',
    over: 'Ganz neu anfangen', overAsk: 'Ganz neu anfangen?', overAbout: (name) => `${name} beginnt wieder bei Level 1. Alle täglichen Ergebnisse, Wettkämpfe und Sachen von ${name} sind dann für immer weg.`,
  },

  sum: { wrong: 'Nicht ganz. Hier ist eine neue.', right: (label) => `Richtig. Du kannst jetzt auf „${label}“ tippen.`, ask: 'Eine Aufgabe für Erwachsene:', label: (a, b) => `${a} mal ${b}` },

  keep: {
    title: 'Spiel sichern',
    why: 'Speichere die Spiele aller Spieler in einer Datei. Wenn dieses Gerät kaputtgeht oder du ein neues bekommst, lade die Datei dort.',
    save: 'In Datei speichern', saveAbout: 'In der Datei stehen Name, Level und Sachen aller Spieler. Sie geht nur dorthin, wo du sie ablegst.', saved: 'Wenn du gespeichert hast: Schau nach, ob die Datei am richtigen Ort ist.',
    load: 'Datei laden', wrongFile: 'Diese Datei ist nicht aus diesem Spiel. Nichts hat sich geändert.', newerFile: 'Diese Datei ist aus einer neueren Version des Spiels. Aktualisiere das Spiel und versuch es noch mal.',
    loadAsk: 'Dieses Spiel laden?', from: (date) => `Gespeichert am ${date}.`, loadAbout: 'Es ersetzt alle Spieler, die jetzt auf diesem Gerät sind. Das lässt sich nicht rückgängig machen. Speichere sie vorher, wenn du sie behalten willst.', loadIt: 'Laden', loaded: 'Geladen. Alle sind wieder da, wo sie waren.',
    who: (name, level) => `${name}, Level ${level}`,
  },

  share: {
    daily: 'Ergebnis teilen', dailyAbout: 'Das öffnet das Teilen-Menü deines Geräts mit deiner Zeit. Die Lösung wird nie gezeigt.', go: 'Teilen',
    friend: 'Weitersagen', friendAbout: 'Das öffnet das Teilen-Menü deines Geräts mit einem Link zum Spiel.', copied: 'Kopiert. Du kannst es in eine Nachricht einfügen.',
    feedback: 'Rückmeldung geben', feedbackAbout: 'Bitte keine Namen nennen, denn alle können lesen, was du dort schreibst. Es öffnet sich eine öffentliche Seite im Browser. Zum Schreiben brauchst du ein kostenloses GitHub-Konto.', open: 'Seite öffnen',
  },

  about: {
    title: 'Über das Spiel', version: (v) => `Version ${v}`,
    private: 'Nichts, was du in diesem Spiel tust, wird gesammelt, und nichts verlässt dieses Gerät, außer ein Erwachsener teilt es. Es gibt keine Werbung, keine Konten und nichts zu kaufen.',
    privacy: 'Datenschutz', credits: 'Mitwirkende', free: 'Dieses Spiel ist frei und offen. Alle dürfen den Code lesen, kopieren und ändern, unter der MIT-Lizenz.', code: 'Code ansehen',
    licences: 'Lizenzen', licencesAbout: 'Dieses Spiel baut auf der Arbeit vieler anderer auf. Das sind ihre Lizenzen, auf Englisch.',
  },
};
