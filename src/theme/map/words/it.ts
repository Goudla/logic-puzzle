import type { Unit, Words } from '../../types';
import { name } from './name';

const lands = ['terra dei ghiacci', 'terra delle dune', 'terra dei boschi', 'terra delle vette', 'terra del canyon', 'terra dei campi', 'terra della palude', 'terra dei fiori', 'terra dei prati', 'terra delle rocce'];
/** Every one of them is feminine, so `la`, `nella` and `della` always fit. */
const unit = ({ kind, index }: Unit) => (kind === 'region' ? lands[index] : `${kind === 'row' ? 'riga' : 'colonna'} ${index + 1}`);
const all = (units: readonly Unit[], before = 'la ') => units.map((u) => before + unit(u)).join(', ').replace(/, (?=[^,]*$)/, ' e ');
const points = (n: number) => `${n} ${n === 1 ? 'punto' : 'punti'}`;

/** Not yet checked by a native speaker. */
export const it: Words = {
  ...name,
  credits: ['Le immagini sono state disegnate con uno strumento di disegno IA. La musica e i suoni sono stati fatti per questo gioco.', 'Caratteri: Londrina Solid e Atkinson Hyperlegible Next, con la SIL Open Font License.'],
  needs: { title: 'Un drago vuole', rules: ['riga e colonna tutte sue', 'una terra tutta sua', 'nessun drago intorno'] },
  regions: lands,
  regionsDone: (n, of) => `${n} terre su ${of}`,
  piece: 'drago', noPiece: 'barrata, qui non c’è un drago', goesHere: 'il drago va qui', place: 'Metti un drago', placeIt: 'Metti il drago', placed: 'Drago messo', placedAt: (where) => `Drago in ${where}`,
  regionTaken: 'Terra occupata!',
  broken: { row: 'In questa riga c’è già un drago.', column: 'In questa colonna c’è già un drago.', region: 'In questa terra c’è già un drago.', touch: 'Non si toccano neanche agli angoli.' },
  wrong: 'Lì non c’è un drago.',
  undoIt: 'Tocca Annulla per riavere la fiamma.', undoNew: 'Nuovo! Tocca Annulla per togliere quell’errore e riavere la fiamma. Puoi farlo due volte per ogni schema.', how: 'Tocca per barrare. Tocca due volte per un drago.', howSpoken: 'Il doppio tocco barra la casella. L’azione Metti un drago ne mette uno.',
  outOfLives: { title: 'Fiamme finite', body: 'Tre nuove sono gratis, qualunque cosa scegli.', contest: 'Tre nuove sono gratis. In ogni caso, un ceppo del falò della sfida si consuma.' },
  lastLife: { title: 'Ultima fiamma!', body: 'Fai con calma.' },
  tidy: { one: 'Ben barrato!', all: 'Tutto a posto!' }, party: 'Che fiammata!', hard: { title: 'Mappa difficile!', body: 'Fai con calma' }, praise: ['Che calduccio!', 'Che scintille!', 'Bollente!', 'Da ruggito!', 'Che fuoco!', 'Vulcanico!'], snug: 'Comodo!',
  won: { again: ['Mai arrendersi', 'Di ritorno, e meglio'], hard: ['Anche quelle difficili', 'Questa era tosta'], alone: ['Nemmeno un litigio', 'Spazio per tutti'], clean: ['Ognuno al suo posto', 'Tutti sistemati'], slipped: ['Pace, finalmente', 'A casa, finalmente'] },
  truths: { again: 'Hai riprovato, e ce l’hai fatta.', hard: 'Era difficile, e ce l’hai fatta.', hardClean: 'Era difficile, e ogni drago al primo colpo.', hardAlone: 'Una difficile, senza aiuto e senza errori.', alone: 'Senza aiuto e senza errori.', clean: 'Ogni drago al primo colpo.', slippedAlone: 'Hai fatto tutto senza aiuto.', slipped: (n) => `Tutti e ${n} i draghi hanno il loro spazio.` },
  hints: {
    unit: (u) => `la ${unit(u)}`,
    blocks: 'Questo drago blocca la sua riga, la sua colonna, la sua terra e ogni casella che tocca.',
    only: (u) => `La ${unit(u)} ha una sola casella, quindi il suo drago va lì.`,
    last: (u) => `Resta una sola casella nella ${unit(u)}, quindi il drago va lì.`,
    inside: (a, b) => `Il drago della ${unit(a)} deve stare nella ${unit(b)}, quindi il resto della ${unit(b)} è escluso.`,
    either: (u, n) => `Ovunque si trovi, il drago della ${unit(u)} blocca ${n === 1 ? 'questa' : 'queste'}.`,
    fill: (these, those) => `I draghi ${all(these, 'della ')} riempiono ${all(those)}, quindi lì non ci sta altro.`,
    empties: (u) => `La ${unit(u)} resterebbe senza caselle, quindi il drago non può andare lì.`,
  },
  lesson: {
    steps: {
      land: 'Ogni terra colorata ha un drago. Tocca due volte, veloce, la casella tratteggiata per metterlo lì.', region: 'Questa terra ha il suo drago e non ne vuole altri. Tocca l’altra casella per barrarla.', row: 'Ogni riga ha un solo drago. Barra il resto di questa riga.', column: 'Anche ogni colonna ne ha uno solo. Barra il resto, fino in fondo.',
      touch: 'Due draghi non si toccano mai, neanche a un angolo. Barra anche queste.', left: 'Guarda, in questa terra resta una sola casella! Toccala due volte.', drag: 'Il nuovo drago blocca altre tre caselle: due sotto e una all’angolo. Passaci sopra il dito.', rest: 'Tocca a te! Altri due draghi cercano posto. Tocca due volte una casella per metterne uno.', fresh: 'Una mappa nuova, tutta tua. Trova un posto per ogni drago. Se ti blocchi, tocca Indizio.',
    },
    spoken: { drag: 'Il nuovo drago blocca altre tre caselle: due sotto e una all’angolo. Barrale tutte e tre.', rest: 'Tocca a te! Altri due draghi cercano posto. Il doppio tocco barra una casella. Per mettere un drago usa l’azione Metti un drago.' },
    done: { land: 'Sì! È il suo posto.', left: 'Sì! È il suo posto.', region: 'Sì! Un drago in ogni terra.', row: 'Sì! Uno in ogni riga.', column: 'Sì! Uno in ogni colonna.', touch: 'Sì! Niente vicini.', drag: 'Sì! Così è più veloce.', rest: 'Ogni drago ha il suo posto!', fresh: 'Ogni drago ha il suo posto!' },
    over: 'Ora sai tutto! Da adesso un drago sbagliato costa una fiamma. Ne hai tre:',
    cramped: { row: 'Con un drago qui, la riga illuminata non ha più posto per il suo.', column: 'Con un drago qui, la colonna illuminata non ha più posto per il suo.', region: 'Con un drago qui, la terra illuminata non ha più posto per il suo.' },
  },
  contest: {
    win: (n) => `Vinci livelli. Ogni fiamma salvata vale ${points(n)}.`, sum: (left, n) => `${left} fiamme fanno ${points(n)}`,
    grows: (n, most) => `Ogni vittoria mette un ceppo sul tuo falò, fino a ${most}, e ogni ceppo aggiunge ${points(n)} a una vittoria.`, shrinks: 'Se finisci le fiamme o ricominci, un ceppo si consuma.', growsSpoken: (most) => `Un falò che cresce a ogni vittoria, fino a ${most} ceppi`,
    next: (n) => (n ? `Prossima vittoria: il falò aggiunge ${points(n)}.` : 'Vinci un livello per mettere il primo ceppo.'), nextSpoken: (n, most) => `${n} ${n === 1 ? 'ceppo' : 'ceppi'} su ${most} nel tuo falò.`,
    price: 'E un ceppo del falò della sfida si consuma.', earned: (left, grown, n) => `${left} ${left === 1 ? 'fiamma salvata' : 'fiamme salvate'} e ${grown} ${grown === 1 ? 'ceppo' : 'ceppi'} nel falò: ${points(n)} della sfida.`,
  },
  week: { to: (n) => `Tesoro tra ${n} ${n === 1 ? 'giorno' : 'giorni'}`, got: 'Tesoro trovato!', more: (n) => (n === 1 ? 'Ancora un giorno e lo trovi nella grotta.' : `Ancora ${n} giorni e lo trovi nella grotta.`), found: 'Trovato nella grotta!' },
  noises: 'Versi del drago', run: (n) => `Metti ${n} draghi di fila senza errori`,
  prizes: { faces: ['pronto', 'allegro', 'sorpreso', 'curioso', 'assonnato', 'sognante', 'triste', 'fiero', 'ruggente', 'timido'], frames: ['anello semplice', 'onde', 'corda', 'foglie', 'pietre', 'cielo notturno', 'fiamme', 'sole'], things: ['tenda', 'forziere', 'faro', 'falò', 'balena', 'torre di pietra', 'mongolfiera', 'amico'] },
  share: { daily: (date, time, flawless) => `Ho trovato posto per tutti i draghi della mappa del ${date} in ${time}${flawless ? ', senza aiuto e senza errori' : ''}.`, friend: 'Dragons Need Room è un gioco di logica senza pubblicità e senza niente da comprare. Ogni drago vuole la sua riga, la sua colonna e la sua terra.' },
};
