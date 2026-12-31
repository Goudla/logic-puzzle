import { Image } from 'expo-image';
import type { FunctionComponent, ReactNode } from 'react';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { portrait } from '../pictures';
import type { Drawn } from '../types';
import friend from './pictures/friend.webp';

type Inks = { readonly ink: string; readonly paper: string; readonly flame: string; readonly gold: string; readonly sea: string; readonly leaf: string; readonly stone: string };

/** Every drawing stands on a rim of paper, like the pieces of the map. */
function Cut({ size, inks, rim, children }: { size: number; inks: Inks; /** The outline of the whole thing. */ rim: string; children: ReactNode }) {
  return (
    <Svg width={size} height={size} viewBox="-7 -7 114 114" aria-hidden>
      <Path d={rim} fill={inks.paper} stroke={inks.paper} strokeWidth={13} strokeLinejoin="round" strokeLinecap="round" />
      <G stroke={inks.ink} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">{children}</G>
    </Svg>
  );
}

/** Drawn here with the map's own ink, so they sit on it as if they had always been there. */
export const thingsOf = (inks: Inks): readonly Drawn[] => {
  const { ink, paper, flame, gold, sea, stone } = inks;
  /** `marks` are the short strokes of shade and ground that the lands have too. */
  const make = (name: string, rim: string, marks: string, inside: ReactNode): Drawn => ({ name, Draw: function Thing({ size }) { return <Cut size={size} inks={inks} rim={rim}>{inside}<Path d={marks} fill="none" strokeWidth={2.6} /></Cut>; } });
  return [
    make('tent', 'M50 20L12 84H88ZM50 20V10L66 15', 'M64 48L69 57M67 60L73 70M71 72L77 81M0 91H30M66 91H99M20 97H54M62 98H86', <><Path d="M50 22V8" fill="none" /><Path d="M50 8L67 14L50 20Z" fill={gold} /><Path d="M50 22L10 84H90Z" fill={paper} /><Path d="M50 22L10 84H26ZM50 22L74 84H90Z" fill={flame} /><Path d="M50 36L36 84H64Z" fill={ink} /><Path d="M50 36L42 84H36Z" fill={gold} /></>),
    make('campfire', 'M52 80C36 80 28 70 28 57C28 36 44 34 58 10C62 28 78 36 78 57C78 72 68 80 52 80ZM16 90L84 74M16 74L84 90', 'M2 83H13M88 81H99M28 99H72M36 66L41 72M68 62L72 68', <><Path d="M52 80C36 80 28 70 28 57C28 47 35 42 38 34C42 40 46 42 50 44C48 32 52 20 60 10C64 27 78 37 78 57C78 71 68 80 52 80Z" fill={flame} /><Path d="M53 78C44 78 40 72 40 64C40 55 48 51 51 42C57 49 66 55 66 65C66 73 61 78 53 78Z" fill={gold} strokeWidth={2.5} /><Path d="M16 74L84 90M16 90L84 74" stroke={ink} strokeWidth={12} /><Path d="M16 74L84 90M16 90L84 74" stroke={stone} strokeWidth={5} /></>),
    make('lighthouse', 'M36 88L41 32H59L64 88ZM36 32H64V22L50 10L36 22ZM22 90H78', 'M54 57H60M55 62H61M56 68H61M58 83H63M4 97H42M56 98H96', <><Path d="M35 90L41 34H59L65 90Z" fill={paper} /><Path d="M39 52L40.5 40H59.5L61 52ZM36.5 76L38 64H62L63.5 76Z" fill={flame} /><Path d="M40 34V22H60V34Z" fill={gold} /><Path d="M35 22L50 9L65 22Z" fill={flame} /><Path d="M33 34H67" fill="none" strokeWidth={5} /><Path d="M20 91H80" fill="none" strokeWidth={5} /><Path d="M46 90V83A4 4 0 0 1 54 83V90Z" fill={ink} /></>),
    make('treasure chest', 'M14 46C14 28 24 22 36 22H64C76 22 86 28 86 46V84H14Z', 'M17 62H22M17 68H22M17 75H22M78 56H83M78 62H83M78 69H83M2 91H42M52 92H98M20 98H64', <><Path d="M14 48C14 29 24 22 36 22H64C76 22 86 29 86 48Z" fill={stone} /><Path d="M14 48H86V84H14Z" fill={stone} /><Path d="M28 23V84M72 23V84" fill="none" stroke={gold} strokeWidth={8} /><Path d="M14 48C14 29 24 22 36 22H64C76 22 86 29 86 48V84H14ZM14 48H86M24 24V84M32 22V84M68 22V84M76 24V84" fill="none" strokeWidth={3} /><Path d="M42 42H58V60A8 8 0 0 1 42 60Z" fill={gold} /><Circle cx={50} cy={53} r={3} fill={ink} strokeWidth={1} /></>),
    make('whale', 'M10 60C10 44 26 36 46 38C62 40 70 50 78 46C76 38 70 34 68 26C76 26 82 30 84 36C88 30 94 28 98 30C96 40 92 48 90 56C86 74 70 84 46 84C22 84 10 76 10 60Z', 'M68 60L77 56M68 67L79 62M72 74L81 68', <><Path d="M10 60C10 44 26 36 46 38C62 40 70 50 78 46C76 38 70 34 68 26C76 26 82 30 84 36C88 30 94 28 97 30C96 40 92 48 90 56C86 74 70 84 46 84C22 84 10 76 10 60Z" fill={sea} /><Path d="M12 66C26 74 46 74 62 68C58 78 50 83 42 84C22 84 13 76 12 66Z" fill={paper} strokeWidth={3} /><Circle cx={30} cy={56} r={3.4} fill={ink} strokeWidth={0} /><Path d="M38 28C38 18 30 16 24 20M38 28C38 18 46 14 52 18" fill="none" stroke={paper} strokeWidth={9} /><Path d="M38 30C38 18 30 16 24 20M38 30C38 18 46 14 52 18" fill="none" /></>),
    make('stone tower', 'M28 90V36H22V16H78V36H72V90Z', 'M59 62L69 53M61 72L70 64M63 82L70 76M12 96H46M56 97H90', <><Path d="M28 90V38H72V90Z" fill={stone} /><Path d="M22 38V16H34V24H44V16H56V24H66V16H78V38Z" fill={paper} /><Path d="M42 90V74A8 8 0 0 1 58 74V90Z" fill={ink} /><Path d="M46 48H54V58H46ZM32 50H37M63 62H68M33 70H38M62 80H67" fill="none" strokeWidth={3} /></>),
    make('hot-air balloon', 'M50 8C70 8 82 22 82 38C82 52 68 62 60 72H40C32 62 18 52 18 38C18 22 30 8 50 8ZM40 78H60V92H40Z', 'M66 20L73 28M68 30L76 38M66 43L73 49', <><Path d="M50 8C70 8 82 22 82 38C82 52 68 62 60 72H40C32 62 18 52 18 38C18 22 30 8 50 8Z" fill={flame} /><Path d="M50 8C58 16 62 26 62 38C62 52 58 62 54 72H46C42 62 38 52 38 38C38 26 42 16 50 8Z" fill={paper} strokeWidth={3} /><Path d="M42 72V80M58 72V80" fill="none" strokeWidth={2.5} /><Path d="M40 80H60V92H40Z" fill={gold} /></>),
    { name: 'friend', Draw: function Friend({ size }) { return <Image source={friend} transition={0} style={{ width: size, height: size }} />; } },
  ];
};

const turns = (n: number) => Array.from({ length: n }, (_, i) => (360 / n) * i);

/** Rings that leave the middle free. */
export const framesOf = ({ ink, paper, flame, gold, sea, leaf, stone }: Inks): readonly Drawn[] => {
  const ring = (fill: string, wide = 9) => <><Circle cx={50} cy={50} r={43} fill="none" stroke={ink} strokeWidth={wide + 5} /><Circle cx={50} cy={50} r={43} fill="none" stroke={fill} strokeWidth={wide} /></>;
  const make = (name: string, inside: ReactNode): Drawn => ({ name, Draw: function Frame({ size }) { return <Svg width={size} height={size} viewBox="-7 -7 114 114" aria-hidden>{inside}</Svg>; } });
  const round = (n: number, d: string, fill: string, wide = 2.4, off = 0) => turns(n).map((a) => <Path key={a} d={d} transform={`rotate(${a + off} 50 50)`} fill={fill} stroke={ink} strokeWidth={wide} strokeLinejoin="round" strokeLinecap="round" />);
  return [
    make('plain ring', ring(paper, 5)),
    make('waves', <>{ring(sea)}{turns(12).map((a) => <Path key={a} d="M41 8.6Q45.5 3.4 50 7Q54.5 10.6 59 8.6" transform={`rotate(${a} 50 50)`} fill="none" stroke={paper} strokeWidth={2.4} strokeLinecap="round" />)}</>),
    make('rope', <>{ring(gold)}{round(28, 'M47 11.5L53 2.5', 'none', 2.6)}</>),
    make('leaves', <>{ring(leaf, 5)}{round(12, 'M50 12C43 9 43 1 50 -2C57 1 57 9 50 12Z', leaf, 2.4, 10)}</>),
    make('stones', <>{ring(stone, 10)}{round(11, 'M50 13V1', 'none', 3)}{round(11, 'M44 4L47 6', 'none', 2, 14)}</>),
    make('night sky', <>{ring(ink, 9)}{round(8, 'M50 1.4L51.8 5.2L56 5.8L53 8.7L53.7 12.8L50 10.8L46.3 12.8L47 8.7L44 5.8L48.2 5.2Z', gold, 1)}{turns(8).map((a) => <Circle key={a} cx={50} cy={7} r={1.4} transform={`rotate(${a + 22.5} 50 50)`} fill={paper} />)}</>),
    make('flames', <>{round(14, 'M50 13C43.5 13 41.5 7.5 44 3.5C45 5 46 5.5 47 5.6C46.6 1.6 48.5 -2 51.5 -4C52.5 0.5 57 3 57 8C57 11 54.5 13 50 13Z', flame, 2.2)}{ring(gold, 3)}</>),
    make('sun', <>{round(16, 'M44 12L50 -3L56 12Z', gold, 2.4)}{ring(flame, 5)}</>),
  ];
};

const FACES = [['ready', 'calm'], ['merry', 'happy'], ['surprised', 'wrong'], ['curious', 'left3'], ['sleepy', 'asleep'], ['dreaming', 'up'], ['glum', 'sad'], ['proud', 'right3'], ['roaring', 'happyUp'], ['shy', 'down']] as const;
export const facesOf = (sheet: number): readonly Drawn[] => FACES.map(([name, picture]) => ({ name, Draw: portrait(sheet, picture) as FunctionComponent<{ size: number }> }));

/** Where each thing stands on the picture of the map: its middle, as a share of the picture's width and height, and its own width. */
export const PLACES: readonly { readonly x: number; readonly y: number; readonly wide: number }[] = [
  { x: 0.42, y: 0.375, wide: 0.13 },
  { x: 0.245, y: 0.79, wide: 0.105 },
  { x: 0.76, y: 0.335, wide: 0.13 },
  { x: 0.2, y: 0.635, wide: 0.105 },
  { x: 0.835, y: 0.765, wide: 0.115 },
  { x: 0.8, y: 0.6, wide: 0.13 },
  { x: 0.23, y: 0.4, wide: 0.13 },
  { x: 0.7, y: 0.815, wide: 0.14 },
];
