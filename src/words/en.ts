/** Every sentence that is the same whatever the game looks like. What names the character, the lands or the lives belongs to the look, in `src/theme`. */
export const en = {
  // Buttons and names that turn up on more than one screen.
  /** Between two sentences, and between things in a list. */
  stop: '. ', comma: ', ',
  /** Something went wrong, and all is as it was. */
  failed: 'That didn’t work. Nothing has changed.',
  back: 'Back', home: 'Home', close: 'Close', cancel: 'Cancel', done: 'Done', settings: 'Settings', play: 'Play', hint: 'Hint', skip: 'Skip', now: 'now', today: 'Today', fresh: 'New', hard: 'Hard',
  level: (n: number | string) => `Level ${n}`,
  of: (n: number, all: number) => `${n} of ${all}`,
  points: (n: number) => `${n} ${n === 1 ? 'point' : 'points'}`,
  /** Under a large number. */
  pointsUnder: (n: number) => (n === 1 ? 'point' : 'points'),
  hours: (h: number, min: number) => (h ? `${h} h${min ? ` ${min} min` : ''}` : `${min} min`),
  left: (time: string) => `${time} left`,

  main: {
    you: 'You', somethingNew: 'something new',
    weekDone: (n: number, all: number) => `${n} of ${all} days done.`,
    toWeek: (days: number) => `${days} ${days === 1 ? 'day' : 'days'} to a full week`,
    weekFull: 'Your week is full!',
    forContest: (n: number) => `Level ${n}, for your contest`,
    daily: 'Daily', dailyFrom: (n: number) => `Opens after level ${n}`, dailyDone: (time: string) => `Done in ${time}`, dailyNew: 'A new one today',
    contest: 'Contest', contestIdle: '24 hours', timeUp: 'Time’s up!',
  },

  learn: {
    title: 'How to play', step: (n: number, all: number) => `Step ${n} of ${all}`,
    marked: (where: string) => `Marked: ${where}`,
    allThere: 'That is all there is to it.', onceMore: 'One more tap, quickly!',
    astray: (many: boolean) => (many ? 'Not there yet. Use the dashed squares.' : 'Not there yet. Use the dashed square.'),
    another: 'Try another square.',
    toGame: 'Back to the game', toFirst: 'Play level 1', next: 'Next step',
    now: 'learning now', later: 'A rule still to learn',
  },

  board: {
    /** One square, for a screen reader. */
    square: (row: number, column: number, land: string, state: string) => `Row ${row}, column ${column}, ${land}, ${state}`,
    at: (row: number, column: number) => `row ${row}, column ${column}`,
    empty: 'empty', crossed: 'crossed out', markedOut: 'marked to cross out', wrongPlace: 'in the wrong place',
    cross: 'Cross out', clear: 'Clear',
    back: 'Taken back', cleared: (where: string) => `Cleared ${where}`, crossedAt: (where: string) => `Crossed out ${where}`,
  },

  playing: {
    score: 'Score', daily: 'Daily', level: 'Level', aHardOne: 'a hard one', hardLevel: 'Hard level',
    livesLeft: (n: number) => `Lives left: ${n}.`, livesOf: (n: number, all: number) => `${n} of ${all} lives left`,
    rules: 'The rules.', broken: (rules: string) => `Broken now: ${rules}.`, toDo: (lands: string) => `Still to do: ${lands}`, nothing: 'none',
    notHere: 'Not here', tooClose: 'Too close!', rowTaken: 'Row taken!', columnTaken: 'Column taken!', tapUndo: 'Tap Undo', halfway: 'Halfway!', nothingToUndo: 'Nothing to undo', undosUsed: 'Both used on this board',
    runOf: (n: number) => `${n} right in a row`, runOver: 'Your run starts again.', noRule: 'No rule is broken yet, but then the others won’t fit.', larger: 'Larger rules', noMistakes: 'no mistakes', allCrossed: 'All crossed out', oneCrossed: 'This one is done',
    goOn: 'Go on', keepGoing: 'Keep going', sameBoard: 'Same board', startAgain: 'Start again', emptyBoard: 'Empty board',
    clears: 'This clears the whole board.', clearIt: 'Yes, clear it', keepPlaying: 'Keep playing',
  },

  helpers: {
    undo: 'Undo', undosLeft: (n: number) => `Mistakes you can still take back: ${n}.`, ruleOut: 'Cross 3', placeOne: 'Find one', from: (name: string, n: number) => `${name}, from level ${n}`,
    lessons: { ruleOut: 'New! Cross 3 crosses out three wrong squares for you. Try it.', placeOne: 'New! Find one shows you one right square. Try it.', hint: 'New! Hint shows the next step and says why. Try it.' },
    /** On the button under a hint. */
    clear: (n: number) => (n === 1 ? 'Clear it' : 'Clear them'), cross: (n: number) => (n === 1 ? 'Cross it out' : 'Cross them out'),
    wrongCrosses: (n: number) => (n === 1 ? 'This cross is in the wrong place.' : `These ${n} crosses are in the wrong places.`),
  },

  finish: {
    dailyDone: 'Daily done!', levelDone: (n: number) => `Level ${n} done!`, next: 'Next level',
    time: 'your time', best: 'your best', daysIn: (month: string) => `days in ${month}`, score: 'score', inARow: 'right in a row', levels: 'levels in a row',
    contestPoints: (n: number) => (n === 1 ? 'contest point' : 'contest points'),
    soFar: (n: number) => `Contest so far: ${n} ${n === 1 ? 'point' : 'points'}`, bestYet: 'Your best contest yet!',
    timeUp: (n: number) => `Time’s up! Your contest ended with ${n} ${n === 1 ? 'point' : 'points'}.`,
    newOne: { face: 'A new face!', frame: 'A new frame!', thing: 'New on your map!' }, newOnes: 'New things!',
    bigger: { why: (n: number) => `${n} levels with no help and no mistakes!`, ask: 'Want bigger, trickier boards from now on? You can change back in Settings.', yes: 'Yes, bigger ones', no: 'Next level, same size' },
    /** Under a narrow bar. */ todayShort: 'Today', yourDays: 'Your days. Shorter is faster.', times: (all: string) => `Your times. ${all}`, first: 'Your first one. The next will have a time to beat.',
  },

  days: {
    title: 'Daily boards', sizes: (n: number) => `${n} by ${n}`, levels: ['starter', 'easy', 'medium', 'tricky', 'fierce'], same: 'Everyone gets the same one.', none: 'An update has more daily boards. Levels never run out.',
    todayAnd: (today: string, best: string) => `Today: ${today}. Your fastest: ${best}`, fastest: (time: string) => `Your fastest ever: ${time}`, again: 'Play it again',
    earlier: 'Earlier month', later: 'Later month', doneOf: (n: number, all: number) => `${n} of ${all} days done`, open: 'Past days stay open.',
    today: 'today', doneIn: (time: string) => `done in ${time}`, notPlayed: 'not played',
  },

  contest: {
    title: '24-hour contest', play: (n: number) => `Play level ${n}`, how: 'How many points in 24 hours?', again: 'Another go?', start: 'Start my 24 hours',
    asleep: 'The clock keeps running while you sleep. You can start a new contest any time.',
    best: 'Best scores on this device', who: 'This table holds the players on this device and your own best earlier contests. Nobody else is in it.',
  },

  you: {
    title: 'You', players: 'Players', name: 'A name, if you like', nameLabel: 'Your name, if you like',
    faces: 'Faces', frames: 'Frames', things: 'On your map', earned: 'Everything here is earned by playing, and it stays yours. Nothing is for sale.',
    newOne: { face: 'A new face', frame: 'A new frame', thing: 'For your map' }, isNew: 'new',
    notYet: (name: string, todo: string, have: number, need: number) => `${name}, not yet. ${todo}: ${have} of ${need}`,
    fullWeek: 'A full week!', nextWeek: 'The next one starts on the next day you play.', week: (n: number, all: number) => `${n} of ${all} days`,
    todayDone: 'Today is done.', playToday: 'Finish any board today.',
    moreForWeek: (n: number) => (n === 1 ? 'One more day to fill the week.' : `${n} more days to fill the week.`),
    missed: 'Miss a day? You keep your ticks.',
    goals: {
      levels: (n: number) => `Win ${n} levels`, weeks: (n: number) => (n === 1 ? 'Fill your week once' : `Fill your week ${n} times`), dailies: (n: number) => `Do ${n} daily boards`, contest: (n: number) => `Get ${n} points in one contest`,
    },
  },

  players: {
    title: 'Who’s playing?', nameless: (n: string) => `Player ${n}`, playing: 'Playing', playingNow: 'playing now', add: 'Add a player', own: 'Each player has their own levels, settings and things. They stay on this device.',
    fresh: 'A new player', freshAbout: (name: string) => `They start at level 1. ${name}’s game stays safe, and you can change back here.`, addIt: 'Add',
    remove: (name: string) => `Delete ${name}`, removeAsk: (name: string) => `Delete ${name}?`, removeAbout: (name: string) => `All of ${name}’s levels and things will be gone for good.`, removeIt: 'Delete', removed: (name: string, next: string) => `${name} is deleted. ${next} is playing now.`,
  },

  options: {
    music: 'Music', sound: 'Sound effects', vibration: 'Vibration', patterns: 'Patterns on colours', patternsAbout: 'Helps when colours look alike.', noteAround: 'Cross out for me', noteAroundAbout: 'Fills in the blocked squares.',
    lessMovement: 'Less movement', slowTaps: 'Slower double taps', slowTapsAbout: 'More time for the second tap.', bigger: 'Bigger boards', biggerAbout: 'Switch off for the usual ones. A board you have begun stays as it is.',
    language: 'Language', asPhone: 'Same as this device', grownUps: 'For grown-ups',
    private: 'No ads, no accounts, nothing collected. Everything stays on this device unless a grown-up shares it.',
    over: 'Start over', overAsk: 'Start over?', overAbout: (name: string) => `This puts ${name} back to level 1. All of ${name}’s daily results, contests and things will be gone for good.`,
  },

  sum: { wrong: 'Not quite. Here is another one.', right: (label: string) => `Right. You can now press ${label}.`, ask: 'A sum for a grown-up:', label: (a: number, b: number) => `${a} times ${b}` },

  keep: {
    title: 'Keep the game safe',
    why: 'Save every player’s game to a file. If this device breaks or you get a new one, load the file there.',
    save: 'Save to a file', saveAbout: 'The file holds each player’s name, levels and things. It goes only where you put it.', saved: 'If you saved it, check that the file is where you wanted it.',
    load: 'Load a file', wrongFile: 'That isn’t a file from this game. Nothing has changed.', newerFile: 'That file is from a newer version of this game. Update the game, then try again.',
    loadAsk: 'Load this game?', from: (date: string) => `Saved on ${date}.`, loadAbout: 'It takes the place of every player on this device now. That can’t be undone. Save them first if you want to keep them.', loadIt: 'Load it', loaded: 'Loaded. Everyone is back where they were.',
    who: (name: string, level: number) => `${name}, level ${level}`,
  },

  share: {
    daily: 'Share this result', dailyAbout: 'This opens your device’s share menu with your time. It never gives away the answer.', go: 'Share',
    friend: 'Tell a friend', friendAbout: 'This opens your device’s share menu with a link to the game.', copied: 'Copied. You can paste it into a message.',
    feedback: 'Send feedback', feedbackAbout: 'Please leave out names, because anyone can read what you write there. This opens a public page in the browser, and writing on it takes a free GitHub account.', open: 'Open the page',
  },

  about: {
    title: 'About', version: (v: string) => `Version ${v}`,
    private: 'Nothing you do in this game is collected, and nothing leaves this device unless a grown-up shares it. There are no ads, no accounts and nothing to buy.',
    privacy: 'Privacy', credits: 'Credits', free: 'This game is free and open. Anyone may read, copy and change its code, under the MIT licence.', code: 'See the code',
    licences: 'Licences', licencesAbout: 'This game stands on the work of many others. These are their licences.',
  },
};

type Said<T> = T extends (...input: infer I) => string ? (...input: I) => string : T extends string ? string : T extends readonly string[] ? readonly string[] : { readonly [K in keyof T]: Said<T[K]> };
/** What every language has to say. A missing sentence is a type error. */
export type Sentences = Said<typeof en>;
