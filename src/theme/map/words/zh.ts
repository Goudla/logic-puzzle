import type { Unit, Words } from '../../types';
import { name } from './name';

const lands = ['冰原', '沙丘', '森林', '山峰', '峡谷', '田野', '沼泽', '花海', '草地', '岩石地'];
const unit = ({ kind, index }: Unit) => (kind === 'region' ? lands[index] : `第 ${index + 1} ${kind === 'row' ? '行' : '列'}`);
const all = (units: readonly Unit[]) => units.map(unit).join('和');

/** Not yet checked by a native speaker. */
export const zh: Words = {
  ...name,
  credits: ['图片由 AI 绘图工具绘制。音乐和声音是专为这个游戏做的。', '字体：Londrina Solid 和 Atkinson Hyperlegible Next，采用 SIL Open Font License。'],
  needs: { title: '每条龙都要', rules: ['独占一行和一列', '独占一块领地', '不挨着，斜角也不行'] },
  regions: lands,
  regionsDone: (n, of) => `领地 ${n} / ${of}`,
  piece: '龙', noPiece: '已打叉，这里没有龙', goesHere: '龙在这里', place: '放一条龙', placeIt: '放上龙', placed: '放好龙了', placedAt: (where) => `龙在${where}`,
  regionTaken: '这块领地有龙了！',
  broken: { row: '这一行已经有一条龙了。', column: '这一列已经有一条龙了。', region: '这块领地已经有一条龙了。', touch: '连角都不能碰到。' },
  wrong: '那里没有龙。',
  undoIt: '点“撤销”就能拿回火焰。', undoNew: '新功能！点“撤销”就能收回这个失误，拿回火焰。每一盘可以用两次。', how: '点一下打叉，点两下放龙。', howSpoken: '双击会打叉。用“放一条龙”操作来放龙。',
  outOfLives: { title: '火焰用完了', body: '无论选哪个，三朵新火焰都是免费的。', contest: '三朵新火焰是免费的。无论选哪个，挑战篝火都会烧掉一根木柴。' },
  lastLife: { title: '最后一朵火焰！', body: '慢慢来。' },
  tidy: { one: '叉打得好！', all: '全都打好了！' }, party: '烈火熊熊！', hard: { title: '难的地图！', body: '慢慢来' }, praise: ['暖洋洋！', '噼啪响！', '热腾腾！', '吼得好！', '火力全开！', '火山爆发！'], snug: '好舒服！',
  won: { again: ['从不放弃', '回来更厉害'], hard: ['再难也不怕', '这张真不容易'], alone: ['一次架也没吵', '大家都有地方'], clean: ['各就各位', '全都安顿好了'], slipped: ['终于太平了', '终于到家了'] },
  truths: { again: '你又试了一次，做到了。', hard: '这张很难，你做到了。', hardClean: '这张很难，每条龙都一次放对。', hardAlone: '难的地图，没用帮助，也没出错。', alone: '没用帮助，也没出错。', clean: '每条龙都一次放对。', slippedAlone: '全是你自己完成的。', slipped: (n) => `${n} 条龙都有自己的地方。` },
  hints: {
    unit,
    blocks: '这条龙挡住了它的行、列、领地，还有挨着它的每一格。',
    only: (u) => `${unit(u)}只有一格，所以龙就在那里。`,
    last: (u) => `${unit(u)}只剩一格了，所以龙就在那里。`,
    inside: (a, b) => `${unit(a)}的龙一定在${unit(b)}里，所以${unit(b)}的其他格子都不行。`,
    either: (u, n) => `不管${unit(u)}的龙在哪一格，都会挡住${n === 1 ? '这一格' : '这几格'}。`,
    fill: (these, those) => `${all(these)}的龙会占满${all(those)}，所以那里放不下别的了。`,
    empties: (u) => `那样${unit(u)}就一格也不剩了，所以不能放那里。`,
  },
  lesson: {
    steps: {
      land: '每块彩色领地住一条龙。快速点两下虚线格子，把龙放进去。', region: '这块领地已经有龙了，不要别的龙。点另一格，给它打叉。', row: '每一行只有一条龙。给这一行其他格子打叉。', column: '每一列也只有一条。从上到下，其他格子都打叉。',
      touch: '两条龙从不相碰，连角也不行。给这些格子也打叉。', left: '看，这块领地只剩一格了！点它两下。', drag: '新来的龙又挡住三格：下面两格，还有斜角一格。用手指划过它们。', rest: '轮到你了！还有两条龙要找地方。点两下格子就能放龙。', fresh: '一张新地图，全归你。给每条龙找个地方。卡住了就点“提示”。',
    },
    spoken: { drag: '新来的龙又挡住三格：下面两格，还有斜角一格。给这三格都打叉。', rest: '轮到你了！还有两条龙要找地方。双击会给格子打叉。用“放一条龙”操作来放龙。' },
    done: { land: '对！这就是它的地方。', left: '对！这就是它的地方。', region: '对！一块领地一条龙。', row: '对！一行一条。', column: '对！一列一条。', touch: '对！没有邻居。', drag: '对！这样更快。', rest: '每条龙都有地方了！', fresh: '每条龙都有地方了！' },
    over: '你全都会了！从现在起，龙放错地方会少一朵火焰。你有三朵：',
    cramped: { row: '龙放在这里，亮着的那一行就没地方放龙了。', column: '龙放在这里，亮着的那一列就没地方放龙了。', region: '龙放在这里，亮着的那块领地就没地方放龙了。' },
  },
  contest: {
    win: (n) => `过关得分。保住的火焰，每朵得 ${n} 分。`, sum: (left, n) => `${left} 朵火焰，得 ${n} 分`,
    grows: (n, most) => `每过一关，篝火上就多一根木柴，最多 ${most} 根，每根木柴让过关多得 ${n} 分。`, shrinks: '火焰用完或重新开始，会烧掉一根木柴。', growsSpoken: (most) => `每次过关都会变大的篝火，最多 ${most} 根木柴`,
    next: (n) => (n ? `下次过关：篝火多给 ${n} 分。` : '过一关，放上第一根木柴。'), nextSpoken: (n, most) => `篝火上有 ${n} 根木柴，最多 ${most} 根。`,
    price: '挑战篝火也会烧掉一根木柴。', earned: (left, grown, n) => `${left} 朵保住的火焰，篝火上 ${grown} 根木柴：挑战得 ${n} 分。`,
  },
  week: { to: (n) => `再玩 ${n} 天找到宝藏`, got: '找到宝藏了！', more: (n) => `再玩 ${n} 天，就能在山洞里找到它。`, found: '在山洞里找到的！' },
  noises: '龙的声音', run: (n) => `连续放对 ${n} 条龙`,
  prizes: { faces: ['准备好了', '开心', '吃惊', '好奇', '困了', '做梦', '难过', '得意', '大吼', '害羞'], frames: ['普通圆环', '波浪', '绳子', '树叶', '石头', '夜空', '火焰', '太阳'], things: ['帐篷', '宝箱', '灯塔', '篝火', '鲸鱼', '石塔', '热气球', '朋友'] },
  share: { daily: (date, time, flawless) => `${date}的地图，我用 ${time} 给每条龙都找到了地方${flawless ? '，没用帮助，也没出错' : ''}。`, friend: 'Dragons Need Room 是一个没有广告、也不用花钱的益智游戏。每条龙都要独占一行、一列和一块领地。' },
};
