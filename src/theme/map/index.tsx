import { AtkinsonHyperlegibleNext_500Medium } from '@expo-google-fonts/atkinson-hyperlegible-next/500Medium';
import { AtkinsonHyperlegibleNext_700Bold } from '@expo-google-fonts/atkinson-hyperlegible-next/700Bold';
import { LondrinaSolid_900Black } from '@expo-google-fonts/londrina-solid/900Black';
import { fromPoses } from '../body';
import { fromSheet } from '../pictures';
import { plain } from '../plain';
import type { RegionStyle, Theme } from '../types';
import { mapScene } from './Scene';
import { map as asMap, marker } from './lands';
import { around } from './outline';
import { PLACES, facesOf, framesOf, thingsOf } from './prizes';
import headsLarge from './pictures/heads-large.webp';
import heads from './pictures/heads.webp';
import jump from './pictures/jump.webp';
import picture from './pictures/map.webp';
import sit from './pictures/sit.webp';
import harbour from './music/harbour.mp3';
import highGround from './music/high-ground.mp3';
import openWater from './music/open-water.mp3';
import land1 from './voice/land1.mp3';
import land2 from './voice/land2.mp3';
import land3 from './voice/land3.mp3';
import look1 from './voice/look1.mp3';
import look2 from './voice/look2.mp3';
import won1 from './voice/won1.mp3';
import wrong1 from './voice/wrong1.mp3';
import wrong2 from './voice/wrong2.mp3';

const [INK, PAPER] = ['#14283f', '#e3f0e6'];
/** The one place the sea's colour is set. The map picture lets it show through. */
const SEA = '#1c4e7a';

// Changing the character means new pictures and nothing else.
const Head = fromSheet({ small: heads, large: headsLarge, fills: 1, sharp: 144 });
const Body = fromPoses({ sit, jump, glad: jump, shade: false });

// Chosen by search, near the inks of the printed map, so that no two look alike with any of the three kinds of colour blindness.
const regions: readonly RegionStyle[] = [
  { name: 'ice', fill: '#d7ecf5' },
  { name: 'dunes', fill: '#eeb75c' },
  { name: 'forest', fill: '#b8db9a' },
  { name: 'peaks', fill: '#8794c2' },
  { name: 'canyon', fill: '#ef8e7c' },
  { name: 'fields', fill: '#fbeb9f' },
  { name: 'marsh', fill: '#7fcbb0' },
  { name: 'heath', fill: '#c0a4d4' },
  { name: 'grass', fill: '#9da344' },
  { name: 'rocks', fill: '#ad7f53' },
];

const inks = { ink: INK, paper: PAPER, flame: '#f0522f', gold: '#f2b457', sea: '#3f7fae', leaf: '#9da344', stone: '#ad7f53' };
const things = thingsOf(inks);

/** The printed map: lands with hand-cut borders in a deep sea, navy outlines, chunky lettering. */
export const map: Theme = {
  id: 'map',
  words: {
    app: 'Dragons Need Room',
    title: 'Dragons\nNeed Room',
    tagline: 'Every dragon needs its own row, column and land, and room all round.',
    piece: { one: 'dragon', many: 'dragons', One: 'Dragon' },
    region: { one: 'land', One: 'Land', many: 'lands' },
    needs: { title: 'A dragon needs', rules: ['its own row and column', 'its own land', 'no neighbours, corners too'] },
    wrong: 'No dragon there',
    life: 'flame', lives: 'flames',
    outOfLives: { title: 'No flames left', body: 'Tap Keep going for three new ones. They are free.' },
    praise: ['Toasty', 'On fire', 'Roarsome'],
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
  },
  colours: {
    page: PAPER, card: PAPER, ink: INK, quiet: '#1d3a4e', line: '#a9c7bd',
    stage: SEA, onStage: PAPER, table: SEA, onTable: PAPER, tray: INK, cross: INK, crossEdge: '#fbfdf9', life: '#f0522f',
    action: '#f2b457', onAction: INK, key: '#fbfdf9', point: '#ffffff', wrong: '#a3210f',
  },
  regions,
  board: { corner: 0, gap: 0, round: 0.16, framed: false, dim: [PAPER, 0.66], busy: true, cut: around },
  Ground: asMap(regions, { ink: INK, paper: PAPER }),
  Marker: marker(regions),
  Scene: mapScene(Body, { size: 0.42, up: 0.5, things: things.map((thing, i) => ({ ...thing, ...PLACES[i] })) }),
  prizes: { faces: facesOf(headsLarge), frames: framesOf(inks), things },
  shape: { edge: 3, lift: 4, panel: PAPER, lettering: PAPER },
  type: { title: { fontFamily: 'LondrinaSolid_900Black' }, body: { fontFamily: 'AtkinsonHyperlegibleNext_500Medium' }, number: { fontFamily: 'AtkinsonHyperlegibleNext_700Bold' } },
  Piece: Head,
  Hero: Body,
  life: 'M12.6 2C13.4 6 18.5 8.6 18.5 14.4A6.5 6.9 0 0 1 5.5 14.4C5.5 11.6 7 10 8 8.2C8.6 9.6 9.3 10.2 10.2 10.6C9.9 7.4 10.6 4.4 12.6 2Z',
  sounds: plain.sounds,
  voice: { land: [land1, land2, land3], look: [look1, look2], wrong: [wrong1, wrong2], won: [won1] },
  music: [{ source: harbour, lasts: 76.8 }, { source: openWater, lasts: 76 }, { source: highGround, lasts: 71.04 }],
  fonts: { LondrinaSolid_900Black, AtkinsonHyperlegibleNext_500Medium, AtkinsonHyperlegibleNext_700Bold },
  pictures: [heads, headsLarge, sit, jump, picture],
  statusBar: 'light',
};
