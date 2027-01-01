import type { Unit, Words } from '../../types';
import { name } from './name';

const lands = ['tierra de hielo', 'tierra de dunas', 'tierra de bosque', 'tierra de montañas', 'tierra del cañón', 'tierra de campos', 'tierra del pantano', 'tierra de flores', 'tierra de hierba', 'tierra de rocas'];
/** Every one of them is feminine, so `la`, `en la` and `de la` always fit. */
const unit = ({ kind, index }: Unit) => (kind === 'region' ? lands[index] : `${kind === 'row' ? 'fila' : 'columna'} ${index + 1}`);
const all = (units: readonly Unit[]) => units.map((u) => `la ${unit(u)}`).join(', ').replace(/, (?=[^,]*$)/, ' y ');
const points = (n: number) => `${n} ${n === 1 ? 'punto' : 'puntos'}`;

/** Not yet checked by a native speaker. */
export const es: Words = {
  ...name,
  credits: ['Los dibujos se hicieron con una herramienta de dibujo por IA. La música y los sonidos se hicieron para este juego.', 'Letras: Londrina Solid y Atkinson Hyperlegible Next, con la SIL Open Font License.'],
  needs: { title: 'Un dragón necesita', rules: ['su propia fila y columna', 'su propia tierra', 'sin dragones alrededor'] },
  regions: lands,
  regionsDone: (n, of) => `${n} de ${of} tierras`,
  piece: 'dragón', noPiece: 'tachada, aquí no hay dragón', goesHere: 'aquí va el dragón', place: 'Poner un dragón', placeIt: 'Poner el dragón', placed: 'Dragón puesto', placedAt: (where) => `Dragón en ${where}`,
  regionTaken: '¡Tierra ocupada!',
  broken: { row: 'Esta fila ya tiene un dragón.', column: 'Esta columna ya tiene un dragón.', region: 'Esta tierra ya tiene un dragón.', touch: 'No se pueden tocar ni en las esquinas.' },
  wrong: 'Ahí no hay dragón.',
  undoIt: 'Toca Deshacer para recuperar tu llama.', undoNew: '¡Nuevo! Toca Deshacer para quitar ese error y recuperar tu llama. Tienes dos en cada tablero.', how: 'Toca para tachar. Toca dos veces para un dragón.', howSpoken: 'Un doble toque tacha. La acción Poner un dragón coloca uno.',
  outOfLives: { title: 'No quedan llamas', body: 'Tres nuevas son gratis, elijas lo que elijas.', contest: 'Tres nuevas son gratis. En los dos casos, un leño de tu hoguera del reto se consume.' },
  lastLife: { title: '¡Última llama!', body: 'Tómate tu tiempo.' },
  tidy: { one: '¡Bien tachado!', all: '¡Todo limpio!' }, party: '¡Que arda!', hard: { title: '¡Mapa difícil!', body: 'Tómate tu tiempo' }, praise: ['¡Calentito!', '¡Qué chispa!', '¡Ardiente!', '¡Rugiente!', '¡En llamas!', '¡Volcánico!'], snug: '¡A gusto!',
  won: { again: ['Sin rendirse', 'De vuelta y mejor'], hard: ['Hasta los difíciles', 'Ese sí era duro'], alone: ['Ni una sola pelea', 'Sitio para todos'], clean: ['Cada uno en su sitio', 'Todos en su casa'], slipped: ['Por fin en paz', 'Por fin en casa'] },
  truths: { again: 'Lo intentaste otra vez y lo lograste.', hard: 'Era difícil y lo lograste.', hardClean: 'Era difícil, y todos los dragones a la primera.', hardAlone: 'Uno difícil, sin ayuda y sin fallos.', alone: 'Sin ayuda y sin fallos.', clean: 'Todos los dragones a la primera.', slippedAlone: 'Lo hiciste todo sin ayuda.', slipped: (n) => `Los ${n} dragones tienen su espacio.` },
  hints: {
    unit: (u) => `la ${unit(u)}`,
    blocks: 'Este dragón bloquea su fila, su columna, su tierra y todas las casillas que toca.',
    only: (u) => `La ${unit(u)} tiene una sola casilla, así que su dragón va ahí.`,
    last: (u) => `Solo queda una casilla en la ${unit(u)}, así que el dragón va ahí.`,
    inside: (a, b) => `El dragón de la ${unit(a)} tiene que estar en la ${unit(b)}, así que el resto de la ${unit(b)} queda fuera.`,
    either: (u, n) => `Vaya donde vaya, el dragón de la ${unit(u)} bloquea ${n === 1 ? 'esta' : 'estas'}.`,
    fill: (these, those) => `Los dragones de ${all(these)} llenan ${all(those)}, así que ahí no cabe nada más.`,
    empties: (u) => `Eso dejaría la ${unit(u)} sin ninguna casilla, así que ahí no puede ir.`,
  },
  lesson: {
    steps: {
      land: 'Cada tierra de color tiene un dragón. Toca dos veces, rápido, la casilla punteada para ponerlo ahí.', region: 'Esta tierra ya tiene su dragón y no quiere otro. Toca su otra casilla para tacharla.', row: 'Cada fila tiene un solo dragón. Tacha el resto de esta fila.', column: 'Cada columna también tiene uno solo. Tacha el resto, hasta abajo.',
      touch: 'Dos dragones nunca se tocan, ni en una esquina. Tacha también estas.', left: '¡Mira, solo queda una casilla en esta tierra! Tócala dos veces.', drag: 'El nuevo dragón bloquea tres más: dos debajo y una en su esquina. Pasa el dedo por ellas.', rest: '¡Te toca! Dos dragones más necesitan su sitio. Toca dos veces una casilla para poner uno.', fresh: 'Un mapa nuevo, todo tuyo. Busca sitio para cada dragón. Si te atascas, pulsa Pista.',
    },
    spoken: { drag: 'El nuevo dragón bloquea tres más: dos debajo y una en su esquina. Tacha las tres.', rest: '¡Te toca! Dos dragones más necesitan su sitio. Un doble toque tacha una casilla. Para poner un dragón, usa la acción Poner un dragón.' },
    done: { land: '¡Sí! Ese es su sitio.', left: '¡Sí! Ese es su sitio.', region: '¡Sí! Un dragón en cada tierra.', row: '¡Sí! Uno en cada fila.', column: '¡Sí! Uno en cada columna.', touch: '¡Sí! Sin vecinos.', drag: '¡Sí! Así es más rápido.', rest: '¡Cada dragón tiene su sitio!', fresh: '¡Cada dragón tiene su sitio!' },
    over: '¡Ya lo sabes todo! Ahora un dragón mal puesto cuesta una llama. Tienes tres:',
    cramped: { row: 'Con un dragón aquí, la fila iluminada se queda sin sitio para el suyo.', column: 'Con un dragón aquí, la columna iluminada se queda sin sitio para el suyo.', region: 'Con un dragón aquí, la tierra iluminada se queda sin sitio para el suyo.' },
  },
  contest: {
    win: (n) => `Gana niveles. Cada llama que no pierdas vale ${points(n)}.`, sum: (left, n) => `${left} llamas son ${points(n)}`,
    grows: (n, most) => `Cada victoria pone un leño en tu hoguera, hasta ${most}, y cada leño suma ${points(n)} a una victoria.`, shrinks: 'Si te quedas sin llamas o empiezas de nuevo, un leño se consume.', growsSpoken: (most) => `Una hoguera que crece con cada victoria, hasta ${most} leños`,
    next: (n) => (n ? `Próxima victoria: tu hoguera suma ${points(n)}.` : 'Gana un nivel para poner el primer leño.'), nextSpoken: (n, most) => `${n} de ${most} leños en tu hoguera.`,
    price: 'Y un leño de tu hoguera del reto se consume.', earned: (left, grown, n) => `${left} ${left === 1 ? 'llama conservada' : 'llamas conservadas'} y ${grown} ${grown === 1 ? 'leño' : 'leños'} en la hoguera: ${points(n)} del reto.`,
  },
  week: { to: (n) => `${n} ${n === 1 ? 'día' : 'días'} para el tesoro`, got: '¡Tesoro encontrado!', more: (n) => (n === 1 ? 'Un día más y encuentras esto en la cueva.' : `${n} días más y encuentras esto en la cueva.`), found: '¡Lo encontraste en la cueva!' },
  noises: 'Ruidos del dragón', run: (n) => `Acierta ${n} dragones seguidos`,
  prizes: { faces: ['listo', 'alegre', 'sorprendido', 'curioso', 'dormilón', 'soñador', 'triste', 'orgulloso', 'rugiente', 'tímido'], frames: ['aro liso', 'olas', 'cuerda', 'hojas', 'piedras', 'cielo nocturno', 'llamas', 'sol'], things: ['tienda', 'cofre del tesoro', 'faro', 'hoguera', 'ballena', 'torre de piedra', 'globo', 'amigo'] },
  share: { daily: (date, time, flawless) => `Encontré sitio para todos los dragones del mapa del ${date} en ${time}${flawless ? ', sin ayuda y sin fallos' : ''}.`, friend: 'Dragons Need Room es un juego de lógica sin anuncios y sin nada que comprar. Cada dragón necesita su propia fila, columna y tierra.' },
};
