import type { Sentences } from './en';

/** Not yet checked by a native speaker. */
export const ko: Sentences = {
  stop: '. ', comma: ', ',
  failed: '잘 안 됐어요. 바뀐 것은 없어요.',
  back: '뒤로', home: '홈', close: '닫기', cancel: '취소', done: '완료', settings: '설정', play: '시작', hint: '힌트', skip: '건너뛰기', now: '지금', today: '오늘', fresh: '새것', hard: '어려움',
  level: (n) => `레벨 ${n}`,
  of: (n, all) => `${n} / ${all}`,
  points: (n) => `${n}점`,
  pointsUnder: () => '점',
  hours: (h, min) => (h ? `${h}시간${min ? ` ${min}분` : ''}` : `${min}분`),
  left: (time) => `${time} 남음`,

  main: {
    you: '나', somethingNew: '새로운 것이 있어요',
    weekDone: (n, all) => `${all}일 중 ${n}일 했어요.`,
    toWeek: (days) => `한 주 완성까지 ${days}일`,
    weekFull: '한 주를 다 채웠어요!',
    forContest: (n) => `레벨 ${n}, 도전 중`,
    daily: '매일 퍼즐', dailyFrom: (n) => `레벨 ${n} 다음에 열려요`, dailyDone: (time) => `${time}에 완료`, dailyNew: '새 퍼즐이 있어요',
    contest: '도전', contestIdle: '24시간', timeUp: '시간 끝!',
  },

  learn: {
    title: '게임 방법', step: (n, all) => `${all}단계 중 ${n}단계`,
    marked: (where) => `표시된 곳: ${where}`,
    allThere: '이게 전부예요.', onceMore: '한 번 더, 빠르게 톡!',
    astray: () => '아직이에요. 점선 칸을 써 보세요.',
    another: '다른 칸을 골라 보세요.',
    toGame: '게임으로 돌아가기', toFirst: '레벨 1 시작', next: '다음 단계',
    now: '지금 배우는 규칙', later: '앞으로 배울 규칙',
  },

  board: {
    square: (row, column, land, state) => `가로 ${row}번 줄, 세로 ${column}번 줄, ${land}, ${state}`,
    at: (row, column) => `가로 ${row}번 줄, 세로 ${column}번 줄`,
    empty: '빈칸', crossed: '엑스 표시', markedOut: '엑스 표시할 칸', wrongPlace: '잘못된 자리',
    cross: '엑스 표시하기', clear: '지우기',
    back: '되돌렸어요', cleared: (where) => `지웠어요: ${where}`, crossedAt: (where) => `엑스 표시했어요: ${where}`,
  },

  playing: {
    score: '점수', daily: '매일', level: '레벨', aHardOne: '어려운 퍼즐', hardLevel: '어려운 레벨',
    livesLeft: (n) => `${n}개 남았어요.`, livesOf: (n, all) => `${all}개 중 ${n}개 남음`,
    rules: '규칙.', broken: (rules) => `지금 어긴 규칙: ${rules}.`, toDo: (lands) => `남은 곳: ${lands}`, nothing: '없음',
    notHere: '여기는 아니에요', tooClose: '너무 붙음!', rowTaken: '가로 겹침!', columnTaken: '세로 겹침!', tapUndo: '되돌리기 누르기', halfway: '절반 왔어요!', nothingToUndo: '되돌릴 게 없어요', undosUsed: '두 번 다 썼어요',
    runOf: (n) => `${n}번 연속 정답`, runOver: '연속 정답은 처음부터 다시 시작해요.', noRule: '아직 규칙은 어기지 않았지만, 이러면 나머지가 들어갈 자리가 없어요.', larger: '규칙 크게 보기', noMistakes: '실수 없이', allCrossed: '모두 표시했어요', oneCrossed: '여기는 다 됐어요',
    goOn: '계속', keepGoing: '계속하기', sameBoard: '이 판 그대로', startAgain: '다시 하기', emptyBoard: '빈 판에서',
    clears: '판이 모두 비워져요.', clearIt: '네, 비울게요', keepPlaying: '계속하기',
  },

  helpers: {
    undo: '되돌리기', undosLeft: (n) => `되돌릴 수 있는 실수: ${n}번.`, ruleOut: '엑스 3개', placeOne: '하나 찾기', from: (name, n) => `${name}, 레벨 ${n}부터`,
    lessons: { ruleOut: '새로 생겼어요! ‘엑스 3개’는 틀린 칸 세 개에 엑스를 표시해 줘요. 써 보세요.', placeOne: '새로 생겼어요! ‘하나 찾기’는 맞는 칸 하나를 알려 줘요. 써 보세요.', hint: '새로 생겼어요! ‘힌트’는 다음 단계와 그 이유를 알려 줘요. 써 보세요.' },
    clear: () => '지우기', cross: () => '엑스 표시하기',
    wrongCrosses: (n) => (n === 1 ? '이 엑스는 잘못된 자리에 있어요.' : `이 엑스 ${n}개는 잘못된 자리에 있어요.`),
  },

  finish: {
    dailyDone: '매일 퍼즐 완료!', levelDone: (n) => `레벨 ${n} 완료!`, next: '다음 레벨',
    time: '내 시간', best: '최고 기록', daysIn: (month) => `${month}에 한 날`, score: '점수', inARow: '연속 정답', levels: '연속 레벨',
    contestPoints: () => '도전 점수',
    soFar: (n) => `도전 합계: ${n}점`, bestYet: '지금까지 최고의 도전!',
    timeUp: (n) => `시간 끝! 도전이 ${n}점으로 끝났어요.`,
    newOne: { face: '새 얼굴!', frame: '새 테두리!', thing: '지도에 새것!' }, newOnes: '새로운 것들!',
    bigger: { why: (n) => `도움도 실수도 없이 레벨 ${n}개!`, ask: '이제부터 더 크고 어려운 판으로 할까요? 설정에서 되돌릴 수 있어요.', yes: '네, 더 큰 판으로', no: '이대로 다음 레벨' },
    todayShort: '오늘', yourDays: '나의 기록. 짧을수록 빨라요.', times: (all) => `나의 시간. ${all}`, first: '첫 기록이에요. 다음에는 이 시간을 깨 보세요.',
  },

  days: {
    title: '매일 퍼즐', sizes: (n) => `${n}×${n}`, levels: ['첫걸음', '쉬움', '보통', '까다로움', '아주 어려움'], same: '모두 같은 퍼즐이에요.', none: '업데이트하면 매일 퍼즐이 더 생겨요. 레벨은 끝이 없어요.',
    todayAnd: (today, best) => `오늘: ${today}. 최고 기록: ${best}`, fastest: (time) => `최고 기록: ${time}`, again: '다시 하기',
    earlier: '이전 달', later: '다음 달', doneOf: (n, all) => `${all}일 중 ${n}일 완료`, open: '지난 날의 퍼즐도 할 수 있어요.',
    today: '오늘', doneIn: (time) => `${time}에 완료`, notPlayed: '아직 안 함',
  },

  contest: {
    title: '24시간 도전', play: (n) => `레벨 ${n} 시작`, how: '24시간 동안 몇 점을 얻을까요?', again: '한 번 더?', start: '24시간 시작하기',
    asleep: '자는 동안에도 시간은 가요. 새 도전은 언제든지 시작할 수 있어요.',
    best: '이 기기의 최고 점수', who: '이 표에는 이 기기의 플레이어와 내 예전 최고 기록만 있어요. 다른 사람은 없어요.',
  },

  you: {
    title: '나', players: '플레이어', name: '이름 (없어도 돼요)', nameLabel: '내 이름. 없어도 돼요',
    faces: '얼굴', frames: '테두리', things: '내 지도', earned: '여기 있는 것은 모두 게임을 해서 얻고, 계속 내 것이에요. 파는 것은 없어요.',
    newOne: { face: '새 얼굴', frame: '새 테두리', thing: '지도에 놓을 것' }, isNew: '새것',
    notYet: (name, todo, have, need) => `${name}, 아직이에요. ${todo}: ${have} / ${need}`,
    fullWeek: '한 주 완성!', nextWeek: '다음에 게임하는 날 새로운 한 주가 시작돼요.', week: (n, all) => `${all}일 중 ${n}일`,
    todayDone: '오늘은 했어요.', playToday: '오늘 퍼즐 하나를 끝내 보세요.',
    moreForWeek: (n) => `한 주 완성까지 ${n}일 남았어요.`,
    missed: '하루 쉬어도 표시는 그대로예요.',
    goals: {
      levels: (n) => `레벨 ${n}개 깨기`, weeks: (n) => `한 주를 ${n}번 채우기`, dailies: (n) => `매일 퍼즐 ${n}개 하기`, contest: (n) => `도전 한 번에 ${n}점 얻기`,
    },
  },

  players: {
    title: '누가 하나요?', nameless: (n) => `플레이어 ${n}`, playing: '하는 중', playingNow: '지금 하는 중', add: '플레이어 추가', own: '레벨, 설정, 얻은 것은 플레이어마다 따로예요. 이 기기에만 남아요.',
    fresh: '새 플레이어', freshAbout: (name) => `레벨 1부터 시작해요. ${name}의 게임은 그대로 남고, 여기서 다시 바꿀 수 있어요.`, addIt: '추가',
    remove: (name) => `${name} 삭제`, removeAsk: (name) => `${name} 플레이어를 삭제할까요?`, removeAbout: (name) => `${name}의 레벨과 얻은 것이 모두 영원히 사라져요.`, removeIt: '삭제', removed: (name, next) => `${name} 플레이어를 삭제했어요. 지금은 ${next} 차례예요.`,
  },

  options: {
    music: '음악', sound: '효과음', vibration: '진동', patterns: '색에 무늬 넣기', patternsAbout: '색이 비슷해 보일 때 도움이 돼요.', noteAround: '자동으로 엑스 표시', noteAroundAbout: '막힌 칸에 엑스를 표시해요.',
    lessMovement: '움직임 줄이기', slowTaps: '느린 두 번 누르기', slowTapsAbout: '두 번째로 누를 시간을 더 줘요.', bigger: '더 큰 판', biggerAbout: '끄면 원래 판으로 돌아가요. 하던 판은 그대로예요.',
    language: '언어', asPhone: '이 기기와 같게', grownUps: '어른을 위한 메뉴',
    private: '광고도, 계정도, 정보 수집도 없어요. 어른이 공유하지 않으면 모든 것은 이 기기에만 남아요.',
    over: '처음부터 다시', overAsk: '처음부터 다시 할까요?', overAbout: (name) => `${name}의 게임이 레벨 1로 돌아가요. ${name}의 매일 기록과 도전, 얻은 것이 모두 영원히 사라져요.`,
  },

  sum: { wrong: '아쉬워요. 다른 문제를 풀어 보세요.', right: (label) => `맞았어요. 이제 ‘${label}’을(를) 누를 수 있어요.`, ask: '어른이 풀어 주세요:', label: (a, b) => `${a} 곱하기 ${b}` },

  keep: {
    title: '게임 보관하기',
    why: '모든 플레이어의 게임을 파일에 저장해요. 이 기기가 고장 나거나 새 기기가 생기면 거기에서 파일을 불러오세요.',
    save: '파일로 저장', saveAbout: '파일에는 플레이어의 이름, 레벨, 얻은 것이 들어 있어요. 직접 고른 곳에만 저장돼요.', saved: '저장했다면 파일이 원하는 곳에 있는지 확인해 주세요.',
    load: '파일 불러오기', wrongFile: '이 게임의 파일이 아니에요. 바뀐 것은 없어요.', newerFile: '더 새로운 버전의 파일이에요. 게임을 업데이트한 뒤 다시 해 보세요.',
    loadAsk: '이 게임을 불러올까요?', from: (date) => `${date}에 저장했어요.`, loadAbout: '지금 이 기기에 있는 모든 플레이어가 파일 속 게임으로 바뀌어요. 되돌릴 수 없어요. 남기고 싶다면 먼저 저장하세요.', loadIt: '불러오기', loaded: '불러왔어요. 모두 원래대로 돌아왔어요.',
    who: (name, level) => `${name}, 레벨 ${level}`,
  },

  share: {
    daily: '이 결과 공유하기', dailyAbout: '기기의 공유 메뉴를 내 시간과 함께 열어요. 정답은 절대 보이지 않아요.', go: '공유',
    friend: '친구에게 알리기', friendAbout: '기기의 공유 메뉴를 게임 링크와 함께 열어요.', copied: '복사했어요. 메시지에 붙여 넣을 수 있어요.',
    feedback: '의견 보내기', feedbackAbout: '누구나 읽을 수 있으니 이름은 쓰지 말아 주세요. 브라우저에서 공개 페이지가 열려요. 글을 쓰려면 무료 GitHub 계정이 필요해요.', open: '페이지 열기',
  },

  about: {
    title: '게임 정보', version: (v) => `버전 ${v}`,
    private: '이 게임에서 하는 일은 아무것도 수집하지 않고, 어른이 공유하지 않으면 아무것도 이 기기 밖으로 나가지 않아요. 광고도, 계정도, 살 것도 없어요.',
    privacy: '개인정보', credits: '제작 정보', free: '이 게임은 자유로운 오픈 소스예요. MIT 라이선스에 따라 누구나 코드를 읽고, 복사하고, 바꿀 수 있어요.', code: '코드 보기',
    licences: '라이선스', licencesAbout: '이 게임은 많은 사람들의 작업 위에 만들어졌어요. 그 라이선스들이에요 (영어).',
  },
};
