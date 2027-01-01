import type { Unit, Words } from '../../types';
import { name } from './name';

const lands = ['Eisland', 'Dünenland', 'Waldland', 'Bergland', 'Schluchtland', 'Ackerland', 'Moorland', 'Heideland', 'Grasland', 'Felsland'];
/** A land takes an article that bends, and a numbered row or column takes none. */
const bent = (region: string) => ({ kind, index }: Unit) => (kind === 'region' ? `${region} ${lands[index]}` : `${{ 'das': '', 'Das': '', 'im': 'in ', 'vom': 'von ' }[region] ?? ''}${kind === 'row' ? 'Reihe' : 'Spalte'} ${index + 1}`);
const [the, The, inThe, ofThe] = [bent('das'), bent('Das'), bent('im'), bent('vom')];
const all = (units: readonly Unit[], say: (u: Unit) => string) => units.map(say).join(', ').replace(/, (?=[^,]*$)/, ' und ');
const points = (n: number) => `${n} ${n === 1 ? 'Punkt' : 'Punkte'}`;

/** Not yet checked by a native speaker. */
export const de: Words = {
  ...name,
  credits: ['Die Bilder wurden mit einem KI-Zeichenwerkzeug gezeichnet. Musik und Geräusche wurden für dieses Spiel gemacht.', 'Schriften: Londrina Solid und Atkinson Hyperlegible Next, unter der SIL Open Font License.'],
  needs: { title: 'Ein Drache braucht', rules: ['eigene Reihe und Spalte', 'ein eigenes Land', 'Abstand, auch schräg'] },
  regions: lands,
  regionsDone: (n, of) => `${n} von ${of} Ländern`,
  piece: 'Drache', noPiece: 'durchgestrichen, hier ist kein Drache', goesHere: 'hierher kommt der Drache', place: 'Drachen setzen', placeIt: 'Drachen setzen', placed: 'Drache gesetzt', placedAt: (where) => `Drache in ${where}`,
  regionTaken: 'Land besetzt!',
  broken: { row: 'In dieser Reihe ist schon ein Drache.', column: 'In dieser Spalte ist schon ein Drache.', region: 'In diesem Land ist schon ein Drache.', touch: 'Auch an den Ecken dürfen sie sich nicht berühren.' },
  wrong: 'Da ist kein Drache.',
  undoIt: 'Tipp auf Zurück, dann hast du deine Flamme wieder.', undoNew: 'Neu! „Zurück“ nimmt den Fehler weg und gibt dir die Flamme wieder, zweimal pro Karte.', how: 'Tippen streicht durch. Doppelt tippen setzt einen Drachen.', howSpoken: 'Doppeltippen streicht durch. Die Aktion „Drachen setzen“ setzt einen.',
  outOfLives: { title: 'Keine Flammen mehr', body: 'Drei neue gibt es umsonst, egal was du wählst.', contest: 'Drei neue sind umsonst. In beiden Fällen verbrennt ein Scheit deines Wettkampf-Lagerfeuers.' },
  lastLife: { title: 'Letzte Flamme!', body: 'Lass dir Zeit.' },
  tidy: { one: 'Sauber gemacht!', all: 'Alles klar!' }, party: 'Feurig!', hard: { title: 'Schwere Karte!', body: 'Lass dir Zeit' }, praise: ['Schön warm!', 'Es knistert!', 'Du glühst!', 'Fauchstark!', 'Feuer frei!', 'Vulkanisch!'], snug: 'Kuschelig!',
  won: { again: ['Nie aufgegeben', 'Zurück und besser'], hard: ['Sogar die schweren', 'Das war knifflig'], alone: ['Kein einziger Streit', 'Platz für alle'], clean: ['Jeder an seinem Platz', 'Alle gut verteilt'], slipped: ['Endlich Ruhe', 'Endlich daheim'] },
  truths: { again: 'Du hast es noch mal versucht und geschafft.', hard: 'Das war schwer, und du hast es geschafft.', hardClean: 'Das war schwer, und jeder Drache saß sofort.', hardAlone: 'Ein schweres, ohne Hilfe und ohne Fehler.', alone: 'Ohne Hilfe und ohne Fehler.', clean: 'Jeder Drache saß sofort.', slippedAlone: 'Du hast alles ohne Hilfe geschafft.', slipped: (n) => `Alle ${n} Drachen haben ihren Platz.` },
  hints: {
    unit: the,
    blocks: 'Dieser Drache blockiert seine Reihe, seine Spalte, sein Land und jedes Feld, das er berührt.',
    only: (u) => `${The(u)} hat nur ein Feld, also kommt der Drache dorthin.`,
    last: (u) => `Nur ein Feld ist ${inThe(u)} noch frei, also kommt der Drache dorthin.`,
    inside: (a, b) => `Der Drache ${ofThe(a)} muss ${inThe(b)} sein, also fällt der Rest ${ofThe(b)} weg.`,
    either: (u, n) => `Egal welches Feld er nimmt: Der Drache ${ofThe(u)} blockiert ${n === 1 ? 'dieses hier' : 'diese hier'}.`,
    fill: (these, those) => `Die Drachen ${all(these, ofThe)} füllen ${all(those, the)}, also passt dort sonst nichts hin.`,
    empties: (u) => `Dann hätte ${the(u)} gar kein Feld mehr, also geht das nicht.`,
  },
  lesson: {
    steps: {
      land: 'Jedes farbige Land bekommt einen Drachen. Tipp schnell zweimal auf das gestrichelte Feld.', region: 'Dieses Land hat seinen Drachen und will keinen zweiten. Tipp auf das andere Feld, um es durchzustreichen.', row: 'Jede Reihe bekommt nur einen Drachen. Streich den Rest dieser Reihe durch.', column: 'Auch jede Spalte bekommt nur einen. Streich den Rest durch, bis ganz unten.',
      touch: 'Zwei Drachen berühren sich nie, auch nicht an einer Ecke. Streich auch diese durch.', left: 'Schau, in diesem Land ist nur noch ein Feld frei! Tipp zweimal darauf.', drag: 'Der neue Drache blockiert noch drei: zwei unter ihm und eins an seiner Ecke. Wisch mit dem Finger darüber.', rest: 'Du bist dran! Zwei Drachen suchen noch einen Platz. Tipp zweimal auf ein Feld, um einen zu setzen.', fresh: 'Eine neue Karte, ganz für dich. Finde für jeden Drachen einen Platz. Wenn du nicht weiterkommst, hilft der Tipp.',
    },
    spoken: { drag: 'Der neue Drache blockiert noch drei: zwei unter ihm und eins an seiner Ecke. Streich alle drei durch.', rest: 'Du bist dran! Zwei Drachen suchen noch einen Platz. Doppeltippen streicht ein Feld durch. Einen Drachen setzt du mit der Aktion „Drachen setzen“.' },
    done: { land: 'Ja! Da gehört er hin.', left: 'Ja! Da gehört er hin.', region: 'Ja! Ein Drache in jedem Land.', row: 'Ja! Einer in jeder Reihe.', column: 'Ja! Einer in jeder Spalte.', touch: 'Ja! Keine Nachbarn.', drag: 'Ja! So geht es schneller.', rest: 'Jeder Drache hat seinen Platz!', fresh: 'Jeder Drache hat seinen Platz!' },
    over: 'Jetzt kannst du alles! Ab jetzt kostet ein falscher Drache eine Flamme. Du hast drei:',
    cramped: { row: 'Mit einem Drachen hier hat die helle Reihe keinen Platz mehr für ihren.', column: 'Mit einem Drachen hier hat die helle Spalte keinen Platz mehr für ihren.', region: 'Mit einem Drachen hier hat das helle Land keinen Platz mehr für seinen.' },
  },
  contest: {
    win: (n) => `Gewinne Level. Jede Flamme, die dir bleibt, bringt ${points(n)}.`, sum: (left, n) => `${left} Flammen bringen ${points(n)}`,
    grows: (n, most) => `Jeder Sieg legt ein Scheit auf dein Lagerfeuer, höchstens ${most}, und jedes Scheit bringt beim Sieg ${points(n)} mehr.`, shrinks: 'Wenn dir die Flammen ausgehen oder du von vorn anfängst, verbrennt ein Scheit.', growsSpoken: (most) => `Ein Lagerfeuer, das mit jedem Sieg wächst, bis zu ${most} Scheite`,
    next: (n) => (n ? `Nächster Sieg: Dein Lagerfeuer bringt ${points(n)} dazu.` : 'Gewinne ein Level und leg das erste Scheit auf.'), nextSpoken: (n, most) => `${n} von ${most} Scheiten auf deinem Lagerfeuer.`,
    price: 'Und ein Scheit deines Wettkampf-Lagerfeuers verbrennt.', earned: (left, grown, n) => `${left} ${left === 1 ? 'Flamme' : 'Flammen'} behalten und ${grown} ${grown === 1 ? 'Scheit' : 'Scheite'} im Feuer: ${points(n)} im Wettkampf.`,
  },
  week: { to: (n) => `Noch ${n} ${n === 1 ? 'Tag' : 'Tage'} bis zum Schatz`, got: 'Schatz gefunden!', more: (n) => (n === 1 ? 'Noch ein Tag, dann findest du das in der Höhle.' : `Noch ${n} Tage, dann findest du das in der Höhle.`), found: 'In der Höhle gefunden!' },
  noises: 'Drachengeräusche', run: (n) => `Setz ${n} Drachen in Folge richtig`,
  prizes: { faces: ['bereit', 'fröhlich', 'überrascht', 'neugierig', 'müde', 'verträumt', 'traurig', 'stolz', 'brüllend', 'schüchtern'], frames: ['schlichter Ring', 'Wellen', 'Seil', 'Blätter', 'Steine', 'Nachthimmel', 'Flammen', 'Sonne'], things: ['Zelt', 'Schatztruhe', 'Leuchtturm', 'Lagerfeuer', 'Wal', 'Steinturm', 'Heißluftballon', 'Freund'] },
  share: { daily: (date, time, flawless) => `Ich habe auf der Karte vom ${date} in ${time} Platz für alle Drachen gefunden${flawless ? ', ohne Hilfe und ohne Fehler' : ''}.`, friend: 'Dragons Need Room ist ein Rätselspiel ohne Werbung und ohne Käufe. Jeder Drache braucht seine eigene Reihe, seine eigene Spalte und sein eigenes Land.' },
};
