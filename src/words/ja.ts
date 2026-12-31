import type { Sentences } from './en';

/** Not yet checked by a native speaker. Written for children: few and easy kanji. */
export const ja: Sentences = {
  stop: '。', comma: '、',
  failed: 'うまくいきませんでした。何も変わっていません。',
  back: 'もどる', home: 'ホーム', close: 'とじる', cancel: 'やめる', done: 'おわり', settings: '設定', play: 'あそぶ', hint: 'ヒント', skip: 'スキップ', now: '今', today: '今日', fresh: 'NEW', hard: 'ハード',
  level: (n) => `レベル ${n}`,
  of: (n, all) => `${n} / ${all}`,
  points: (n) => `${n}ポイント`,
  pointsUnder: () => 'ポイント',
  hours: (h, min) => (h ? `${h}時間${min ? `${min}分` : ''}` : `${min}分`),
  left: (time) => `あと${time}`,

  main: {
    you: 'あなた', somethingNew: '新しいものがあります',
    weekDone: (n, all) => `${all}日のうち${n}日できました。`,
    toWeek: (days) => `1週間まであと${days}日`,
    weekFull: '1週間ぜんぶできた！',
    forContest: (n) => `レベル ${n}（チャレンジ中）`,
    daily: '今日の1問', dailyFrom: (n) => `レベル ${n}のあとで`, dailyDone: (time) => `${time}でクリア`, dailyNew: '新しい問題です',
    contest: 'チャレンジ', contestIdle: '24時間', timeUp: '時間です！',
  },

  learn: {
    title: 'あそびかた', step: (n, all) => `ステップ ${n} / ${all}`,
    marked: (where) => `しるし：${where}`,
    allThere: 'これでぜんぶです。', onceMore: 'もう一回、すばやくタップ！',
    astray: () => 'まだだよ。点線のマスをつかってね。',
    another: 'ほかのマスでためしてね。',
    toGame: 'ゲームにもどる', toFirst: 'レベル 1をあそぶ', next: 'つぎへ',
    now: '今おぼえているルール', later: 'これからおぼえるルール',
  },

  board: {
    square: (row, column, land, state) => `${row}行${column}列、${land}、${state}`,
    at: (row, column) => `${row}行${column}列`,
    empty: '空き', crossed: 'バツ', markedOut: 'バツをつける場所', wrongPlace: 'ちがう場所',
    cross: 'バツをつける', clear: 'けす',
    back: 'もどしました', cleared: (where) => `けしました：${where}`, crossedAt: (where) => `バツをつけました：${where}`,
  },

  playing: {
    score: 'スコア', daily: '毎日', level: 'レベル', aHardOne: 'むずかしい問題', hardLevel: 'むずかしい',
    livesLeft: (n) => `のこり${n}。`, livesOf: (n, all) => `のこり ${n} / ${all}`,
    rules: 'ルール。', broken: (rules) => `まもれていないルール：${rules}。`, toDo: (lands) => `のこり：${lands}`, nothing: 'なし',
    notHere: 'ここじゃない', tooClose: '近すぎる！', rowTaken: '同じ行だよ！', columnTaken: '同じ列だよ！', tapUndo: '「もどす」をタップ', halfway: '半分できた！', nothingToUndo: 'もどすものがないよ', undosUsed: 'もう2回使ったよ',
    runOf: (n) => `${n}回つづけて正解`, runOver: 'つづけて正解は、またはじめから。', noRule: 'まだルールやぶりではないけど、これだとほかが入らなくなるよ。', larger: 'ルールを大きく', noMistakes: 'ミスなし', allCrossed: 'ぜんぶバツがついた', oneCrossed: 'ここはかんぺき',
    goOn: 'すすむ', keepGoing: 'つづける', sameBoard: '同じ盤面で', startAgain: 'やりなおす', emptyBoard: '空の盤面で',
    clears: '盤面がぜんぶ空になります。', clearIt: '空にする', keepPlaying: 'つづける',
  },

  helpers: {
    undo: 'もどす', undosLeft: (n) => `もどせるまちがい、あと${n}回。`, ruleOut: 'バツ3つ', placeOne: '1つ見る', from: (name, n) => `${name}、レベル ${n}から`,
    lessons: { ruleOut: '新登場！「バツ3つ」は、ちがうマス3つにバツをつけてくれるよ。ためしてみて。', placeOne: '新登場！「1つ見る」は、正しいマスを1つ教えてくれるよ。ためしてみて。', hint: '新登場！「ヒント」は、次の一手とその理由を教えてくれるよ。ためしてみて。' },
    clear: () => 'けす', cross: () => 'バツをつける',
    wrongCrosses: (n) => (n === 1 ? 'このバツは場所がちがうよ。' : `この${n}つのバツは場所がちがうよ。`),
  },

  finish: {
    dailyDone: '毎日の問題 クリア！', levelDone: (n) => `レベル ${n} クリア！`, next: '次のレベル',
    time: 'タイム', best: 'ベスト', daysIn: (month) => `${month}にクリア`, score: 'スコア', inARow: '連続正解', levels: '連続クリア',
    contestPoints: () => 'チャレンジポイント',
    soFar: (n) => `チャレンジ合計：${n}ポイント`, bestYet: 'これまでで一番！',
    timeUp: (n) => `時間です！チャレンジは${n}ポイントでおわりました。`,
    newOne: { face: '新しい顔！', frame: '新しいフレーム！', thing: '地図に新しいもの！' }, newOnes: '新しいもの！',
    bigger: { why: (n) => `ヒントもミスもなしで${n}レベル！`, ask: 'これからもっと大きくてむずかしい問題にしますか？設定でもどせます。', yes: 'はい、大きいのに', no: 'このまま次へ' },
    todayShort: '今日', yourDays: 'これまでの記録。短いほど速い。', times: (all) => `これまでのタイム。${all}`, first: 'はじめての記録です。次はこのタイムにちょうせんしよう。',
  },

  days: {
    title: '毎日の問題', sizes: (n) => `${n}×${n}`, levels: ['はじめて', 'かんたん', 'ふつう', 'むずかしい', 'とてもむずかしい'], same: 'みんな同じ問題です。', none: 'アップデートで毎日の問題がふえます。レベルはずっとつづきます。',
    todayAnd: (today, best) => `今日：${today}　ベスト：${best}`, fastest: (time) => `ベスト：${time}`, again: 'もう一回あそぶ',
    earlier: '前の月', later: '次の月', doneOf: (n, all) => `${all}日のうち${n}日クリア`, open: '前の日の問題もあそべます。',
    today: '今日', doneIn: (time) => `${time}でクリア`, notPlayed: 'まだ',
  },

  contest: {
    title: '24時間チャレンジ', play: (n) => `レベル ${n}をあそぶ`, how: '24時間で何ポイントとれる？', again: 'もう一回？', start: '24時間スタート',
    asleep: 'ねている間も時計はすすみます。新しいチャレンジはいつでも始められます。',
    best: 'この端末のベストスコア', who: 'この表にあるのは、この端末のプレイヤーと、あなたのこれまでのベストだけです。',
  },

  you: {
    title: 'あなた', players: 'プレイヤー', name: '名前', nameLabel: 'あなたの名前。なくてもだいじょうぶ',
    faces: '顔', frames: 'フレーム', things: '地図のもの', earned: 'ここにあるものは、あそんで手に入れるもの。ずっとあなたのものです。お金はかかりません。',
    newOne: { face: '新しい顔', frame: '新しいフレーム', thing: '地図のもの' }, isNew: '新しい',
    notYet: (name, todo, have, need) => `${name}、まだです。${todo}：${have} / ${need}`,
    fullWeek: '1週間ぜんぶできた！', nextWeek: '次にあそぶ日から、新しい1週間が始まります。', week: (n, all) => `${n} / ${all}日`,
    todayDone: '今日はできました。', playToday: '今日の分を1つクリアしよう。',
    moreForWeek: (n) => `あと${n}日で1週間。`,
    missed: '休んでも、しるしはなくなりません。',
    goals: {
      levels: (n) => `レベルを${n}回クリア`, weeks: (n) => `1週間を${n}回うめる`, dailies: (n) => `毎日の問題を${n}回`, contest: (n) => `1回のチャレンジで${n}ポイント`,
    },
  },

  players: {
    title: 'だれがあそぶ？', nameless: (n) => `プレイヤー${n}`, playing: 'プレイ中', playingNow: 'プレイ中', add: 'プレイヤーをふやす', own: 'レベルも設定も手に入れたものも、プレイヤーごとにべつべつです。この端末にだけ残ります。',
    fresh: '新しいプレイヤー', freshAbout: (name) => `レベル 1から始まります。${name}のゲームはそのまま残り、ここでいつでももどれます。`, addIt: 'ふやす',
    remove: (name) => `${name}をけす`, removeAsk: (name) => `${name}をけしますか？`, removeAbout: (name) => `${name}のレベルも手に入れたものも、ぜんぶなくなります。もとにはもどせません。`, removeIt: 'けす', removed: (name, next) => `${name}をけしました。いまは${next}がプレイ中です。`,
  },

  options: {
    music: '音楽', sound: '効果音', vibration: '振動', patterns: '色にもようをつける', patternsAbout: '色が見分けにくいときに。', noteAround: '自動でバツをつける', noteAroundAbout: '置けないマスにバツをつけます。',
    lessMovement: '動きをへらす', slowTaps: 'ゆっくりダブルタップ', slowTapsAbout: '2回目のタップを長く待ちます。', bigger: '大きい問題', biggerAbout: 'オフにするといつもの問題にもどります。とちゅうの問題はそのままです。',
    language: '言語', asPhone: 'この端末と同じ', grownUps: 'おうちの人へ',
    private: '広告なし、アカウントなし、データの収集なし。おとなの人がシェアしないかぎり、すべてこの端末の中に残ります。',
    over: 'はじめからやりなおす', overAsk: 'はじめからやりなおしますか？', overAbout: (name) => `${name}はレベル 1にもどります。${name}の毎日の記録もチャレンジも手に入れたものも、ぜんぶなくなります。もとにはもどせません。`,
  },

  sum: { wrong: 'おしい。もう1問どうぞ。', right: (label) => `正解です。「${label}」を押せます。`, ask: 'おとなの人が計算してください：', label: (a, b) => `${a}かける${b}` },

  keep: {
    title: 'ゲームをのこしておく',
    why: '全員のゲームを1つのファイルに保存します。端末がこわれたり、新しくしたりしたときは、そこでファイルを読みこんでください。',
    save: 'ファイルに保存', saveAbout: 'ファイルには、全員の名前とレベルと手に入れたものが入ります。あなたが選んだ場所にだけ置かれます。', saved: '保存した場合は、ファイルが思った場所にあるか、たしかめてください。',
    load: 'ファイルを読みこむ', wrongFile: 'このゲームのファイルではありません。何も変わっていません。', newerFile: 'もっと新しいバージョンのファイルです。ゲームをアップデートしてからためしてください。',
    loadAsk: 'このゲームを読みこみますか？', from: (date) => `${date}に保存。`, loadAbout: '今この端末にいる全員のゲームと入れかわります。もとにはもどせません。のこしたい場合は、先に保存してください。', loadIt: '読みこむ', loaded: '読みこみました。みんな、もとの場所にもどっています。',
    who: (name, level) => `${name}、レベル ${level}`,
  },

  share: {
    daily: 'この結果をシェア', dailyAbout: '端末のシェアメニューを、あなたのタイムつきで開きます。答えは出ません。', go: 'シェア',
    friend: '友だちに教える', friendAbout: '端末のシェアメニューを、ゲームのリンクつきで開きます。', copied: 'コピーしました。メッセージにはりつけられます。',
    feedback: '感想を送る', feedbackAbout: '書いたことはだれでも読めるので、名前は書かないでください。ブラウザで公開ページが開きます。書くには無料のGitHubアカウントが必要です。', open: 'ページを開く',
  },

  about: {
    title: 'このゲームについて', version: (v) => `バージョン ${v}`,
    private: 'このゲームで何をしたかは、いっさい収集しません。おとなの人がシェアしないかぎり、何もこの端末の外に出ません。広告もアカウントも、買うものもありません。',
    privacy: 'プライバシー', credits: 'クレジット', free: 'このゲームは自由に使えるオープンソースです。MITライセンスのもとで、だれでもコードを読み、コピーし、変えることができます。', code: 'コードを見る',
    licences: 'ライセンス', licencesAbout: 'このゲームは、たくさんの人の仕事に支えられています。そのライセンスです（英語）。',
  },
};
