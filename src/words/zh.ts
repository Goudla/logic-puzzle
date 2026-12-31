import type { Sentences } from './en';

/** Not yet checked by a native speaker. */
export const zh: Sentences = {
  stop: '。', comma: '、',
  failed: '没有成功，什么都没有改变。',
  back: '返回', home: '首页', close: '关闭', cancel: '取消', done: '完成', settings: '设置', play: '开始', hint: '提示', skip: '跳过', now: '现在', today: '今天', fresh: '新', hard: '难',
  level: (n) => `第 ${n} 关`,
  of: (n, all) => `${n} / ${all}`,
  points: (n) => `${n} 分`,
  pointsUnder: () => '分',
  hours: (h, min) => (h ? `${h} 小时${min ? ` ${min} 分钟` : ''}` : `${min} 分钟`),
  left: (time) => `还剩 ${time}`,

  main: {
    you: '你', somethingNew: '有新东西',
    weekDone: (n, all) => `${all} 天完成了 ${n} 天。`,
    toWeek: (days) => `再玩 ${days} 天满一周`,
    weekFull: '这一周全满了！',
    forContest: (n) => `第 ${n} 关，计入挑战`,
    daily: '每日一题', dailyFrom: (n) => `过了第 ${n} 关后开放`, dailyDone: (time) => `用时 ${time}`, dailyNew: '今天有新题',
    contest: '挑战', contestIdle: '24 小时', timeUp: '时间到！',
  },

  learn: {
    title: '玩法', step: (n, all) => `第 ${n} 步，共 ${all} 步`,
    marked: (where) => `已标出：${where}`,
    allThere: '就是这些。', onceMore: '再点一下，要快！',
    astray: () => '还不对。请用虚线格子。',
    another: '换一个格子试试。',
    toGame: '回到游戏', toFirst: '开始第 1 关', next: '下一步',
    now: '正在学', later: '还没学的规则',
  },

  board: {
    square: (row, column, land, state) => `第 ${row} 行第 ${column} 列，${land}，${state}`,
    at: (row, column) => `第 ${row} 行第 ${column} 列`,
    empty: '空', crossed: '已打叉', markedOut: '该打叉的格子', wrongPlace: '位置不对',
    cross: '打叉', clear: '清除',
    back: '已撤销', cleared: (where) => `已清除：${where}`, crossedAt: (where) => `已打叉：${where}`,
  },

  playing: {
    score: '得分', daily: '每日', level: '关卡', aHardOne: '难题', hardLevel: '难关',
    livesLeft: (n) => `还剩 ${n} 次。`, livesOf: (n, all) => `还剩 ${n} 次，共 ${all} 次`,
    rules: '规则。', broken: (rules) => `现在违反了：${rules}。`, toDo: (lands) => `还没完成：${lands}`, nothing: '无',
    notHere: '不是这里', tooClose: '太近了！', rowTaken: '这一行已经有了！', columnTaken: '这一列已经有了！', tapUndo: '点“撤销”', halfway: '完成一半！', nothingToUndo: '没有可撤销的', undosUsed: '两次都用完了',
    runOf: (n) => `连对 ${n} 个`, runOver: '连对要重新开始数了。', noRule: '还没有违反规则，但这样其他的就放不下了。', larger: '放大规则', noMistakes: '没出错', allCrossed: '全部打好叉了', oneCrossed: '这里都打好叉了',
    goOn: '继续', keepGoing: '继续', sameBoard: '接着这一盘', startAgain: '重新开始', emptyBoard: '从空盘开始',
    clears: '整个棋盘会清空。', clearIt: '好，清空', keepPlaying: '继续玩',
  },

  helpers: {
    undo: '撤销', undosLeft: (n) => `还能撤销的失误：${n} 次。`, ruleOut: '打 3 个叉', placeOne: '找出一个', from: (name, n) => `${name}，第 ${n} 关开放`,
    lessons: { ruleOut: '新功能！“打 3 个叉”会帮你给三个错的格子打叉。试试看。', placeOne: '新功能！“找出一个”会告诉你一个正确的格子。试试看。', hint: '新功能！“提示”会告诉你下一步，还会说明原因。试试看。' },
    clear: () => '清除', cross: () => '打叉',
    wrongCrosses: (n) => (n === 1 ? '这个叉的位置不对。' : `这 ${n} 个叉的位置不对。`),
  },

  finish: {
    dailyDone: '每日一题完成了！', levelDone: (n) => `第 ${n} 关完成！`, next: '下一关',
    time: '用时', best: '最快', daysIn: (month) => `${month}完成`, score: '得分', inARow: '连对', levels: '连过关数',
    contestPoints: () => '挑战分',
    soFar: (n) => `挑战共 ${n} 分`, bestYet: '你最好的一次挑战！',
    timeUp: (n) => `时间到！你的挑战得了 ${n} 分。`,
    newOne: { face: '新面孔！', frame: '新边框！', thing: '地图上有新东西！' }, newOnes: '新东西！',
    bigger: { why: (n) => `${n} 关没用帮助，也没出错！`, ask: '以后要玩更大、更难的棋盘吗？可以在设置里改回来。', yes: '好，更大的', no: '下一关，大小不变' },
    todayShort: '今天', yourDays: '你的记录，越短越快。', times: (all) => `你的用时。${all}`, first: '这是你的第一次。下次就有纪录可以打破了。',
  },

  days: {
    title: '每日一题', sizes: (n) => `${n}×${n}`, levels: ['入门', '简单', '中等', '较难', '很难'], same: '大家的题目都一样。', none: '更新后会有更多每日题目。关卡永远玩不完。',
    todayAnd: (today, best) => `今天：${today}。最快：${best}`, fastest: (time) => `最快纪录：${time}`, again: '再玩一次',
    earlier: '上个月', later: '下个月', doneOf: (n, all) => `${all} 天完成了 ${n} 天`, open: '过去的题目也可以玩。',
    today: '今天', doneIn: (time) => `用时 ${time}`, notPlayed: '还没玩',
  },

  contest: {
    title: '24 小时挑战', play: (n) => `开始第 ${n} 关`, how: '24 小时能得多少分？', again: '再来一次？', start: '开始我的 24 小时',
    asleep: '睡觉时时间也在走。你随时可以开始新的挑战。',
    best: '本设备最高分', who: '这张表里只有这台设备上的玩家，和你自己以前最好的挑战，没有别人。',
  },

  you: {
    title: '你', players: '玩家', name: '名字（可以不填）', nameLabel: '你的名字，可以不填',
    faces: '面孔', frames: '边框', things: '地图上的东西', earned: '这里的一切都是玩出来的，永远归你。没有东西要花钱买。',
    newOne: { face: '新面孔', frame: '新边框', thing: '放在地图上' }, isNew: '新',
    notYet: (name, todo, have, need) => `${name}，还没有。${todo}：${have} / ${need}`,
    fullWeek: '满一周了！', nextWeek: '下次玩的那天开始新的一周。', week: (n, all) => `${n} / ${all} 天`,
    todayDone: '今天完成了。', playToday: '今天完成一盘吧。',
    moreForWeek: (n) => `再玩 ${n} 天就满一周。`,
    missed: '漏了一天？打过的勾都还在。',
    goals: {
      levels: (n) => `通过 ${n} 关`, weeks: (n) => `填满 ${n} 周`, dailies: (n) => `完成 ${n} 道每日题`, contest: (n) => `一次挑战得 ${n} 分`,
    },
  },

  players: {
    title: '谁在玩？', nameless: (n) => `玩家 ${n}`, playing: '正在玩', playingNow: '正在玩', add: '添加玩家', own: '每位玩家都有自己的关卡、设置和收藏，只保存在这台设备上。',
    fresh: '新玩家', freshAbout: (name) => `从第 1 关开始。${name}的游戏会保留，你可以在这里换回来。`, addIt: '添加',
    remove: (name) => `删除${name}`, removeAsk: (name) => `删除${name}？`, removeAbout: (name) => `${name}的所有关卡和收藏都会永远消失。`, removeIt: '删除', removed: (name, next) => `已删除${name}。现在是${next}在玩。`,
  },

  options: {
    music: '音乐', sound: '音效', vibration: '振动', patterns: '颜色上加图案', patternsAbout: '颜色看起来相近时有帮助。', noteAround: '自动打叉', noteAroundAbout: '给不能放的格子打叉。',
    lessMovement: '减少动画', slowTaps: '放慢双击', slowTapsAbout: '给第二下更多时间。', bigger: '更大的棋盘', biggerAbout: '关掉就回到平常的棋盘，玩到一半的棋盘不变。',
    language: '语言', asPhone: '跟随本设备', grownUps: '给大人',
    private: '没有广告，没有账号，不收集任何信息。除非大人分享，一切都留在这台设备上。',
    over: '从头开始', overAsk: '从头开始吗？', overAbout: (name) => `${name}会回到第 1 关。${name}的每日成绩、挑战和收藏都会永远消失。`,
  },

  sum: { wrong: '不太对，再来一道。', right: (label) => `答对了。现在可以按“${label}”。`, ask: '请大人来算：', label: (a, b) => `${a} 乘 ${b}` },

  keep: {
    title: '保存好游戏',
    why: '把所有玩家的游戏存成一个文件。如果这台设备坏了，或者换了新的，就在那里读取这个文件。',
    save: '存成文件', saveAbout: '文件里有每位玩家的名字、关卡和收藏。它只会放在你选的地方。', saved: '如果已经保存，请看看文件是不是在你想放的地方。',
    load: '读取文件', wrongFile: '这不是本游戏的文件。什么都没有改变。', newerFile: '这个文件来自更新的版本。请先更新游戏，再试一次。',
    loadAsk: '读取这个游戏吗？', from: (date) => `保存于 ${date}。`, loadAbout: '它会替换这台设备上现在的所有玩家，不能撤销。想留着的话，请先保存。', loadIt: '读取', loaded: '读取好了。大家都回到了原来的地方。',
    who: (name, level) => `${name}，第 ${level} 关`,
  },

  share: {
    daily: '分享这个成绩', dailyAbout: '会打开设备的分享菜单，带上你的用时。不会透露答案。', go: '分享',
    friend: '告诉朋友', friendAbout: '会打开设备的分享菜单，带上游戏链接。', copied: '已复制。可以粘贴到消息里。',
    feedback: '提意见', feedbackAbout: '请不要写名字，因为你写的内容谁都能看到。会在浏览器里打开一个公开页面，发言需要免费的 GitHub 账号。', open: '打开页面',
  },

  about: {
    title: '关于', version: (v) => `版本 ${v}`,
    private: '你在游戏里做的任何事都不会被收集；除非大人分享，什么都不会离开这台设备。没有广告，没有账号，也没有东西要买。',
    privacy: '隐私', credits: '致谢', free: '这个游戏是免费的，也是开源的。任何人都可以按 MIT 许可证阅读、复制和修改它的代码。', code: '查看代码',
    licences: '许可证', licencesAbout: '这个游戏建立在许多人的工作之上。以下是他们的许可证（英文）。',
  },
};
