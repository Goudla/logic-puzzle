import { english } from '../../english';
import { name } from './name';

export const en = (regions: readonly string[]) => english({ piece: 'dragon', pieces: 'dragons', region: 'land', lands: 'lands', life: 'flame', lives: 'flames', regions }, {
  ...name,
  credits: ['The pictures were drawn with an AI drawing tool. The music and sounds were made for this game.', 'Letters: Londrina Solid and Atkinson Hyperlegible Next, under the SIL Open Font License.'],
  wrong: 'No dragon there.',
  outOfLives: { title: 'No flames left', body: 'Three new ones are free, whichever you pick.', contest: 'Three new ones are free. Either way, a log burns off your contest campfire.' },
  contest: {
    grows: (n, most) => `Each win puts a log on your campfire, up to ${most}, and each log adds ${n} points to a win.`, shrinks: 'Run out or start again, and a log burns away.', growsSpoken: (most) => `A campfire that grows with each win, up to ${most} logs`,
    next: (n) => (n ? `Next win: your campfire adds ${n} points.` : 'Win a level to put the first log on.'), nextSpoken: (n, most) => `${n} of ${most} logs on your campfire.`,
    price: 'And a log burns off your contest campfire.', earned: (left, grown, n) => `${left} ${left === 1 ? 'flame' : 'flames'} kept and ${grown} ${grown === 1 ? 'log' : 'logs'} on the fire: ${n} contest ${n === 1 ? 'point' : 'points'}.`,
  },
  week: { to: (n) => `${n} ${n === 1 ? 'day' : 'days'} to the treasure`, got: 'Treasure found!', more: (n) => (n === 1 ? 'One more day, and you find this in the cave.' : `${n} more days, and you find this in the cave.`), found: 'You found it in the cave!' },
  praise: ['Toasty!', 'Crackling!', 'Sizzling!', 'Roarsome!', 'On fire!', 'Volcanic!'], snug: 'Snug!',
  lastLife: { title: 'Last flame!', body: 'Take your time.' },
  tidy: { one: 'Well crossed!', all: 'All clear!' },
  party: 'Blazing!',
  hard: { title: 'Hard map!', body: 'Take your time' },
  won: {
    again: ['Never gave up', 'Back and better'],
    hard: ['Even the hard ones', 'That was a tough one'],
    alone: ['Not one squabble', 'Room for everyone'],
    clean: ['A place for each', 'All settled in'],
    slipped: ['Peace at last', 'Home at last'],
  },
  prizes: {
    faces: ['ready', 'merry', 'surprised', 'curious', 'sleepy', 'dreaming', 'glum', 'proud', 'roaring', 'shy'],
    frames: ['plain ring', 'waves', 'rope', 'leaves', 'stones', 'night sky', 'flames', 'sun'],
    things: ['tent', 'treasure chest', 'lighthouse', 'campfire', 'whale', 'stone tower', 'hot-air balloon', 'friend'],
  },
  share: {
    daily: (date, time, flawless) => `I found room for every dragon on the ${date} map in ${time}${flawless ? ', with no help and no mistakes' : ''}.`,
    friend: 'Dragons Need Room is a puzzle game with no ads and nothing to buy. Every dragon needs its own row, column and land.',
  },
});
