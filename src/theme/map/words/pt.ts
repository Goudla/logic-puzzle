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
  undoIt: 'Toque em Desfazer para recuperar sua chama.', how: 'Toque para riscar. Toque duas vezes para um dragão.', howSpoken: 'O toque duplo risca. A ação Colocar um dragão coloca um.',
  outOfLives: { title: 'Acabaram as chamas', body: 'Três novas são grátis, seja qual for sua escolha.', contest: (now, was) => `Três novas são grátis. De qualquer jeito, sua próxima vitória no desafio vale ×${now}, não ×${was}.` },
  lastLife: { title: 'Última chama!', body: 'Vá com calma.' },
  tidy: { one: 'Bem riscado!', all: 'Tudo limpo!' }, party: 'Pegando fogo!', hard: { title: 'Mapa difícil!', body: 'Vá com calma' }, praise: ['Quentinho!', 'Que rugido!', 'Em chamas!'],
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
    win: 'Vença níveis. Cada chama que sobrar é um ponto.', grows: 'A cada vitória, uma chama vale mais. Se as chamas acabarem ou você recomeçar, vale menos.', growsSpoken: (most) => `A cada vitória uma chama vale mais, de vezes 1 até vezes ${most}`, sum: '3 chamas, vezes 1, são 3 pontos',
    next: (n) => `Próxima vitória: cada chama vale ${points(n)}.`, nextSpoken: (n, most) => `Na próxima vitória, cada chama vale ${points(n)}. O máximo é ${most}`, earned: (left, times, n) => `${left === 1 ? 'Sobrou 1 chama' : `Sobraram ${left} chamas`}, vezes ${times}: ${points(n)} no desafio.`,
  },
  noises: 'Barulhos do dragão', run: (n) => `Acerte ${n} dragões seguidos`,
  prizes: { faces: ['pronto', 'alegre', 'surpreso', 'curioso', 'sonolento', 'sonhador', 'triste', 'orgulhoso', 'rugindo', 'tímido'], frames: ['aro simples', 'ondas', 'corda', 'folhas', 'pedras', 'céu noturno', 'chamas', 'sol'], things: ['barraca', 'fogueira', 'farol', 'baú do tesouro', 'baleia', 'torre de pedra', 'balão', 'amigo'] },
  share: { daily: (date, time, flawless) => `Achei lugar para todos os dragões do mapa de ${date} em ${time}${flawless ? ', sem ajuda e sem erros' : ''}.`, friend: 'Dragons Need Room é um jogo de lógica sem anúncios e sem nada para comprar. Cada dragão precisa da sua própria linha, coluna e terra.' },
};
