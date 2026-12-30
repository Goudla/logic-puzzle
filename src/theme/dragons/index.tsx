import { AtkinsonHyperlegibleNext_500Medium } from '@expo-google-fonts/atkinson-hyperlegible-next/500Medium';
import { AtkinsonHyperlegibleNext_700Bold } from '@expo-google-fonts/atkinson-hyperlegible-next/700Bold';
import { BagelFatOne_400Regular } from '@expo-google-fonts/bagel-fat-one/400Regular';
import Svg, { Circle, Path } from 'react-native-svg';
import { plain } from '../plain';
import type { Mood, Theme } from '../types';

const INK = '#22193d';

/** A stand-in until the dragon is chosen. It only has to take up the right room and show the mood. */
function StandIn({ mood, size }: { mood: Mood; size: number }) {
  const mouth: Record<Mood, string> = { calm: 'M42 66Q50 72 58 66', happy: 'M34 60Q50 86 66 60Z', wrong: 'M40 72Q50 60 60 72', sad: 'M40 72Q50 64 60 72', asleep: 'M45 68H55' };
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Circle cx={50} cy={51} r={44} fill="#ffffff" />
      <Circle cx={50} cy={51} r={39} fill={mood === 'wrong' ? '#c9bfe6' : '#7c5ce0'} />
      {mood === 'asleep'
        ? <Path d="M24 50Q31 57 38 50M62 50Q69 57 76 50" stroke={INK} strokeWidth={5} strokeLinecap="round" fill="none" />
        : [31, 69].map((x) => <Circle key={x} cx={x} cy={48} r={10} fill="#ffffff" stroke={INK} strokeWidth={0} />)}
      {mood !== 'asleep' && [32, 68].map((x) => <Circle key={x} cx={x} cy={mood === 'happy' ? 46 : 50} r={6} fill={INK} />)}
      <Path d={mouth[mood]} stroke={INK} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" fill={mood === 'happy' ? INK : 'none'} />
    </Svg>
  );
}

const TITLE = { fontFamily: 'BagelFatOne_400Regular' };

export const dragons: Theme = {
  id: 'dragons',
  words: {
    app: 'Dragons Need Room',
    tagline: 'One in every row, column and colour. None touching.',
    piece: { one: 'dragon', many: 'dragons', One: 'Dragon' },
    region: { one: 'patch', many: 'patches' },
    wrong: 'No dragon there',
    life: 'flame',
    outOfLives: { title: 'Out of puff', body: 'Three new flames are free, and your board stays as it is.' },
    won: ['Room for everyone', 'Peace at last', 'All settled in', 'Not one squabble'],
  },
  colours: {
    page: '#fff7e4', card: '#ffe9bd', ink: INK, quiet: '#665a80', line: '#e5d3a6',
    stage: '#ffc93c', onStage: INK, tray: INK, cross: INK, life: '#f0522f',
    action: '#5a35c8', onAction: '#ffffff', point: '#ffffff', wrong: '#c22a14',
  },
  // Chosen by search so that no two look alike with any of the three kinds of colour blindness. test/theme.test.ts keeps it that way.
  regions: [
    { name: 'blue', fill: '#038dd8', ink: INK, pattern: 'waves' },
    { name: 'yellow', fill: '#ffe22c', ink: INK, pattern: 'dots' },
    { name: 'pink', fill: '#e89faf', ink: INK, pattern: 'plain' },
    { name: 'green', fill: '#98d365', ink: INK, pattern: 'slant' },
    { name: 'orange', fill: '#e9860a', ink: INK, pattern: 'rings' },
    { name: 'white', fill: '#fdf7e1', ink: INK, pattern: 'plus' },
    { name: 'lilac', fill: '#b59bfd', ink: INK, pattern: 'chevrons' },
    { name: 'teal', fill: '#87e4e3', ink: INK, pattern: 'bars' },
    { name: 'grey', fill: '#8e8f9d', ink: INK, pattern: 'back' },
    { name: 'brown', fill: '#a06f30', ink: INK, pattern: 'squares' },
  ],
  board: { corner: 20, style: 'blobs', edge: 4, round: 11 },
  type: { title: TITLE, body: { fontFamily: 'AtkinsonHyperlegibleNext_500Medium' }, number: { fontFamily: 'AtkinsonHyperlegibleNext_700Bold' } },
  Piece: StandIn,
  Hero: StandIn,
  life: 'M12.6 2C13.4 6 18.5 8.6 18.5 14.4A6.5 6.9 0 0 1 5.5 14.4C5.5 11.6 7 10 8 8.2C8.6 9.6 9.3 10.2 10.2 10.6C9.9 7.4 10.6 4.4 12.6 2Z',
  sounds: plain.sounds,
  fonts: { BagelFatOne_400Regular, AtkinsonHyperlegibleNext_500Medium, AtkinsonHyperlegibleNext_700Bold },
};
