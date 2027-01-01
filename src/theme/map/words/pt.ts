import type { Unit, Words } from '../../types';
import { name } from './name';

const lands = ['terra do gelo', 'terra das dunas', 'terra da floresta', 'terra das montanhas', 'terra do cânion', 'terra dos campos', 'terra do pântano', 'terra das flores', 'terra do capim', 'terra das rochas'];
/** Every one of them is feminine, so `a`, `na` and `da` always fit. */
const unit = ({ kind, index }: Unit) => (kind === 'region' ? lands[index] : `${kind === 'row' ? 'linha' : 'coluna'} ${index + 1}`);
const all = (units: readonly Unit[], before = 'a ') => units.map((u) => before + unit(u)).join(', ').replace(/, (?=[^,]*$)/, ' e ');
const points = (n: number) => `${n} ${n < 2 ? 'ponto' : 'pontos'}`;

/** Not yet checked by a native speaker. */
export const pt: Words = {
  ...name,
  credits: ['As imagens foram desenhadas com uma ferramenta de desenho por IA. A música e os sons foram feitos para este jogo.', 'Letras: Londrina Solid e Atkinson Hyperlegible Next, sob a SIL Open Font License.'],
  needs: { title: 'Um dragão precisa de', rules: ['sua linha e sua coluna', 'sua própria terra', 'sem dragão em volta'] },
  regions: lands,
  regionsDone: (n, of) => `${n} de ${of} terras`,
  piece: 'dragão', noPiece: 'riscada, não há dragão aqui', goesHere: 'o dragão vai aqui', place: 'Colocar um dragão', placeIt: 'Colocar o dragão', placed: 'Dragão colocado', placedAt: (where) => `Dragão na ${where}`,
  regionTaken: 'Terra ocupada!',
  broken: { row: 'Esta linha já tem um dragão.', column: 'Esta coluna já tem um dragão.', region: 'Esta terra já tem um dragão.', touch: 'Eles não se tocam nem nas quinas.' },
  wrong: 'Aí não tem dragão.',
  undoIt: 'Toque em Desfazer para recuperar sua chama.', undoNew: 'Novo! Toque em Desfazer para apagar esse erro e recuperar sua chama. São dois em cada tabuleiro.', how: 'Toque para riscar. Toque duas vezes para um dragão.', howSpoken: 'O toque duplo risca. A ação Colocar um dragão coloca um.',
  outOfLives: { title: 'Acabaram as chamas', body: 'Três novas são grátis, seja qual for sua escolha.', contest: 'Três novas são grátis. De qualquer jeito, uma tora da sua fogueira do desafio vira cinza.' },
  lastLife: { title: 'Última chama!', body: 'Vá com calma.' },
  tidy: { one: 'Bem riscado!', all: 'Tudo limpo!' }, party: 'Pegando fogo!', hard: { title: 'Mapa difícil!', body: 'Vá com calma' }, praise: ['Quentinho!', 'Que faísca!', 'Fervendo!', 'Que rugido!', 'Em chamas!', 'Vulcânico!'], snug: 'Bem juntinho!',
  won: { again: ['Sem desistir', 'De volta e melhor'], hard: ['Até os difíceis', 'Esse foi puxado'], alone: ['Nenhuma briga', 'Espaço para todos'], clean: ['Cada um no seu lugar', 'Todos acomodados'], slipped: ['Paz, enfim', 'Em casa, enfim'] },
  truths: { again: 'Você tentou de novo e conseguiu.', hard: 'Era difícil, e você conseguiu.', hardClean: 'Era difícil, e todos os dragões de primeira.', hardAlone: 'Um difícil, sem ajuda e sem erros.', alone: 'Sem ajuda e sem erros.', clean: 'Todos os dragões de primeira.', slippedAlone: 'Você fez tudo sem ajuda.', slipped: (n) => `Os ${n} dragões têm o seu espaço.` },
  hints: {
    unit: (u) => `a ${unit(u)}`,
    blocks: 'Este dragão bloqueia a linha, a coluna, a terra e todas as casas que ele toca.',
    only: (u) => `A ${unit(u)} tem só uma casa, então o dragão vai ali.`,
    last: (u) => `Só sobrou uma casa na ${unit(u)}, então o dragão vai ali.`,
    inside: (a, b) => `O dragão da ${unit(a)} tem que estar na ${unit(b)}, então o resto da ${unit(b)} está fora.`,
    either: (u, n) => `Seja qual for a casa, o dragão da ${unit(u)} bloqueia ${n === 1 ? 'esta' : 'estas'}.`,
    fill: (these, those) => `Os dragões ${all(these, 'da ')} enchem ${all(those)}, então não cabe mais nada ali.`,
    empties: (u) => `A ${unit(u)} ficaria sem nenhuma casa, então o dragão não pode ir ali.`,
  },
  lesson: {
    steps: {
      land: 'Cada terra colorida tem um dragão. Toque duas vezes, rápido, na casa tracejada para colocar o dragão.', region: 'Esta terra já tem seu dragão e não quer outro. Toque na outra casa para riscar.', row: 'Cada linha tem só um dragão. Risque o resto desta linha.', column: 'Cada coluna também tem só um. Risque o resto, até embaixo.',
      touch: 'Dois dragões nunca se tocam, nem na quina. Risque estas também.', left: 'Olhe, só sobrou uma casa nesta terra! Toque nela duas vezes.', drag: 'O novo dragão bloqueia mais três: duas embaixo e uma na quina. Passe o dedo por elas.', rest: 'Sua vez! Mais dois dragões precisam de lugar. Toque duas vezes em uma casa para colocar um.', fresh: 'Um mapa novo, todo seu. Ache um lugar para cada dragão. Se travar, toque em Dica.',
    },
    spoken: { drag: 'O novo dragão bloqueia mais três: duas embaixo e uma na quina. Risque as três.', rest: 'Sua vez! Mais dois dragões precisam de lugar. O toque duplo risca uma casa. Para colocar um dragão, use a ação Colocar um dragão.' },
    done: { land: 'Isso! É o lugar dele.', left: 'Isso! É o lugar dele.', region: 'Isso! Um dragão em cada terra.', row: 'Isso! Um em cada linha.', column: 'Isso! Um em cada coluna.', touch: 'Isso! Sem vizinhos.', drag: 'Isso! Assim é mais rápido.', rest: 'Cada dragão tem seu lugar!', fresh: 'Cada dragão tem seu lugar!' },
    over: 'Você já sabe tudo! Agora um dragão no lugar errado custa uma chama. Você tem três:',
    cramped: { row: 'Com um dragão aqui, a linha iluminada fica sem lugar para o dela.', column: 'Com um dragão aqui, a coluna iluminada fica sem lugar para o dela.', region: 'Com um dragão aqui, a terra iluminada fica sem lugar para o dela.' },
  },
  contest: {
    win: (n) => `Vença níveis. Cada chama que você não perder vale ${points(n)}.`, sum: (left, n) => `${left} chamas são ${points(n)}`,
    grows: (n, most) => `Cada vitória põe uma tora na sua fogueira, até ${most}, e cada tora soma ${points(n)} a uma vitória.`, shrinks: 'Se as chamas acabarem ou você recomeçar, uma tora vira cinza.', growsSpoken: (most) => `Uma fogueira que cresce a cada vitória, até ${most} toras`,
    next: (n) => (n ? `Próxima vitória: sua fogueira soma ${points(n)}.` : 'Vença um nível para pôr a primeira tora.'), nextSpoken: (n, most) => `${n} de ${most} toras na sua fogueira.`,
    price: 'E uma tora da sua fogueira do desafio vira cinza.', earned: (left, grown, n) => `${left} ${left < 2 ? 'chama guardada' : 'chamas guardadas'} e ${grown} ${grown < 2 ? 'tora' : 'toras'} na fogueira: ${points(n)} no desafio.`,
  },
  week: { to: (n) => `Tesouro em ${n} ${n === 1 ? 'dia' : 'dias'}`, got: 'Tesouro encontrado!', more: (n) => (n === 1 ? 'Mais um dia e você acha isto na caverna.' : `Mais ${n} dias e você acha isto na caverna.`), found: 'Você achou na caverna!' },
  noises: 'Barulhos do dragão', run: (n) => `Acerte ${n} dragões seguidos`,
  prizes: { faces: ['pronto', 'alegre', 'surpreso', 'curioso', 'sonolento', 'sonhador', 'triste', 'orgulhoso', 'rugindo', 'tímido'], frames: ['aro simples', 'ondas', 'corda', 'folhas', 'pedras', 'céu noturno', 'chamas', 'sol'], things: ['barraca', 'baú do tesouro', 'farol', 'fogueira', 'baleia', 'torre de pedra', 'balão', 'amigo'] },
  share: { daily: (date, time, flawless) => `Achei lugar para todos os dragões do mapa de ${date} em ${time}${flawless ? ', sem ajuda e sem erros' : ''}.`, friend: 'Dragons Need Room é um jogo de lógica sem anúncios e sem nada para comprar. Cada dragão precisa da sua própria linha, coluna e terra.' },
};
