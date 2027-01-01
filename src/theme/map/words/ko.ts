import type { Unit, Words } from '../../types';
import { name } from './name';

const lands = ['얼음 땅', '모래 땅', '숲 땅', '산 땅', '골짜기 땅', '밭 땅', '늪 땅', '들꽃 땅', '풀 땅', '바위 땅'];
/** Every one of them ends in a consonant, so the same endings fit them all. */
const unit = ({ kind, index }: Unit) => (kind === 'region' ? lands[index] : `${kind === 'row' ? '가로' : '세로'} ${index + 1}번 줄`);
const all = (units: readonly Unit[]) => units.map(unit).join('과 ');

/** Not yet checked by a native speaker. */
export const ko: Words = {
  ...name,
  credits: ['그림은 AI 그림 도구로 그렸어요. 음악과 소리는 이 게임을 위해 만들었어요.', '글꼴: Londrina Solid, Atkinson Hyperlegible Next (SIL Open Font License).'],
  needs: { title: '용에게 필요한 것', rules: ['혼자 쓰는 가로·세로줄', '혼자 쓰는 땅', '이웃 없음, 대각선도'] },
  regions: lands,
  regionsDone: (n, of) => `땅 ${n} / ${of}`,
  piece: '용', noPiece: '엑스 표시, 여기에는 용이 없어요', goesHere: '용이 들어갈 자리', place: '용 놓기', placeIt: '용 놓기', placed: '용을 놓았어요', placedAt: (where) => `${where}에 용`,
  regionTaken: '땅 겹침!',
  broken: { row: '이 가로줄에는 벌써 용이 있어요.', column: '이 세로줄에는 벌써 용이 있어요.', region: '이 땅에는 벌써 용이 있어요.', touch: '대각선으로도 닿으면 안 돼요.' },
  wrong: '거기에는 용이 없어요.',
  undoIt: '되돌리기를 누르면 불꽃이 돌아와요.', undoNew: '새로 생겼어요! ‘되돌리기’를 누르면 실수가 사라지고 불꽃이 돌아와요. 판마다 두 번 쓸 수 있어요.', how: '한 번 누르면 엑스, 두 번 누르면 용이에요.', howSpoken: '두 번 누르면 엑스가 표시돼요. 용은 ‘용 놓기’ 동작으로 놓아요.',
  outOfLives: { title: '불꽃이 없어요', body: '무엇을 고르든 새 불꽃 세 개는 공짜예요.', contest: '새 불꽃 세 개는 공짜예요. 어느 쪽이든 도전 모닥불의 장작 하나가 타 버려요.' },
  lastLife: { title: '마지막 불꽃!', body: '천천히 해요.' },
  tidy: { one: '잘 표시했어요!', all: '깔끔해요!' }, party: '활활!', hard: { title: '어려운 지도!', body: '천천히 해요' }, praise: ['따끈따끈!', '타닥타닥!', '뜨거워요!', '어흥!', '불붙었어요!', '화산 폭발!'], snug: '포근해요!',
  won: { again: ['포기하지 않았어요', '더 잘하게 됐어요'], hard: ['어려운 것도 거뜬', '만만치 않았어요'], alone: ['다툼 하나 없이', '모두의 자리'], clean: ['저마다 제자리', '모두 자리 잡았어요'], slipped: ['드디어 평화', '드디어 집으로'] },
  truths: { again: '다시 해서 해냈어요.', hard: '어려운 지도를 해냈어요.', hardClean: '어려운데도 모든 용이 한 번에 맞았어요.', hardAlone: '어려운 지도를 도움도 실수도 없이.', alone: '도움도 실수도 없이.', clean: '모든 용이 한 번에 맞았어요.', slippedAlone: '도움 없이 다 해냈어요.', slipped: (n) => `용 ${n}마리 모두 자리가 있어요.` },
  hints: {
    unit,
    blocks: '이 용은 가로줄, 세로줄, 자기 땅, 그리고 닿는 칸을 모두 막아요.',
    only: (u) => `${unit(u)}은 칸이 하나뿐이에요. 그래서 용은 거기예요.`,
    last: (u) => `${unit(u)}에 남은 칸은 하나뿐이에요. 그래서 용은 거기예요.`,
    inside: (a, b) => `${unit(a)}의 용은 꼭 ${unit(b)}에 있어야 해요. 그래서 ${unit(b)}의 나머지 칸은 아니에요.`,
    either: (u, n) => `${unit(u)}의 용이 어느 칸에 있든 ${n === 1 ? '이 칸은' : '이 칸들은'} 막혀요.`,
    fill: (these, those) => `${all(these)}의 용이 ${all(those)}을 꽉 채워요. 다른 용은 들어갈 수 없어요.`,
    empties: (u) => `거기에 놓으면 ${unit(u)}에 남는 칸이 없어요. 그래서 안 돼요.`,
  },
  lesson: {
    steps: {
      land: '색깔 땅마다 용이 한 마리씩 있어요. 점선 칸을 빠르게 두 번 눌러 용을 놓아 보세요.', region: '이 땅에는 이제 용이 있어서 더는 필요 없어요. 이 땅의 다른 칸을 눌러 엑스를 표시하세요.', row: '가로줄마다 용은 한 마리뿐이에요. 이 줄의 나머지 칸에 엑스를 표시하세요.', column: '세로줄도 한 마리뿐이에요. 맨 아래까지 엑스를 표시하세요.',
      touch: '용끼리는 대각선으로도 닿지 않아요. 여기에도 엑스를 표시하세요.', left: '보세요, 이 땅에 남은 칸은 하나예요! 두 번 눌러 보세요.', drag: '새 용이 세 칸을 더 막아요. 아래 두 칸과 대각선 한 칸이에요. 손가락으로 쭉 밀어 보세요.', rest: '이제 직접 해 봐요! 용 두 마리가 자리를 찾고 있어요. 칸을 두 번 눌러 놓아 보세요.', fresh: '새 지도예요. 모든 용의 자리를 찾아 주세요. 막히면 힌트를 누르세요.',
    },
    spoken: { drag: '새 용이 세 칸을 더 막아요. 아래 두 칸과 대각선 한 칸이에요. 세 칸 모두 엑스를 표시하세요.', rest: '이제 직접 해 봐요! 용 두 마리가 자리를 찾고 있어요. 두 번 누르면 엑스가 표시돼요. 용은 ‘용 놓기’ 동작으로 놓아요.' },
    done: { land: '맞아요! 거기가 제자리예요.', left: '맞아요! 거기가 제자리예요.', region: '맞아요! 땅마다 용 한 마리.', row: '맞아요! 가로줄마다 하나.', column: '맞아요! 세로줄마다 하나.', touch: '맞아요! 이웃은 없어요.', drag: '맞아요! 이게 더 빨라요.', rest: '모든 용이 자리를 찾았어요!', fresh: '모든 용이 자리를 찾았어요!' },
    over: '이제 다 알았어요! 지금부터 용을 틀린 자리에 놓으면 불꽃이 하나 줄어요. 불꽃은 세 개:',
    cramped: { row: '여기에 용을 놓으면 밝은 가로줄의 용이 들어갈 자리가 없어요.', column: '여기에 용을 놓으면 밝은 세로줄의 용이 들어갈 자리가 없어요.', region: '여기에 용을 놓으면 밝은 땅의 용이 들어갈 자리가 없어요.' },
  },
  contest: {
    win: (n) => `레벨을 깨세요. 남은 불꽃 하나가 ${n}점이에요.`, sum: (left, n) => `불꽃 ${left}개는 ${n}점`,
    grows: (n, most) => `레벨을 깰 때마다 모닥불에 장작이 하나 올라가고(${most}개까지), 장작 하나마다 이길 때 ${n}점을 더 받아요.`, shrinks: '불꽃이 다 떨어지거나 다시 하면 장작 하나가 타 버려요.', growsSpoken: (most) => `이길 때마다 커지는 모닥불, 장작은 ${most}개까지`,
    next: (n) => (n ? `다음에 깨면: 모닥불 덕분에 ${n}점 더.` : '레벨을 깨고 첫 장작을 올려 보세요.'), nextSpoken: (n, most) => `모닥불에 장작 ${most}개 중 ${n}개.`,
    price: '도전 모닥불의 장작도 하나 타 버려요.', earned: (left, grown, n) => `남은 불꽃 ${left}개와 장작 ${grown}개: 도전 점수 ${n}점.`,
  },
  week: { to: (n) => `보물까지 ${n}일`, got: '보물을 찾았어요!', more: (n) => `${n}일만 더 하면 동굴에서 이걸 찾아요.`, found: '동굴에서 찾았어요!' },
  noises: '용 소리', run: (n) => `용 ${n}마리 연속으로 맞히기`,
  prizes: { faces: ['준비 완료', '신남', '깜짝', '두리번', '졸림', '꿈꾸기', '시무룩', '뿌듯', '어흥', '수줍음'], frames: ['단순한 테', '물결', '밧줄', '나뭇잎', '돌', '밤하늘', '불꽃', '해'], things: ['텐트', '보물 상자', '등대', '모닥불', '고래', '돌탑', '열기구', '친구'] },
  share: { daily: (date, time, flawless) => `${date} 지도에서 ${time} 만에 모든 용의 자리를 찾았어요${flawless ? '. 도움도 실수도 없이!' : '.'}`, friend: 'Dragons Need Room은 광고도 살 것도 없는 퍼즐 게임이에요. 용마다 자기만의 가로줄, 세로줄, 땅이 필요해요.' },
};
