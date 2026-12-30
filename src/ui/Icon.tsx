import Svg, { Path } from 'react-native-svg';

/** All drawn for this app, on a 24 by 24 grid. */
const paths = {
  back: 'M15 5L8 12L15 19',
  undo: 'M8 5L4 9L8 13M4 9H14A5.5 5.5 0 0 1 14 20H9',
  hint: 'M9 21H15M9.5 17.5V16C7.5 14.8 6 12.7 6 10A6 6 0 0 1 18 10C18 12.7 16.5 14.8 14.5 16V17.5Z',
  ruleOut: 'M4 4L10 10M10 4L4 10M14 14L20 20M20 14L14 20',
  placeOne: 'M12 3V13M8 9.5L12 13.5L16 9.5M5 17H19V21H5Z',
  settings: 'M4 7H14M18 7H20M4 17H6M10 17H20M16 5V9M8 15V19',
  day: 'M4 6H20V20H4ZM4 10.5H20M8 3V7M16 3V7',
next: 'M9 5L16 12L9 19',
  close: 'M6 6L18 18M18 6L6 18',
  rules: 'M9 9A3 3 0 1 1 12 12.5V14M12 18V18.01',
  tick: 'M5 13L10 18L19 7',
} as const;
export type IconName = keyof typeof paths;

export function Icon({ name, size = 24, colour }: { name: IconName; size?: number; colour: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path d={paths[name]} stroke={colour} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" fill="none" />
    </Svg>
  );
}

/** A life, in whatever shape the theme gives it. An empty one keeps its outline. */
export function Life({ path, full, colour, edge = colour, size = 28 }: { path: string; full: boolean; colour: string; edge?: string; size?: number }) {
  return <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden><Path d={path} fill={full ? colour : 'none'} stroke={edge} strokeWidth={1.8} strokeLinejoin="round" strokeDasharray={full ? undefined : '2.5 2.5'} /></Svg>;
}
