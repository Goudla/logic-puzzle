import { AtkinsonHyperlegibleNext_500Medium } from '@expo-google-fonts/atkinson-hyperlegible-next/500Medium';
import { AtkinsonHyperlegibleNext_700Bold } from '@expo-google-fonts/atkinson-hyperlegible-next/700Bold';
import { LondrinaSolid_900Black } from '@expo-google-fonts/londrina-solid/900Black';
import { Image } from 'expo-image';
import { View } from 'react-native';
import { fromPoses } from '../body';
import { extra, fromSheet } from '../pictures';
import { plain } from '../plain';
import type { Look, RegionStyle } from '../types';
import { mapScene } from './Scene';
import { map as asMap, marker } from './lands';
import { around } from './outline';
import { PLACES, facesOf, framesOf, thingsOf } from './prizes';
import headsLarge from './pictures/heads-large.webp';
import heads from './pictures/heads.webp';
import cheer from './pictures/placeholder-cheer.webp';
import crab from './pictures/placeholder-crab.webp';
import jump from './pictures/jump.webp';
import picture from './pictures/map.webp';
import glad from './pictures/placeholder-glad.webp';
import glum from './pictures/placeholder-glum.webp';
import posesLarge from './pictures/placeholder-heads-large.webp';
import poses from './pictures/placeholder-heads.webp';
import proud from './pictures/placeholder-proud.webp';
import surprised from './pictures/placeholder-surprised.webp';
import sit from './pictures/sit.webp';
import { campfire, cave } from './places';
import { scrapsOf } from './scraps';
import harbour from './music/harbour.mp3';
import highGround from './music/high-ground.mp3';
import openWater from './music/open-water.mp3';
import found1 from './tune/found1.mp3';
import found2 from './tune/found2.mp3';
import found3 from './tune/found3.mp3';
import found4 from './tune/found4.mp3';
import found5 from './tune/found5.mp3';
import found6 from './tune/found6.mp3';
import found7 from './tune/found7.mp3';
import found8 from './tune/found8.mp3';
import found9 from './tune/found9.mp3';
import found10 from './tune/found10.mp3';
import land1 from './voice/land1.mp3';
import land2 from './voice/land2.mp3';
import land3 from './voice/land3.mp3';
import look1 from './voice/look1.mp3';
import look2 from './voice/look2.mp3';
import won1 from './voice/won1.mp3';
import wrong1 from './voice/wrong1.mp3';
import wrong2 from './voice/wrong2.mp3';
import { de } from './words/de';
import { en } from './words/en';
import { es } from './words/es';
import { fr } from './words/fr';
import { it } from './words/it';
import { ja } from './words/ja';
import { ko } from './words/ko';
import { nl } from './words/nl';
import { pt } from './words/pt';
import { zh } from './words/zh';

const [INK, PAPER] = ['#14283f', '#e3f0e6'];
/** The one place the sea's colour is set. The map picture lets it show through. */
const SEA = '#1c4e7a';

// Changing the character means new pictures and nothing else.
const Head = fromSheet({ small: heads, large: headsLarge, more: { small: poses, large: posesLarge }, fills: 1, sharp: 144 });
/** Asleep and glad. Its fins may leave the marker, so that the face is as large as it can be. */
const Asleep = extra(poses, 'tiny');
/** Two pictures side by side: in the air with its brush up, and drawing. */
const Crab = ({ size, busy }: { size: number; busy: boolean }) => <View aria-hidden style={{ width: size, height: size, overflow: 'hidden' }}><Image source={crab} transition={0} style={{ width: size * 2, height: size, marginLeft: busy ? -size : 0 }} /></View>;
/** The head comes up out of the curl, so these pictures reach further to the left and up than the curled ones. The body lies in the same place. */
const taken = { size: 1400 / 1100, left: 260 / 1100, top: 260 / 1100, takes: {
  alone: { faces: [glad], high: 0.14 },
  clean: { faces: [proud], high: 0.05 },
  slipped: { faces: [surprised, proud], high: 0.08 },
  hard: { faces: [cheer], high: 0.2 },
  again: { faces: [glum, surprised, glad], high: 0.14 },
} } as const;
const Body = fromPoses({ sit, jump, glad: jump, shade: false, endings: taken });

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
export const map: Look = {
  id: 'map',
  words: { en: en(regions.map((r) => r.name)), es, fr, de, it, pt, nl, ja, ko, zh },
  colours: {
    page: PAPER, card: PAPER, ink: INK, quiet: '#1d3a4e', line: '#a9c7bd',
    stage: SEA, onStage: PAPER, table: SEA, onTable: PAPER, tray: INK, cross: INK, crossEdge: '#fbfdf9', life: '#f0522f',
    action: '#f2b457', onAction: INK, key: '#fbfdf9', point: '#ffffff', wrong: '#a3210f',
  },
  regions,
  board: { corner: 0, gap: 0, round: 0.16, framed: false, dim: [PAPER, 0.66], busy: true, cut: around },
  Ground: asMap(regions, { ink: INK, paper: PAPER }),
  Marker: marker(regions),
  Found: ({ size }) => <View style={{ margin: -size * 0.01 }}><Asleep size={size * 1.02} /></View>,
  Growing: campfire(inks),
  Place: cave(inks),
  Scrap: scrapsOf(regions, { ink: INK, paper: PAPER }),
  Scene: mapScene(Body, { size: 0.42, up: 0.5, things: things.map((thing, i) => ({ ...thing, ...PLACES[i] })) }),
  prizes: { faces: facesOf(headsLarge), frames: framesOf(inks), things },
  shape: { edge: 3, lift: 4, panel: PAPER, lettering: PAPER },
  type: { title: { fontFamily: 'LondrinaSolid_900Black' }, body: { fontFamily: 'AtkinsonHyperlegibleNext_500Medium' }, number: { fontFamily: 'AtkinsonHyperlegibleNext_700Bold' }, name: { fontFamily: 'LondrinaSolid_900Black' } },
  Piece: Head,
  Hero: Body,
  Helper: Crab,
  life: 'M12.6 2C13.4 6 18.5 8.6 18.5 14.4A6.5 6.9 0 0 1 5.5 14.4C5.5 11.6 7 10 8 8.2C8.6 9.6 9.3 10.2 10.2 10.6C9.9 7.4 10.6 4.4 12.6 2Z',
  smoke: 'M11 22C7.5 18.6 15.6 16.6 12 12.6C8.8 9 15.8 7.6 13.2 2.4',
  sounds: plain.sounds,
  voice: { land: [land1, land2, land3], look: [look1, look2], wrong: [wrong1, wrong2], won: [won1] },
  tune: [found1, found2, found3, found4, found5, found6, found7, found8, found9, found10],
  music: [{ source: harbour, lasts: 76.8 }, { source: openWater, lasts: 76 }, { source: highGround, lasts: 71.04 }],
  fonts: { LondrinaSolid_900Black, AtkinsonHyperlegibleNext_500Medium, AtkinsonHyperlegibleNext_700Bold },
  pictures: [heads, headsLarge, poses, posesLarge, crab, sit, jump, glad, proud, cheer, surprised, glum, picture],
  statusBar: 'light',
};
