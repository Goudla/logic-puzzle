import type { Unit, Words } from '../../types';
import { name } from './name';

const lands = ['terre des glaces', 'terre des dunes', 'terre des forêts', 'terre des sommets', 'terre du canyon', 'terre des champs', 'terre des marais', 'terre des fleurs', 'terre des herbes', 'terre des rochers'];
/** Every one of them is feminine, so `la`, `dans la` and `de la` always fit. */
const unit = ({ kind, index }: Unit) => (kind === 'region' ? lands[index] : `${kind === 'row' ? 'ligne' : 'colonne'} ${index + 1}`);
const all = (units: readonly Unit[], before = 'la ') => units.map((u) => before + unit(u)).join(', ').replace(/, (?=[^,]*$)/, ' et ');
const points = (n: number) => `${n} ${n < 2 ? 'point' : 'points'}`;

/** Not yet checked by a native speaker. */
export const fr: Words = {
  ...name,
  credits: ['Les images ont été dessinées avec un outil de dessin par IA. La musique et les sons ont été faits pour ce jeu.', 'Lettres : Londrina Solid et Atkinson Hyperlegible Next, sous SIL Open Font License.'],
  needs: { title: 'Un dragon veut', rules: ['sa ligne et sa colonne', 'sa propre terre', 'aucun dragon autour'] },
  regions: lands,
  regionsDone: (n, of) => `${n} sur ${of} terres`,
  piece: 'dragon', noPiece: 'barrée, pas de dragon ici', goesHere: 'le dragon va ici', place: 'Placer un dragon', placeIt: 'Placer le dragon', placed: 'Dragon placé', placedAt: (where) => `Dragon en ${where}`,
  regionTaken: 'Terre prise !',
  broken: { row: 'Cette ligne a déjà un dragon.', column: 'Cette colonne a déjà un dragon.', region: 'Cette terre a déjà un dragon.', touch: 'Ils ne se touchent pas, même par un coin.' },
  wrong: 'Pas de dragon ici.',
  undoIt: 'Touche Annuler pour retrouver ta flamme.', undoNew: 'Nouveau ! « Annuler » efface l’erreur et te rend ta flamme, deux fois par grille.', how: 'Touche pour barrer. Touche deux fois pour un dragon.', howSpoken: 'Un double toucher barre la case. L’action Placer un dragon en pose un.',
  outOfLives: { title: 'Plus de flammes', body: 'Trois nouvelles sont gratuites, quel que soit ton choix.', contest: 'Trois nouvelles sont gratuites. De toute façon, une bûche de ton feu de camp du défi part en fumée.' },
  lastLife: { title: 'Dernière flamme !', body: 'Prends ton temps.' },
  tidy: { one: 'Bien barré !', all: 'Tout est clair !' }, party: 'Ça flambe !', hard: { title: 'Carte difficile !', body: 'Prends ton temps' }, praise: ['Ça chauffe !', 'Ça crépite !', 'Brûlant !', 'Rugissant !', 'En feu !', 'Volcanique !'], snug: 'Bien calé !',
  won: { again: ['Jamais abandonné', 'De retour, en mieux'], hard: ['Même les difficiles', 'C’était du costaud'], alone: ['Pas une dispute', 'De la place pour tous'], clean: ['Chacun à sa place', 'Tous bien installés'], slipped: ['Enfin la paix', 'Enfin chez soi'] },
  truths: { again: 'Tu as réessayé, et tu as réussi.', hard: 'C’était difficile, et tu as réussi.', hardClean: 'C’était difficile, et chaque dragon du premier coup.', hardAlone: 'Une difficile, sans aide et sans erreur.', alone: 'Sans aide et sans erreur.', clean: 'Chaque dragon du premier coup.', slippedAlone: 'Tu as tout fait sans aide.', slipped: (n) => `Les ${n} dragons ont tous leur place.` },
  hints: {
    unit: (u) => `la ${unit(u)}`,
    blocks: 'Ce dragon bloque sa ligne, sa colonne, sa terre et toutes les cases qu’il touche.',
    only: (u) => `La ${unit(u)} n’a qu’une seule case, donc son dragon va là.`,
    last: (u) => `Il ne reste qu’une case dans la ${unit(u)}, donc le dragon va là.`,
    inside: (a, b) => `Le dragon de la ${unit(a)} est forcément dans la ${unit(b)}, donc le reste de la ${unit(b)} est exclu.`,
    either: (u, n) => `Quelle que soit sa case, le dragon de la ${unit(u)} bloque ${n === 1 ? 'celle-ci' : 'celles-ci'}.`,
    fill: (these, those) => `Les dragons ${all(these, 'de la ')} remplissent ${all(those)}, donc rien d’autre n’y va.`,
    empties: (u) => `La ${unit(u)} n’aurait plus aucune case, donc le dragon ne peut pas aller là.`,
  },
  lesson: {
    steps: {
      land: 'Chaque terre de couleur a un dragon. Touche vite deux fois la case en pointillés pour le poser.', region: 'Cette terre a son dragon et n’en veut pas d’autre. Touche son autre case pour la barrer.', row: 'Chaque ligne n’a qu’un dragon. Barre le reste de cette ligne.', column: 'Chaque colonne aussi n’en a qu’un. Barre le reste, jusqu’en bas.',
      touch: 'Deux dragons ne se touchent jamais, même par un coin. Barre aussi celles-ci.', left: 'Regarde, il ne reste qu’une case dans cette terre ! Touche-la deux fois.', drag: 'Le nouveau dragon bloque trois cases de plus : deux en dessous et une en diagonale. Glisse ton doigt dessus.', rest: 'À toi ! Deux autres dragons cherchent leur place. Touche une case deux fois pour en poser un.', fresh: 'Une nouvelle carte, rien que pour toi. Trouve une place pour chaque dragon. Si tu bloques, touche Indice.',
    },
    spoken: { drag: 'Le nouveau dragon bloque trois cases de plus : deux en dessous et une en diagonale. Barre les trois.', rest: 'À toi ! Deux autres dragons cherchent leur place. Un double toucher barre une case. Pour poser un dragon, utilise l’action Placer un dragon.' },
    done: { land: 'Oui ! C’est sa place.', left: 'Oui ! C’est sa place.', region: 'Oui ! Un dragon dans chaque terre.', row: 'Oui ! Un par ligne.', column: 'Oui ! Un par colonne.', touch: 'Oui ! Pas de voisins.', drag: 'Oui ! C’est plus rapide.', rest: 'Chaque dragon a sa place !', fresh: 'Chaque dragon a sa place !' },
    over: 'Tu sais tout ! Maintenant, un dragon mal placé coûte une flamme. Tu en as trois :',
    cramped: { row: 'Avec un dragon ici, la ligne éclairée n’a plus de place pour le sien.', column: 'Avec un dragon ici, la colonne éclairée n’a plus de place pour le sien.', region: 'Avec un dragon ici, la terre éclairée n’a plus de place pour le sien.' },
  },
  contest: {
    win: (n) => `Gagne des niveaux. Chaque flamme gardée vaut ${points(n)}.`, sum: (left, n) => `${left} flammes font ${points(n)}`,
    grows: (n, most) => `Chaque victoire ajoute une bûche à ton feu de camp, jusqu’à ${most}, et chaque bûche ajoute ${points(n)} à une victoire.`, shrinks: 'Si tu n’as plus de flammes ou si tu recommences, une bûche part en fumée.', growsSpoken: (most) => `Un feu de camp qui grandit à chaque victoire, jusqu’à ${most} bûches`,
    next: (n) => (n ? `Prochaine victoire : ton feu ajoute ${points(n)}.` : 'Gagne un niveau pour poser la première bûche.'), nextSpoken: (n, most) => `${n} ${n < 2 ? 'bûche' : 'bûches'} sur ${most} dans ton feu de camp.`,
    price: 'Et une bûche de ton feu de camp du défi part en fumée.', earned: (left, grown, n) => `${left} ${left < 2 ? 'flamme gardée' : 'flammes gardées'} et ${grown} ${grown < 2 ? 'bûche' : 'bûches'} dans le feu : ${points(n)} de défi.`,
  },
  week: { to: (n) => `Trésor dans ${n} ${n === 1 ? 'jour' : 'jours'}`, got: 'Trésor trouvé !', more: (n) => (n === 1 ? 'Encore un jour et tu trouves ça dans la grotte.' : `Encore ${n} jours et tu trouves ça dans la grotte.`), found: 'Trouvé dans la grotte !' },
  noises: 'Bruits du dragon', run: (n) => `Place ${n} dragons d’affilée sans erreur`,
  prizes: { faces: ['prêt', 'joyeux', 'surpris', 'curieux', 'endormi', 'rêveur', 'triste', 'fier', 'rugissant', 'timide'], frames: ['anneau simple', 'vagues', 'corde', 'feuilles', 'pierres', 'ciel de nuit', 'flammes', 'soleil'], things: ['tente', 'coffre au trésor', 'phare', 'feu de camp', 'baleine', 'tour de pierre', 'montgolfière', 'ami'] },
  share: { daily: (date, time, flawless) => `J’ai trouvé une place pour chaque dragon de la carte du ${date} en ${time}${flawless ? ', sans aide et sans erreur' : ''}.`, friend: 'Dragons Need Room est un jeu de logique sans pub et sans rien à acheter. Chaque dragon veut sa ligne, sa colonne et sa terre.' },
};
