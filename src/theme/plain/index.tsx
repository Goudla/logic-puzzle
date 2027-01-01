import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { alone } from '../scene';
import { pattern, squares } from '../squares';
import { english } from '../english';
import type { Look, Mood, Theme } from '../types';
import note from './sounds/note.wav';
import clear from './sounds/clear.wav';
import undo from './sounds/undo.wav';
import right from './sounds/right.wav';
import wrong from './sounds/wrong.wav';
import outOfLives from './sounds/outOfLives.wav';
import won from './sounds/won.wav';

const INK = '#1f2430';
const mouths: Record<Mood, string> = { calm: 'M36 64H64', happy: 'M32 58Q50 80 68 58', wrong: 'M34 70Q50 54 66 70', sad: 'M36 70Q50 60 64 70', asleep: 'M42 66H58', gather: 'M32 62H68', rising: 'M36 60Q50 68 64 60', top: 'M32 58Q50 80 68 58', falling: 'M36 60Q50 68 64 60', landed: 'M32 58Q50 80 68 58' };

/** A counter with a face: as little as a theme can get away with. */
function Counter({ mood, size }: { mood: Mood; size: number }) {
  const eyes = mood === 'asleep' ? 'M28 44H40M60 44H72' : null;
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Circle cx={50} cy={50} r={42} fill={mood === 'wrong' ? '#e8a598' : '#ffffff'} stroke={INK} strokeWidth={7} />
      {eyes ? <Path d={eyes} stroke={INK} strokeWidth={7} strokeLinecap="round" /> : <><Circle cx={35} cy={42} r={6} fill={INK} /><Circle cx={65} cy={42} r={6} fill={INK} /></>}
      <Path d={mouths[mood]} stroke={INK} strokeWidth={7} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

/** As few prizes as a theme can have. The rest are simply not offered. */
const prizes: Theme['prizes'] = {
  faces: (['calm', 'happy', 'wrong', 'asleep'] as const).map((mood) => ({ id: mood, Draw: ({ size }) => <Counter mood={mood} size={size} /> })),
  frames: [INK, '#22509c', '#a8321f'].map((ink) => ({ id: ink, Draw: ({ size }) => <Svg width={size} height={size} viewBox="0 0 100 100" aria-hidden><Circle cx={50} cy={50} r={46} fill="none" stroke={ink} strokeWidth={7} /></Svg> })),
  things: [],
};

const fills = [['blue', '#a9c8ea'], ['yellow', '#f3dd8c'], ['green', '#b4d8a8'], ['pink', '#f0b9c4'], ['grey', '#cbcfd6'], ['orange', '#f3bd8b'], ['purple', '#c9b8e6'], ['teal', '#9fd6d0'], ['brown', '#d3bba4'], ['white', '#f4f1ea']] as const;
const patterns = ['dots', 'slant', 'plain', 'plus', 'bars', 'rings', 'back', 'waves', 'squares', 'chevrons'] as const;

const regions = fills.map(([name, fill], i) => ({ name, fill, ink: INK, pattern: patterns[i] }));
const board = { corner: 6, gap: 2, round: 0.08, framed: true, dim: [INK, 0.55] as const };

const Pattern = pattern(regions);
const Tick = ({ size }: { size: number }) => <Svg width={size} height={size} viewBox="0 0 24 24"><Path d="M5 13L10 18L19 7" stroke={INK} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" fill="none" /></Svg>;

export const plain: Look = {
  id: 'plain',
  words: {
    en: english({ piece: 'counter', pieces: 'counters', region: 'area', lands: 'areas', life: 'life', lives: 'lives', regions: regions.map((r) => r.name) }, {
      app: 'Counters',
      title: 'Counters',
      credits: [],
      wrong: 'Not there.',
      outOfLives: { title: 'No lives left', body: 'Three new ones are free.', contest: 'Three new ones are free. Either way, your contest ring gets smaller.' },
      contest: {
        grows: (n, most) => `Each win makes your ring grow, up to ${most} times, and each size adds ${n} points to a win.`, shrinks: 'Run out or start again, and it gets smaller.', growsSpoken: (most) => `A ring that grows with each win, up to ${most} times`,
        next: (n) => (n ? `Next win: your ring adds ${n} points.` : 'Win a level to make your ring grow.'), nextSpoken: (n, most) => `Your ring is at ${n} of ${most}.`,
        price: 'And your contest ring gets smaller.', earned: (left, grown, n) => `${left} ${left === 1 ? 'life' : 'lives'} kept and a ring of ${grown}: ${n} contest points.`,
      },
      week: { to: (n) => `${n} ${n === 1 ? 'day' : 'days'} to the star`, got: 'You got to the star!', more: (n) => `${n} more to go, and this is yours.`, found: 'You got to the star!' },
      praise: ['Neat!', 'Tidy!', 'Very tidy!', 'Sparkling!', 'Spotless!', 'Flawless!'],
      snug: 'All set!',
      lastLife: { title: 'Last life!', body: 'Take your time.' },
      tidy: { one: 'Neat!', all: 'All clear!' },
      party: 'What a run!',
      hard: { title: 'Hard one', body: 'Take your time' },
      won: { again: ['Solved, second go'], hard: ['Solved a hard one'], alone: ['Solved alone'], clean: ['Solved'], slipped: ['Solved'] },
      prizes: { faces: ['calm', 'glad', 'startled', 'asleep'], frames: ['black ring', 'blue ring', 'red ring'], things: [] },
      share: { daily: (date, time) => `I solved the ${date} board in ${time}.`, friend: 'A logic puzzle with no ads and nothing to buy.' },
    }),
  },
  colours: { page: '#ffffff', card: '#f1f2f5', ink: INK, quiet: '#5a6170', line: '#c5c9d2', stage: '#ffffff', onStage: INK, table: '#ffffff', onTable: INK, tray: INK, cross: '#ffffff', crossEdge: INK, life: '#a8321f', action: '#22509c', onAction: '#ffffff', key: '#f1f2f5', point: '#22509c', wrong: '#a8321f' },
  regions,
  board,
  Ground: squares(regions, board),
  mark: { Draw: ({ region, size, step }) => (step === 'found' ? <Tick size={size} /> : <Pattern region={region} size={size} />) },
  Growing: ({ size, at, most }) => <Svg width={size} height={size} viewBox="0 0 100 100" aria-hidden><Circle cx={50} cy={50} r={44} fill="none" stroke={INK} strokeWidth={3} strokeDasharray="4 6" /><Circle cx={50} cy={50} r={10 + (32 * at) / most} fill="#f3bd8b" stroke={INK} strokeWidth={5} /></Svg>,
  Place: ({ size, found }) => <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden><Path d="M12 2L15 9L22 9.6L16.6 14.4L18.4 21.6L12 17.6L5.6 21.6L7.4 14.4L2 9.6L9 9Z" fill={found ? '#f3dd8c' : '#ffffff'} stroke={INK} strokeWidth={2} strokeLinejoin="round" /></Svg>,
  Scrap: ({ region, size }) => <View style={{ width: size * 0.7, height: size * 0.7, backgroundColor: regions[region].fill, borderWidth: 1, borderColor: INK }} />,
  Scene: alone(Counter),
  shape: { edge: 0, lift: 0 },
  life: 'M12 20C5 15 3 11.5 3 8.5A4.5 4.5 0 0 1 12 7A4.5 4.5 0 0 1 21 8.5C21 11.5 19 15 12 20Z',
  type: { title: { fontWeight: '800' }, body: { fontWeight: '400' }, number: { fontWeight: '700' }, name: { fontWeight: '800' } },
  Piece: Counter,
  Hero: Counter,
  sounds: { note, clear, undo, right, wrong, outOfLives, won },
  prizes,
  voice: {},
  tune: [note],
  music: [],
  fonts: {},
  pictures: [],
  statusBar: 'dark',
};
